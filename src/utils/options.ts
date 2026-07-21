import type { Option } from '@/types/common'
import { humanise } from './format'

export function toOptions(values: readonly string[]): Option[] {
  return values.map((value) => ({ id: value, label: humanise(value) }))
}

export function toPlainOptions(values: readonly string[]): Option[] {
  return values.map((value) => ({ id: value, label: value }))
}
