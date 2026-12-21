import '@tarojs/taro'

// Taro 4.0.9 的 WindowConfig 尚未声明微信的 WebView 组件框架开关。
declare module '@tarojs/taro' {
  interface WindowConfig {
    glassEaselWebview?: boolean
  }
}
