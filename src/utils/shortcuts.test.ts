import { expect, it } from 'vitest'
import { loadShortcuts, saveShortcuts } from './shortcuts'

it('常用工具仅在保存后更新，保留选择顺序和数量限制', () => {
  const initial = loadShortcuts()
  expect(initial).toHaveLength(8)
  saveShortcuts(['salary', 'bmi'])
  expect(loadShortcuts().map((tool) => tool.id)).toEqual(['salary', 'bmi'])
  expect(() => saveShortcuts([])).toThrow()
  expect(() => saveShortcuts([...initial.map((tool) => tool.id), 'bmi'])).toThrow()
  expect(loadShortcuts().map((tool) => tool.id)).toEqual(['salary', 'bmi'])
})
