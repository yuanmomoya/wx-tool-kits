import Taro from '@tarojs/taro'
import { describe, expect, it, vi } from 'vitest'
import { buildRecordViews, buildSelectedPlayerState, buildSessionTitle, buildSummary, clonePlayers, cloneRecords, createId, formatAmount, getDefaultDraft, getEmptySummary, isDraftEmpty, loadStoredDraft, mapSavedSessions, normalizeDraft, persistDraft, readSessions, writeSessions, type LedgerRecord, type Player } from '@/utils/poker-ledger'
import { parseRecordAmount, removePlayerAndRecords } from './poker-ledger.logic'

const players: Player[] = [{ id: 'a', name: '甲' }, { id: 'b', name: '乙' }, { id: 'c', name: '丙' }]
const record = (id: string, loserId: string, winnerId: string, amount: number): LedgerRecord => ({ id, loserId, winnerId, amount, note: '', createdAt: Date.now() })

describe('打牌记账', () => {
  it('汇总输赢、保证净额归零并生成多人链式结算', () => { const summary = buildSummary(players, [record('1', 'a', 'b', 10.1), record('2', 'a', 'c', 20.2), record('3', 'b', 'c', 5.05)]); expect(summary.netPlayers.reduce((sum, player) => sum + player.net, 0)).toBeCloseTo(0); expect(summary.transfers.reduce((sum, transfer) => sum + transfer.amount, 0)).toBeCloseTo(30.3); expect(summary.transfers.length).toBeGreaterThanOrEqual(2); expect(summary.totalRounds).toBe('3') })
  it('删除玩家会同步删除关联记录', () => { const result = removePlayerAndRecords(players, [record('1', 'a', 'b', 1), record('2', 'b', 'c', 2)], 'b'); expect(result.players.map((item) => item.id)).toEqual(['a', 'c']); expect(result.records).toEqual([]) })
  it('兼容旧草稿、生成牌局标题并读写本地草稿', () => { const draft = normalizeDraft({ players, records: [record('1', 'a', 'b', 1)] }); expect(draft.noteInput).toBe(''); expect(buildSessionTitle({ sessions: [], sessionId: 's', createdAt: new Date('2026-08-01T04:00:00+08:00').getTime(), players })).toContain('第1局'); persistDraft(draft); expect(loadStoredDraft().players).toHaveLength(3); persistDraft(getDefaultDraft()); expect(Taro.removeStorageSync).toHaveBeenCalled() })
  it('存储失败会向调用方抛出，避免静默丢账', () => { vi.mocked(Taro.setStorageSync).mockImplementationOnce(() => { throw new Error('storage full') }); expect(() => persistDraft({ ...getDefaultDraft(), players })).toThrow('storage full') })
  it('格式化金额、ID、空汇总并安全克隆数据', () => { expect(formatAmount(10)).toBe('10'); expect(formatAmount(10.5)).toBe('10.5'); expect(formatAmount(undefined)).toBe('0'); expect(createId('r')).toMatch(/^r_\d+_/); expect(getEmptySummary().transfers).toEqual([]); const clonedPlayers = clonePlayers(players); const clonedRecords = cloneRecords([record('1', 'a', 'b', 1.2)]); clonedPlayers[0].name = '改'; clonedRecords[0].amount = 9; expect(players[0].name).toBe('甲'); expect(clonePlayers()).toEqual([]); expect(cloneRecords()).toEqual([]) })
  it('生成记录视图和选中玩家状态，兼容失效 ID', () => { const views = buildRecordViews(players, [record('1', 'a', 'missing', 2.5)]); expect(views[0].loserName).toBe('甲'); expect(views[0].winnerName).toBe('未知玩家'); expect(views[0].amountText).toBe('2.5'); const selected = buildSelectedPlayerState(players, 'a', 'c'); expect(selected.selectedPreviewText).toContain('甲'); const missing = buildSelectedPlayerState(players, 'missing', 'c'); expect(missing.selectedLoserName).toBe(''); expect(missing.selectedLoserIndex).toBe(0) })
  it('跳过无效记录并覆盖输、赢、平三种净额', () => { expect(buildSummary([], []).netPlayers).toEqual([]); const summary = buildSummary(players, [record('1', 'a', 'b', 10), record('bad', 'missing', 'b', 5), record('zero', 'a', 'c', 0)]); expect(summary.netPlayers.map((item) => item.net)).toEqual([-10, 10, 0]); expect(summary.netPlayers.map((item) => item.toneClass)).toEqual(['is-negative', 'is-positive', 'is-flat']) })
  it('判断空草稿并映射、排序历史牌局', () => { const empty = getDefaultDraft(); expect(isDraftEmpty(empty)).toBe(true); expect(isDraftEmpty({ ...empty, noteInput: 'x' })).toBe(false); const sessions = mapSavedSessions([{ id: 'old', title: '旧', createdAt: 1, updatedAt: 1, players, records: [] }, { id: 'new', title: '新', createdAt: 2, updatedAt: 3, players, records: [record('1', 'a', 'b', 8)] }]); expect(sessions.map((item) => item.id)).toEqual(['new', 'old']); expect(sessions[0].summary.totalAmount).toBe('8') })
  it('读写历史存储并兼容损坏数据', () => { expect(readSessions()).toEqual([]); writeSessions([{ id: 's' }]); expect(readSessions()).toEqual([{ id: 's' }]); vi.mocked(Taro.getStorageSync).mockReturnValueOnce({ broken: true }); expect(readSessions()).toEqual([]); vi.mocked(Taro.getStorageSync).mockReturnValueOnce(null); expect(loadStoredDraft()).toMatchObject({ players: [], records: [] }) })
})

it('多人多债务结算时正确扣减债权人余额，不会重复多付或漏付', () => {
  const fourPlayers: Player[] = [
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
    { id: 'c', name: 'C' },
    { id: 'd', name: 'D' },
  ]
  const summary = buildSummary(fourPlayers, [
    record('1', 'a', 'c', 20),
    record('2', 'b', 'c', 5),
    record('3', 'b', 'd', 15),
  ])
  const received = new Map<string, number>()
  const paid = new Map<string, number>()
  for (const transfer of summary.transfers) {
    paid.set(transfer.fromName, (paid.get(transfer.fromName) || 0) + transfer.amount)
    received.set(transfer.toName, (received.get(transfer.toName) || 0) + transfer.amount)
  }
  expect(paid.get('A')).toBeCloseTo(20, 2)
  expect(paid.get('B')).toBeCloseTo(20, 2)
  expect(received.get('C')).toBeCloseTo(25, 2)
  expect(received.get('D')).toBeCloseTo(15, 2)
})

it('金额必须能精确到分，不能把不足一分的金额记作零元', () => {
  expect(parseRecordAmount('0.01')).toBe(0.01)
  expect(parseRecordAmount('.5')).toBe(0.5)
  for (const invalid of ['0.001', '1.999', '0', '-1', 'Infinity', '1e10']) {
    expect(parseRecordAmount(invalid)).toBeNull()
  }
})
