import { useState } from 'react'
import { Image, Input, Text, View } from '@tarojs/components'
import Taro, { useLoad } from '@tarojs/taro'
import { ToolkitPage, Action } from '@/components/Toolkit'
import { openTool } from '@/utils/navigate'
import {
  defaultShortcuts,
  toolCatalog,
  searchTools,
  toolGroups,
  topicCards,
  type ToolItem,
} from '@/utils/tool-catalog'
import { loadShortcuts, saveShortcuts, shortcutLimit } from '@/utils/shortcuts'
import './search.scss'

const allGroups = [...toolGroups, { title: '使用指南', items: topicCards }]
const categories = ['', ...toolGroups.map((group) => group.title)]

function decode(value = '') {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export default function SearchPage() {
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('')
  const [focus, setFocus] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<string[]>([])
  useLoad((options) => {
    const group = decode(options.group)
    setCategory(categories.includes(group) ? group : '')
    setKeyword(decode(options.keyword))
    setFocus(options.focus === '1')
    if (options.edit === '1') {
      setEditing(true)
      setDraft(loadShortcuts().map((tool) => tool.id))
    }
  })

  const query = keyword.trim()
  const groups = editing ? toolGroups : allGroups
  const results = query ? searchTools(query).filter((item) => !editing || item.type === 'tool') : []

  function search(value: string) {
    setKeyword(value)
    setCategory('')
  }

  function toggle(id: string) {
    if (draft.includes(id)) setDraft(draft.filter((key) => key !== id))
    else if (draft.length === shortcutLimit)
      Taro.showToast({ title: '已选满 8 个，请先取消一个', icon: 'none' })
    else setDraft([...draft, id])
  }

  function finish() {
    try {
      saveShortcuts(draft)
    } catch {
      Taro.showToast({ title: '保存失败，请检查本机存储后重试', icon: 'none' })
      return
    }
    if (Taro.getCurrentPages().length > 1) Taro.navigateBack()
    else Taro.reLaunch({ url: '/pages/index/index' })
  }

  function rows(items: ToolItem[]) {
    return (
      <View className='directory-list'>
        {items.map((item) => {
          const selected = draft.includes(item.id)
          return (
            <View
              key={item.id}
              className='directory-row'
              hoverClass='kit-press'
              onClick={() =>
                editing
                  ? toggle(item.id)
                  : openTool({ name: item.title, path: item.path, shortLink: item.shortLink })
              }
            >
              <Image className='directory-icon' src={item.iconImage} mode='aspectFit' />
              <View className='directory-copy'>
                <Text className='directory-name'>{item.title}</Text>
                <Text className='kit-note'>{item.desc}</Text>
              </View>
              {editing ? (
                <View className={`directory-mark ${selected ? 'directory-active' : ''}`}>
                  {selected ? '✓' : '＋'}
                </View>
              ) : (
                <Text className='kit-note'>{item.shortLink ? '小程序 ↗' : '〉'}</Text>
              )}
            </View>
          )
        })}
      </View>
    )
  }

  const header = (
    <View className='directory-header'>
      <View className='directory-search'>
        <Image className='directory-lens' src='/assets/icons/directory/search.png' />
        <Input
          className='search-input'
          placeholder='搜索名称、分类或用途'
          type='text'
          confirmType='search'
          focus={focus}
          onBlur={() => setFocus(false)}
          value={keyword}
          onInput={(e) => search(e.detail.value)}
          onConfirm={(e) => search(e.detail.value)}
        />
        {!!keyword && (
          <View
            className='directory-clear'
            onClick={() => {
              search('')
              setFocus(true)
            }}
          >
            ×
          </View>
        )}
      </View>
      {editing ? (
        <View className='directory-selected'>
          <View className='directory-heading'>
            <Text className='kit-title'>
              已选 {draft.length}/{shortcutLimit}
            </Text>
            <Text className='kit-note'>点标签可移除</Text>
          </View>
          <View className='directory-tags'>
            {draft.map((id) => {
              const tool = toolCatalog.find((item) => item.id === id)
              return (
                <View key={id} className='directory-tag' onClick={() => toggle(id)}>
                  {tool?.shortTitle || tool?.title} ×
                </View>
              )
            })}
            {!draft.length && <Text className='kit-note'>请从下方选择至少一个工具</Text>}
          </View>
        </View>
      ) : (
        !query && (
          <View className='directory-filters'>
            {categories.map((name) => (
              <View
                key={name || 'all'}
                className={`directory-filter ${category === name ? 'directory-active' : ''}`}
                onClick={() => setCategory(name)}
              >
                {name || '全部'}
              </View>
            ))}
          </View>
        )
      )}
    </View>
  )
  const footer = editing && (
    <>
      <Action minor onClick={() => setDraft(defaultShortcuts)}>
        恢复默认
      </Action>
      <Action disabled={!draft.length} onClick={finish}>
        完成 · {draft.length}/{shortcutLimit}
      </Action>
    </>
  )

  return (
    <ToolkitPage
      title={editing ? '编辑常用工具' : query ? '搜索工具' : '全部工具'}
      header={header}
      footer={footer}
      scrollKey={query || category || 'all'}
    >
      {query ? (
        <>
          <View className='directory-heading'>
            <Text className='kit-title'>搜索结果　{results.length}</Text>
          </View>
          {results.length ? (
            rows(results)
          ) : (
            <View className='directory-empty'>
              <Image className='directory-icon' src='/assets/icons/directory/search.png' />
              <Text className='kit-title'>没有找到相关工具</Text>
              <Text className='kit-note'>试试更短的关键词，或按用途浏览</Text>
              <View className='directory-tags'>
                {['图片', '月供', '记账'].map((word) => (
                  <View key={word} className='directory-tag' onClick={() => search(word)}>
                    {word}
                  </View>
                ))}
              </View>
              <View className='kit-link' onClick={() => search('')}>
                查看全部工具
              </View>
            </View>
          )}
        </>
      ) : (
        groups
          .filter((group) => !category || group.title === category)
          .map((group) => (
            <View key={group.title}>
              <View className='directory-heading'>
                <Text className='kit-title'>{group.title}</Text>
                <Text className='kit-note'>{group.items.length}</Text>
              </View>
              {rows(group.items)}
            </View>
          ))
      )}
    </ToolkitPage>
  )
}
