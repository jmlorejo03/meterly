import { APPLIANCE_PRESETS } from '../data/appliances'
import type { Appliance } from '../lib/state'

const SAMPLE_APPLIANCES = new Set([
  'Inverter aircon 1.0HP',
  'Electric fan',
  'Refrigerator',
  'Laptop',
  'LED TV',
])

export function createSampleHousehold(): Appliance[] {
  return APPLIANCE_PRESETS.filter(preset => SAMPLE_APPLIANCES.has(preset.name)).map(preset => ({
    ...preset,
    qty: 1,
    days: 30,
    id: crypto.randomUUID(),
    target: preset.hours,
  }))
}
