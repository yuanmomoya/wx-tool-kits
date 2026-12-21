export const themes = {
  'image-compress': ['coast', '把照片压小一点', '按清晰度或目标大小压缩'],
  'image-resize': ['coast', '适配报名照和头像', '选择预设尺寸，或自定义宽高'],
  'long-image': ['coast', '截图连成一张', '选 2 至 9 张图片，可调整顺序'],
  'nine-grid': ['coast', '一张照片，九张方图', '调整裁切区域，按顺序保存'],
  'video-compress': ['coast', '缩小视频体积', '选择压缩档位，在本机处理'],
  'image-watermark': ['lake', '标清材料用途', '设置专用文字，生成水印副本'],
  'privacy-cleaner': ['lake', '分享前检查照片', '查看位置、设备和拍摄时间'],
  qrcode: ['violet', '扫码分享内容', '输入文字或链接，可添加图标'],
  'document-copy': ['coast', '材料排成一张纸', '导出 A4 图片或单页 PDF'],
  bmi: ['lake', '看看体重指数', '结合身高和体重查看成人参考区间'],
  bmr: ['lake', '一天消耗多少热量', '估算基础代谢和活动消耗'],
  salary: ['city', '工资到手多少', '查看扣款明细与税后收入'],
  mortgage: ['city', '每月还款多少', '对比两种还款方式的月供和利息'],
  'retirement-age': ['city', '哪个月退休', '根据出生年月和人员类型估算'],
  'retirement-pension': ['city', '退休后每月领多少', '按缴费情况估算，以当地核定为准'],
  compound: ['city', '看看长期积累', '对比投入本金、定投和预计收益'],
  restaurant: ['sunset', '开店要准备多少钱', '分别测算开店成本、保本线和利润'],
  converter: ['coast', '单位快速换算', '输入即换算，支持交换单位'],
  'price-compare': ['sunset', '哪个规格更划算', '填两组价格和规格，自动对比单价'],
  'date-diff': ['coast', '日子相隔多远', '算日期间隔，或推算前后日期'],
  'shelf-life': ['lake', '还剩多少天', '根据生产日期和保质期估算'],
  ruler: ['coast', '先校准，再测量', '用银行卡长边校准屏幕刻度'],
  relationship: ['sunset', '亲戚怎么称呼', '依次点选关系，查看常见叫法'],
  'choice-helper': ['violet', '随机挑一个', '选用模板，或添加自己的选项'],
  zodiac: ['violet', '生日对应哪个星座', '选择公历生日，查看星座和日期范围'],
  pindou: ['sunset', '照片变拼豆图纸', '使用 MARD 221 色板，可逐格调整'],
  'poker-ledger': ['violet', '记下每局输赢', '本机保存账本，自动算出谁付给谁'],
  guide: ['coast', '四步学会用工具', '查找、填写、处理和保存'],
} as const

export type ThemedTool = keyof typeof themes

export function themeClass(tool: ThemedTool) {
  return 'theme-' + themes[tool][0]
}
