import type { LedgerRecord, Player } from '@/utils/poker-ledger'

export function removePlayerAndRecords(players: Player[], records: LedgerRecord[], playerId: string) {
  return {
    players: players.filter((player) => player.id !== playerId),
    records: records.filter((record) => record.loserId !== playerId && record.winnerId !== playerId),
  }
}

export function parseRecordAmount(input: string) {
  const text = input.trim()
  if (!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(text)) return null
  const amount = Number(text)
  return amount > 0 && amount * 100 <= Number.MAX_SAFE_INTEGER ? amount : null
}
