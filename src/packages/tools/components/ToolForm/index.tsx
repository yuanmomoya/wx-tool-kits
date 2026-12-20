import type { ReactNode } from 'react'
import { View, Text, Input } from '@tarojs/components'
import './ToolForm.scss'

export function formatMoney(value: number) {
  return value.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',')
}

export function Field({
  label,
  unit,
  value,
  onChange,
  integer,
  placeholder,
}: {
  label: string
  unit: string
  value: string
  onChange: (value: string) => void
  integer?: boolean
  placeholder?: string
}) {
  return (
    <View className='form-row form-field'>
      <Text>{label}</Text>
      <Input
        className='form-input'
        type={integer ? 'number' : 'digit'}
        maxlength={12}
        value={value}
        placeholder={placeholder || '请输入'}
        ariaLabel={label}
        onInput={(event) => onChange(event.detail.value.trim())}
      />
      <Text className='form-unit'>{unit}</Text>
    </View>
  )
}

export function Options<T extends string>({
  options,
  value,
  onChange,
  chips,
}: {
  options: readonly (readonly [T, string])[]
  value: T
  onChange: (value: T) => void
  chips?: boolean
}) {
  return (
    <View className={chips ? 'form-chips' : 'form-options'}>
      {options.map(([key, label]) => (
        <View
          key={key}
          onClick={() => onChange(key)}
          hoverClass='kit-press'
          className={`form-option ${key === value ? 'form-selected' : ''}`}
        >
          {label}
        </View>
      ))}
    </View>
  )
}

export function Summary({
  label,
  amount,
  unit,
  items,
  children,
}: {
  label: string
  amount: string
  unit?: string
  items: [string, string][]
  children?: ReactNode
}) {
  return (
    <View className='form-summary'>
      <Text>{label}</Text>
      <View className='form-amount'>
        <Text className='form-total'>{amount}</Text>
        <Text>{unit}</Text>
      </View>
      <View className='form-pair'>
        {items.map(([title, value]) => (
          <View className='form-stat' key={title}>
            <Text>{title}</Text>
            <Text className='form-value'>{value}</Text>
          </View>
        ))}
      </View>
      {children}
    </View>
  )
}
