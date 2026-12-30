import { Text, View } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { Action, ToolkitPage } from '@/components/Toolkit'
import './coming-soon.scss'

function toolTitle(value = '') {
  try {
    return decodeURIComponent(value).trim() || '这个工具'
  } catch {
    return '这个工具'
  }
}

export default function ComingSoonPage() {
  const router = useRouter()
  return (
    <ToolkitPage title='工具暂不可用'>
      <View className='kit-card'>
        <Text className='kit-title'>{toolTitle(router.params.title)}暂不可用</Text>
        <Text className='unavailable-note'>可以按名称或用途搜索其他工具。</Text>
        <Action onClick={() => Taro.redirectTo({ url: '/pages/search/search?focus=1' })}>
          查找其他工具
        </Action>
      </View>
    </ToolkitPage>
  )
}
