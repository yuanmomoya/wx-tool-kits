import { Image, Text, View } from '@tarojs/components'
import './ToolIntroCard.scss'

import { themes, type ThemedTool } from './themes'
export { themeClass, type ThemedTool } from './themes'

export default function ToolIntroCard({ tool }: { tool: ThemedTool }) {
  const [scene, title, description] = themes[tool]
  return (
    <View className='tool-intro-card'>
      <Image className='tool-scene' mode='scaleToFill' src={`/assets/icons/scenes/${scene}.jpg`} />
      <View className='tool-caption'>
        <Text className='tool-headline'>{title}</Text>
        <Text className='tool-description'>{description}</Text>
      </View>
      <View className='tool-emblem'>
        <Image className='tool-symbol' mode='aspectFit' src={`/assets/icons/tools/${tool}.png`} />
      </View>
    </View>
  )
}
