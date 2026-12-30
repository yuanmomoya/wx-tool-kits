import { expect, it } from 'vitest'
import { searchTools } from './tool-catalog'

it('按目录名称搜索能找全对应的工具，保留旧分类词', () => {
  const ids = (query: string) => searchTools(query).map((tool) => tool.id)
  expect(ids('财务社保')).toEqual([
    'mortgage',
    'salary',
    'retirement-pension',
    'retirement-age',
    'compound',
    'restaurant',
  ])
  expect(ids('日常计算')).toEqual(['price-compare', 'converter', 'date-diff', 'shelf-life', 'ruler'])
  expect(ids('棋牌记账')).toEqual(['poker-ledger'])
})

it('身份证相关的排版与水印优先于用卡片校准尺子', () => {
  expect(searchTools(' 身份证 ').map((tool) => tool.id)).toEqual([
    'document-copy',
    'image-watermark',
    'ruler',
  ])
})

it('搜索首页短名称时优先显示对应工具', () => {
  expect(searchTools('帮我选')[0]?.id).toBe('choice-helper')
  expect(searchTools('比价')[0]?.id).toBe('price-compare')
})

it('按精确分类名搜索时保留 type 和 actionText 字段，兼容常用工具编辑模式', () => {
  const results = searchTools('财务社保')
  expect(results.length).toBe(6)
  expect(results.every((tool) => tool.type === 'tool' && Boolean(tool.actionText))).toBe(true)
})

it('首页的指南入口与原来的新手必读都能搜到', () => {
  expect(searchTools('新手指南')[0]?.id).toBe('guide')
  expect(searchTools('新手必读')[0]?.id).toBe('guide')
})
