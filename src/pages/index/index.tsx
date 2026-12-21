import { useState } from 'react'
import { Image, Swiper, SwiperItem, Text, View } from '@tarojs/components'
import Taro, { useDidShow, useShareAppMessage, useShareTimeline } from '@tarojs/taro'

import { ToolkitPage } from '@/components/Toolkit'
import { openTool } from '@/utils/navigate'
import { featuredTools, toolGroups, topicCards, type ToolItem } from '@/utils/tool-catalog'
import { loadShortcuts } from '@/utils/shortcuts'
import './index.scss'

const icons: Record<string, string> = {
  图片视频: 'photo',
  财务社保: 'wallet',
  日常计算: 'calculator',
  生活健康: 'health',
  休闲娱乐: 'games',
  民生服务: 'service',
}
const colors = ['#e6efff', '#e0f6eb', '#eeedff', '#e4f3ff', '#fff1dc', '#f1ebff', '#e0f5f2', '#fff0dd']

function open(tool: ToolItem) {
  openTool({ name: tool.title, path: tool.path, shortLink: tool.shortLink })
}

function directory(query = '') {
  Taro.navigateTo({ url: '/pages/search/search' + query })
}

function FeaturedCarousel() {
  const [active, setActive] = useState(0)
  return (
    <View className='home-hero'>
      <Swiper
        className='home-slides'
        autoplay
        circular
        interval={4000}
        duration={450}
        current={active}
        onChange={(event) => setActive(event.detail.current)}
      >
        {featuredTools.map(({ tool, art, caption, action }) => (
          <SwiperItem key={tool.id}>
            <View className='home-banner' hoverClass='kit-press' onClick={() => open(tool)}>
              <Image
                className='home-scenery'
                src={`/assets/icons/directory/${art}.jpg`}
                mode='scaleToFill'
              />
              <View className='home-copy'>
                <Text className='home-title'>{tool.shortTitle || tool.title}</Text>
                <Text className='home-desc'>{caption}</Text>
                <View className='home-start'>
                  <Text>{action}　→</Text>
                </View>
              </View>
            </View>
          </SwiperItem>
        ))}
      </Swiper>
      <View className='home-dots'>
        {featuredTools.map(({ tool }, index) => (
          <View key={tool.id} className={index === active ? 'home-dot home-current' : 'home-dot'} />
        ))}
      </View>
    </View>
  )
}

export default function IndexPage() {
  const [quick, setQuick] = useState(loadShortcuts)
  useDidShow(() => setQuick(loadShortcuts()))
  const title = '日常要用的小工具，这里基本齐了'
  useShareAppMessage(() => ({ title, path: '/pages/index/index' }))
  useShareTimeline(() => ({ title }))

  return (
    <ToolkitPage title=''>
      <View className='directory-search' onClick={() => directory('?focus=1')} hoverClass='kit-press'>
        <Image className='directory-lens' src='/assets/icons/directory/search.png' />
        <Text>搜索工具，试试「证件照」</Text>
      </View>
      <FeaturedCarousel />
      <View className='home-heading'>
        <Text className='kit-title'>常用工具</Text>
        <View className='kit-link' onClick={() => directory('?edit=1')}>
          <Image className='home-edit' src='/assets/icons/directory/edit.png' />
          编辑
        </View>
      </View>
      <View className='home-grid'>
        {quick.map((tool, index) => (
          <View className='home-entry' key={tool.id} onClick={() => open(tool)} hoverClass='kit-press'>
            <View className='home-icon' style={{ backgroundColor: colors[index] }}>
              <Image className='home-image' src={tool.iconImage} mode='aspectFit' />
            </View>
            <Text>{tool.shortTitle || tool.title}</Text>
          </View>
        ))}
      </View>
      <View className='home-heading'>
        <Text className='kit-title'>按分类找</Text>
        <View className='kit-link' onClick={() => directory()}>
          全部工具　›
        </View>
      </View>
      <View className='home-groups'>
        {toolGroups.map(({ title, items }) => (
          <View
            className='home-category'
            key={title}
            hoverClass='kit-press'
            onClick={() => directory('?group=' + encodeURIComponent(title))}
          >
            <Image className='home-category-icon' src={`/assets/icons/directory/${icons[title]}.png`} />
            <Text className='home-category-label'>{title}</Text>
            <Text className='kit-note'>{items.length}</Text>
          </View>
        ))}
      </View>
      <View className='home-guide' onClick={() => open(topicCards[0])}>
        <Image className='home-book' src='/assets/icons/directory/guide.png' />
        {topicCards[0].title}　›
      </View>
    </ToolkitPage>
  )
}
