import { themes } from '@/components/ToolIntroCard/themes'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { featuredTools, defaultShortcuts, toolCatalog } from '@/utils/tool-catalog'

describe('功能页测试覆盖完整性', () => {
  const internalTools = toolCatalog.filter((tool) => tool.path && tool.id !== 'guide')

  it('仅纳入 28 个站内功能页', () => {
    expect(internalTools).toHaveLength(28)
    expect(internalTools.every((tool) => !tool.shortLink)).toBe(true)
  })

  it('除独立训练场景外，每个工具和指南都有完整的本地主题资源', () => {
    const shared = internalTools.filter((tool) => tool.id !== 'pelvic-floor').map((tool) => tool.id)
    expect(Object.keys(themes).sort()).toEqual([...shared, 'guide'].sort())
    for (const [tool, [scene, title, description]] of Object.entries(themes)) {
      expect(title && description).toBeTruthy()
      for (const asset of [`scenes/${scene}.jpg`, `tools/${tool}.png`]) {
        expect(existsSync(join(process.cwd(), 'src/assets/icons', asset)), asset).toBe(true)
      }
    }
  })

  it('盆底肌训练排在生活健康首位', () => {
    const health = toolCatalog.filter((tool) => tool.category === '生活健康').map((tool) => tool.id)
    expect(health).toEqual(['pelvic-floor', 'bmi', 'bmr'])
  })

  it('首页轮播保留五个可打开的工具，首位是盆底肌训练', () => {
    expect(featuredTools.map(({ tool }) => tool.id)).toEqual([
      'pelvic-floor',
      'document-copy',
      'pindou',
      'image-compress',
      'long-image',
    ])
    expect(featuredTools.every(({ tool }) => tool.path)).toBe(true)
    expect(defaultShortcuts[0]).toBe('document-copy')
  })

  it.each(internalTools.map((tool) => [tool.id, tool.path]))('%s 路由目录存在测试文件', (_, route) => {
    const routeParts = String(route).replace(/^\//, '').split('/')
    const pageName = routeParts[routeParts.length - 1]
    expect(existsSync(join(process.cwd(), 'src', ...routeParts.slice(0, -1), `${pageName}.test.ts`))).toBe(
      true,
    )
  })
})
