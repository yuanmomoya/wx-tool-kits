export type ToolTone =
  | 'coral'
  | 'indigo'
  | 'mint'
  | 'amber'
  | 'violet'
  | 'red'
  | 'green'
  | 'sky'
  | 'deep'

export interface ToolItem {
  id: string
  title: string
  shortTitle?: string
  desc: string
  category: string
  keywords: string[]
  icon?: string
  iconColor?: string
  iconImage: string
  iconBg?: string
  tone?: ToolTone
  path?: string
  shortLink?: string
  label?: string
  button?: string
  pressKey?: string
  type?: 'tool' | 'topic'
  actionText?: string
}

const generatedIcon = (name: string) => `/assets/icons/tools/${name}.png`

const tools: ToolItem[] = [
  {
    id: 'image-compress',
    iconImage: generatedIcon('image-compress'),
    title: '图片压缩',
    desc: '按清晰度或文件大小压缩照片',
    icon: 'file-zip',
    iconColor: '#4d7b35',
    tone: 'green',
    category: '图片视频',
    path: '/packages/tools/image-compress/image-compress',
    keywords: ['压照片', '缩小图片', '图片变小', '报名', '图片处理', '图片', '压缩', '证件照', '素材', '体积'],
  },
  {
    id: 'document-copy',
    iconImage: generatedIcon('document-copy'),
    shortTitle: '证件排版',
    title: '证件材料复印排版',
    desc: '把身份证正反面或材料排到一张 A4 纸上',
    icon: 'file',
    iconColor: '#2d6895',
    tone: 'sky',
    category: '图片视频',
    path: '/packages/document-copy/index/index',
    keywords: ['打印扫描', '图片处理', '证件', '材料', '复印', '排版', '身份证', '正反面', 'A4', 'PDF', '材料复印', '证件复印'],
  },
  {
    id: 'image-resize',
    iconImage: generatedIcon('image-resize'),
    shortTitle: '改尺寸',
    title: '图片改尺寸',
    desc: '裁成指定尺寸，可选 JPG 或 PNG',
    icon: 'frame',
    iconColor: '#2d6895',
    tone: 'sky',
    category: '图片视频',
    path: '/packages/tools/image-resize/image-resize',
    keywords: ['图片处理', '图片尺寸', '证件照', '裁切', '改尺寸', '报名照', '头像', '像素', '一寸照', '二寸照'],
  },
  {
    id: 'long-image',
    iconImage: generatedIcon('long-image'),
    title: '长图拼接',
    desc: '多张截图合成一张长图',
    icon: 'image',
    iconColor: '#4f5fa8',
    tone: 'indigo',
    category: '图片视频',
    path: '/packages/tools/long-image/long-image',
    keywords: ['图片处理', '长图', '拼接', '截图', '聊天记录', '订单截图', '图片拼接', '长截图'],
  },
  {
    id: 'image-watermark',
    iconImage: generatedIcon('image-watermark'),
    title: '图片加水印',
    desc: '给身份证和材料图片加用途水印',
    icon: 'secured',
    iconColor: '#2f7567',
    tone: 'mint',
    category: '图片视频',
    path: '/packages/tools/image-watermark/image-watermark',
    keywords: ['添加身份证水印', '图片处理', '图片水印', '加水印', '证件水印', '办理银行卡', '银行卡专用', '幼儿园入园', '入园专用', '租房专用', '他用无效', '身份证水印', '材料水印'],
  },
  {
    id: 'privacy-cleaner',
    iconImage: generatedIcon('privacy-cleaner'),
    shortTitle: '隐私清理',
    title: '照片隐私清理',
    desc: '识别并清除位置、设备等照片信息',
    icon: 'shield',
    iconColor: '#2f7567',
    tone: 'mint',
    category: '图片视频',
    path: '/packages/tools/privacy-cleaner/privacy-cleaner',
    keywords: ['图片处理', '照片隐私', '图片隐私', '隐私清理', 'EXIF', 'GPS', '定位', '拍摄位置', '设备型号', '拍摄时间', '元数据'],
  },
  {
    id: 'nine-grid',
    iconImage: generatedIcon('nine-grid'),
    shortTitle: '九宫格',
    title: '九宫格切图',
    desc: '一键切朋友圈九宫格',
    icon: 'image',
    iconColor: '#c4622d',
    tone: 'coral',
    category: '图片视频',
    path: '/packages/tools/nine-grid/nine-grid',
    keywords: ['图片处理', '九宫格', '切图', '朋友圈', '方图', '3x3', '九格图', '图片分割'],
  },
  {
    id: 'qrcode',
    iconImage: generatedIcon('qrcode'),
    shortTitle: '二维码',
    title: '二维码生成',
    desc: '将文字或网址转成二维码',
    icon: 'qrcode',
    iconColor: '#2f7567',
    tone: 'mint',
    category: '图片视频',
    path: '/packages/tools/qrcode/qrcode',
    keywords: ['图片处理', '二维码', '生成', '扫码', '美化码', '链接'],
  },
  {
    id: 'pindou',
    iconImage: generatedIcon('pindou'),
    title: '拼豆',
    desc: '图片转 MARD 色号拼豆图纸',
    icon: 'image',
    iconColor: '#a85b52',
    tone: 'coral',
    category: '图片视频',
    path: '/packages/tools/pindou/pindou',
    keywords: ['图片处理', '拼豆', '拼豆图纸', '像素画', '像素图', 'MARD', '迈阿德', '色号', '豆豆图纸', '照片转拼豆'],
  },
  {
    id: 'video-compress',
    iconImage: generatedIcon('video-compress'),
    title: '视频压缩',
    desc: '本地压缩视频，减小发送体积',
    icon: 'video',
    iconColor: '#5d67d8',
    tone: 'indigo',
    category: '图片视频',
    path: '/packages/tools/video-compress/video-compress',
    keywords: ['视频处理', '视频', '压缩', '视频压缩', '体积', '发送', '相册', '本地处理'],
  },
  {
    id: 'mortgage',
    iconImage: generatedIcon('mortgage'),
    shortTitle: '房贷计算',
    title: '房贷计算器',
    desc: '估算月供，对比两种还款方式',
    icon: 'houses',
    iconColor: '#9a6a19',
    tone: 'amber',
    category: '财务社保',
    path: '/packages/tools/mortgage/mortgage',
    keywords: ['购房贷款', '买房', '生活计算', '房贷', '贷款', '利率', '月供', '组合贷'],
  },
  {
    id: 'salary',
    iconImage: generatedIcon('salary'),
    shortTitle: '工资计算',
    title: '工资计算器',
    desc: '根据月薪和扣除项目估算到手工资',
    icon: 'wallet',
    iconColor: '#6655a6',
    tone: 'violet',
    category: '财务社保',
    path: '/packages/tools/salary/salary',
    keywords: ['到手收入', '生活计算', '工资', '薪资', '税后', '个税', '五险一金', '到手工资'],
  },
  {
    id: 'retirement-pension',
    iconImage: generatedIcon('retirement-pension'),
    shortTitle: '养老金',
    title: '养老金估算器',
    desc: '估算退休后每月养老金',
    icon: 'wallet',
    iconColor: '#3f7a4b',
    tone: 'green',
    category: '财务社保',
    path: '/packages/tools/retirement-pension/retirement-pension',
    keywords: ['生活计算', '退休', '养老金', '退休工资', '退休金', '养老保险', '养老金估算器', '退休工资计算器', '社保退休', '计发月数'],
  },
  {
    id: 'retirement-age',
    iconImage: generatedIcon('retirement-age'),
    shortTitle: '退休年龄',
    title: '退休年龄计算器',
    desc: '按出生日期估算退休年月',
    icon: 'calendar',
    iconColor: '#2d6895',
    tone: 'sky',
    category: '财务社保',
    path: '/packages/tools/retirement-age/retirement-age',
    keywords: ['生活计算', '退休年龄', '延迟退休', '退休时间', '退休年月', '法定退休年龄', '出生年月', '退休计算', '养老金'],
  },
  {
    id: 'compound',
    iconImage: generatedIcon('compound'),
    shortTitle: '复利定投',
    title: '复利 / 定投计算器',
    desc: '估算长期复利增长和每月定投结果',
    icon: 'saving-pot',
    iconColor: '#3f7a4b',
    tone: 'green',
    category: '财务社保',
    path: '/packages/tools/compound/compound',
    keywords: ['理财计算', '复利', '定投', '理财', '投资', '基金', '本金', '收益率', '年化', '长期投资'],
  },
  {
    id: 'restaurant',
    iconImage: generatedIcon('restaurant'),
    shortTitle: '餐饮投资',
    title: '餐饮投资计算器',
    desc: '开店成本、保本和经营分析',
    icon: 'shop',
    iconColor: '#24584d',
    tone: 'deep',
    category: '财务社保',
    path: '/packages/tools/restaurant/restaurant',
    keywords: ['经营测算', '经营计算', '餐饮', '餐饮开店', '开店', '投资', '建店成本', '盈亏平衡', '经营分析', '保本'],
  },
  {
    id: 'price-compare',
    iconImage: generatedIcon('price-compare'),
    shortTitle: '商品比价',
    title: '比价计算器',
    desc: '按规格算单价，快速看哪个更划算',
    icon: 'discount',
    iconColor: '#b66f18',
    tone: 'amber',
    category: '日常计算',
    path: '/packages/tools/price-compare/price-compare',
    keywords: ['生活计算', '比价', '单价', '哪个便宜', '哪个划算', '购物', '克价', '斤价', '毫升价', '价格比较'],
  },
  {
    id: 'converter',
    iconImage: generatedIcon('converter'),
    title: '单位换算',
    desc: '长度面积重量快捷换',
    icon: 'measurement',
    iconColor: '#a85b52',
    tone: 'coral',
    category: '日常计算',
    path: '/packages/tools/converter/converter',
    keywords: ['单位', '换算', '长度', '面积', '重量', '体积', '温度'],
  },
  {
    id: 'date-diff',
    iconImage: generatedIcon('date-diff'),
    shortTitle: '日期间隔',
    title: '日期间隔计算器',
    desc: '算相差天数，也能推算前后日期',
    icon: 'calendar',
    iconColor: '#2d6895',
    tone: 'sky',
    category: '日常计算',
    path: '/packages/tools/date-diff/date-diff',
    keywords: ['生活计算', '日期', '间隔', '天数', '相差几天', '倒计时', '纪念日', '前后日期', '工作日', '日期计算'],
  },
  {
    id: 'shelf-life',
    iconImage: generatedIcon('shelf-life'),
    shortTitle: '保质期',
    title: '商品保质期计算器',
    desc: '快速算出到期日和剩余天数',
    icon: 'calendar',
    iconColor: '#b67f2e',
    tone: 'amber',
    category: '日常计算',
    path: '/packages/tools/shelf-life/shelf-life',
    keywords: ['生活计算', '保质期', '到期', '过期', '商品', '食品', '生产日期', '有效期', '保鲜'],
  },
  {
    id: 'ruler',
    iconImage: generatedIcon('ruler'),
    title: '校准尺子',
    desc: '用身份证或银行卡校准屏幕刻度',
    icon: 'measurement',
    iconColor: '#2d7467',
    tone: 'mint',
    category: '日常计算',
    path: '/packages/tools/ruler/ruler',
    keywords: ['尺子', '测量', '长度', '厘米', '毫米', '屏幕尺子', '校准尺子', '银行卡', '身份证'],
  },
  {
    id: 'pelvic-floor',
    iconImage: generatedIcon('pelvic-floor'),
    title: '盆底肌训练',
    desc: '10分钟渐进收缩和放松',
    icon: 'activity',
    iconColor: '#2f7567',
    tone: 'mint',
    category: '生活健康',
    path: '/packages/tools/pelvic-floor/pelvic-floor',
    keywords: ['盆底肌', '缩肛', '凯格尔', '提肛', 'Kegel', '性功能', '控尿'],
  },
  {
    id: 'bmi',
    iconImage: generatedIcon('bmi'),
    title: 'BMI 计算',
    desc: '科学评估身体健康指标',
    icon: 'heart',
    iconColor: '#2d6895',
    tone: 'sky',
    category: '生活健康',
    path: '/packages/tools/bmi/bmi',
    keywords: ['bmi', '体重', '身高', '健康', '指数'],
  },
  {
    id: 'bmr',
    iconImage: generatedIcon('bmr'),
    title: '基础代谢率',
    desc: '了解身体每日基础消耗',
    icon: 'activity',
    iconColor: '#c4622d',
    tone: 'coral',
    category: '生活健康',
    path: '/packages/tools/bmr/bmr',
    keywords: ['bmr', '基础代谢', '代谢率', '热量', '卡路里', '每日消耗'],
  },
  {
    id: 'relationship',
    iconImage: generatedIcon('relationship'),
    shortTitle: '亲戚称呼',
    title: '亲戚关系计算器',
    desc: '快速算出称呼，姑舅姨表不再卡壳',
    icon: 'usergroup',
    iconColor: '#8b5a4a',
    tone: 'coral',
    category: '休闲娱乐',
    path: '/packages/tools/relationship/relationship',
    keywords: ['生活辅助', '生活计算', '亲戚', '称呼', '关系', '家庭', '家族', '姑妈', '舅舅', '姨妈', '表哥', '堂姐'],
  },
  {
    id: 'choice-helper',
    iconImage: generatedIcon('choice-helper'),
    shortTitle: '帮我选',
    title: '选择困难助手',
    desc: '模板优先帮你做决定',
    icon: 'app',
    iconColor: '#c4662d',
    tone: 'coral',
    category: '休闲娱乐',
    path: '/packages/tools/choice-helper/choice-helper',
    keywords: ['生活辅助', '生活娱乐', '选择困难', '随机决定', '今天吃什么', '喝什么', '周末做什么', '谁来做', '随机选择'],
  },
  {
    id: 'poker-ledger',
    iconImage: generatedIcon('poker-ledger'),
    title: '打牌记账',
    desc: '本地记输赢，自动结算谁付谁',
    icon: 'money',
    iconColor: '#6655a6',
    tone: 'violet',
    category: '休闲娱乐',
    path: '/packages/tools/poker-ledger/poker-ledger',
    keywords: ['棋牌记账', '棋牌工具', '打牌', '麻将', '扑克', '记账', '牌局', '结算', '输赢', '谁付谁'],
  },
  {
    id: 'zodiac',
    iconImage: generatedIcon('zodiac'),
    shortTitle: '星座',
    title: '星座计算器',
    desc: '输入生日快速查询十二星座',
    icon: 'star-filled',
    iconColor: '#f0c36b',
    tone: 'indigo',
    category: '休闲娱乐',
    path: '/packages/tools/zodiac/zodiac',
    keywords: ['生活娱乐', '星座', '生日', '十二星座', '白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'],
  },
  {
    id: 'social-security-card',
    shortTitle: '社保卡',
    title: '电子社保卡',
    desc: '社保查询与医保码',
    iconImage: '/assets/icons/social-security-card.png',
    iconBg: 'white',
    tone: 'red',
    category: '民生服务',
    shortLink: '#小程序://电子社保卡/Tm6FppEAraGw4Hg',
    keywords: ['电子社保卡', '社保', '医保', '医保码', '社保卡', '民生服务'],
  },
  {
    id: 'service-12333',
    title: '12333',
    desc: '人社服务查询与办理入口',
    iconImage: '/assets/icons/service-12333.png',
    iconBg: 'white',
    tone: 'red',
    category: '民生服务',
    shortLink: '#小程序://12333/FbL4BBX7Mt37teF',
    keywords: ['12333', '人社', '社保', '养老', '就业', '劳动', '民生服务'],
  },
  {
    id: 'national-service-platform',
    shortTitle: '政务服务',
    title: '国家政务服务平台',
    desc: '政务服务、证照和办事入口',
    iconImage: '/assets/icons/national-service-platform.png',
    iconBg: 'white',
    tone: 'red',
    category: '民生服务',
    shortLink: '#小程序://国家政务服务平台/TKudDlu2oipvrYC',
    keywords: ['国家政务服务平台', '政务', '办事', '证照', '社保', '医保', '公积金', '民生服务'],
  },
]

export const topicCards: ToolItem[] = [
  {
    id: 'guide',
    iconImage: generatedIcon('guide'),
    label: '新手指南',
    title: '新手指南',
    desc: '四步学会使用工具箱，从找工具到保存结果',
    icon: 'book-open',
    iconColor: '#24584d',
    button: '查看指南',
    tone: 'deep',
    pressKey: 'topic-guide',
    category: '使用指南',
    path: '/packages/tools/guide/guide',
    keywords: ['指南', '教程', '使用', '帮助', '新手', '新手必读'],
  },
]

export const toolCatalog: ToolItem[] = [
  ...tools.map((item) => ({
    ...item,
    type: 'tool' as const,
    actionText: item.shortLink ? '跳转小程序' : '打开工具',
  })),
  ...topicCards.map((item) => ({
    ...item,
    type: 'topic' as const,
    actionText: '查看专题',
  })),
]

/** 已完成迁移、可直接 navigate 的页面路径 */
export const migratedPaths = new Set<string>([
  '/pages/index/index',
  '/pages/search/search',
  '/packages/tools/guide/guide',
  '/pages/coming-soon/coming-soon',
  '/packages/tools/image-compress/image-compress',
  '/packages/tools/image-resize/image-resize',
  '/packages/tools/image-watermark/image-watermark',
  '/packages/tools/privacy-cleaner/privacy-cleaner',
  '/packages/tools/long-image/long-image',
  '/packages/tools/nine-grid/nine-grid',
  '/packages/document-copy/index/index',
  '/packages/tools/qrcode/qrcode',
  '/packages/tools/video-compress/video-compress',
  '/packages/tools/pelvic-floor/pelvic-floor',
  '/packages/tools/bmi/bmi',
  '/packages/tools/bmr/bmr',
  '/packages/tools/mortgage/mortgage',
  '/packages/tools/salary/salary',
  '/packages/tools/retirement-pension/retirement-pension',
  '/packages/tools/retirement-age/retirement-age',
  '/packages/tools/compound/compound',
  '/packages/tools/converter/converter',
  '/packages/tools/price-compare/price-compare',
  '/packages/tools/date-diff/date-diff',
  '/packages/tools/shelf-life/shelf-life',
  '/packages/tools/zodiac/zodiac',
  '/packages/tools/choice-helper/choice-helper',
  '/packages/tools/restaurant/restaurant',
  '/packages/tools/relationship/relationship',
  '/packages/tools/ruler/ruler',
  '/packages/tools/poker-ledger/poker-ledger',
  '/packages/tools/pindou/pindou',
])

const catalogTools = toolCatalog.filter((tool) => tool.type === 'tool')

export const toolGroups = Array.from(new Set(catalogTools.map(tool => tool.category)), title => ({
  title,
  items: catalogTools.filter(tool => tool.category === title),
}))

const normalize = (value: string) => value.toLowerCase().replace(/\s+/g, '')

export function searchTools(keyword: string): ToolItem[] {
  const query = normalize(keyword)
  if (!query) return toolCatalog
  const group = toolGroups.find(item => item.title === query)
  if (group) return group.items
  function rank(tool: ToolItem) {
    const titles = [tool.title, tool.shortTitle || ''].map(normalize)
    if (titles.includes(query)) return 3
    if (titles.some(title => title.includes(query))) return 2
    return [tool.category, ...tool.keywords, tool.desc].some(text => normalize(text).includes(query)) ? 1 : 0
  }
  return toolCatalog.map(tool => ({ tool, score: rank(tool) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.tool)
}

export const featuredTools = [
  { id: 'pelvic-floor', art: 'landscape', caption: '每天 10 分钟，跟着节奏练习', action: '去训练' },
  { id: 'document-copy', art: 'paper', caption: '证件正反面，排在一张 A4 纸上', action: '去排版' },
  { id: 'pindou', art: 'beads', caption: '把喜欢的图片变成拼豆图纸', action: '去制作' },
  { id: 'image-compress', art: 'photo-size', caption: '指定文件大小，轻松压缩照片', action: '去压缩' },
  { id: 'long-image', art: 'collage', caption: '多张截图，拼成一张长图', action: '去拼接' },
].map(({ id, ...banner }) => ({
  ...banner,
  tool: tools.find((tool) => tool.id === id)!,
}))

export const defaultShortcuts = [
  'document-copy', 'image-compress', 'long-image', 'image-resize',
  'mortgage', 'salary', 'qrcode', 'price-compare',
]
