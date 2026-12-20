import Taro from '@tarojs/taro'
import { toolCatalog, defaultShortcuts, type ToolItem } from './tool-catalog'

const storageKey = 'toolkit.shortcuts.v1'
export const shortcutLimit = 8
const byId = new Map(toolCatalog.filter((tool) => tool.type === 'tool').map((tool) => [tool.id, tool]))

function resolve(ids: string[]) {
  return Array.from(new Set(ids))
    .map((id) => byId.get(id))
    .filter((item): item is ToolItem => !!item)
}

export function loadShortcuts() {
  try {
    const ids = Taro.getStorageSync(storageKey)
    const items = Array.isArray(ids) ? resolve(ids) : []
    if (items.length) return items.slice(0, shortcutLimit)
  } catch {
    // 缓存不可用时仍提供默认入口。
  }
  return resolve(defaultShortcuts)
}

export function saveShortcuts(ids: string[]) {
  if (!ids.length || ids.length > shortcutLimit || resolve(ids).length !== ids.length) {
    throw new Error('常用工具选择无效')
  }
  Taro.setStorageSync(storageKey, ids)
}
