import type { ReactNode } from 'react'
import { ScrollView, Text, View } from '@tarojs/components'
import ToolIntroCard, { themeClass, type ThemedTool } from '@/components/ToolIntroCard'
import NavigationBar from '@/components/NavigationBar'
import './Toolkit.scss'

interface PageProps {
  tool?: ThemedTool
  showIntro?: boolean
  title: string
  children: ReactNode
  header?: ReactNode
  footer?: ReactNode
  error?: string
  scrollKey?: string
  showTop?: boolean
}

export function ToolkitPage({
  tool,
  showIntro,
  title,
  children,
  header,
  footer,
  error,
  scrollKey,
  showTop,
}: PageProps) {
  return (
    <View className={`kit-shell ${tool ? themeClass(tool) : ''}`}>
      <NavigationBar title={title} back={!!title}>
        {!title && (
          <View className='kit-brand'>
            <View className='kit-mark'>
              {[0, 1, 2, 3].map((index) => (
                <View
                  key={index}
                  className='kit-tile'
                  style={{
                    left: index % 2 ? '55%' : '5%',
                    top: index < 2 ? '5%' : '55%',
                    opacity: index === 1 || index === 2 ? 0.52 : 1,
                  }}
                />
              ))}
            </View>
            <Text>全能工具箱</Text>
          </View>
        )}
      </NavigationBar>
      {header}
      <ScrollView
        key={scrollKey}
        scrollIntoView={showTop ? 'kit-start' : ''}
        className='kit-scroll'
        scrollY
        enhanced
        showScrollbar={false}
      >
        <View id='kit-start' className='kit-body'>
          {tool && showIntro && <ToolIntroCard tool={tool} />}
          {children}
        </View>
      </ScrollView>
      {footer && (
        <View className='kit-dock'>
          {!!error && <Text className='kit-error'>{error}</Text>}
          <View className='kit-buttons'>{footer}</View>
        </View>
      )}
    </View>
  )
}

export function Action({
  children,
  onClick,
  minor,
  disabled,
}: {
  children: ReactNode
  onClick: () => void
  minor?: boolean
  disabled?: boolean
}) {
  return (
    <View
      className={`kit-action ${minor ? 'kit-secondary' : ''} ${disabled ? 'kit-disabled' : ''}`}
      ariaRole='button'
      hoverClass={disabled ? 'none' : 'kit-press'}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </View>
  )
}
