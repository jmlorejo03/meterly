export const BATH_METHODS = [
  { value: 'shower', label: 'Shower' },
  { value: 'tabo', label: 'Tabo bath' },
] as const

export const TOILET_FLUSH_OPTIONS = [
  { value: 3.5, label: 'Tabo / half-flush · about 3.5 L' },
  { value: 6, label: 'Modern full flush · about 6 L' },
  { value: 9, label: 'Older tank · about 9 L' },
] as const

export const WATER_USE = {
  showerLitresPerMinute: 9,
  taboBathLitres: 18,
  laundryLitresPerLoad: 100,
  dishwashingLitresPerTapMinute: 8,
  weeksPerMonth: 4.33,
}

export const WATER_HABIT_INPUTS = [
  { key: 'showers', label: 'Baths per day (household)', max: 12, unit: 'baths', assumption: 'about 9 L/min shower or 18 L/tabo bath' },
  { key: 'minutes', label: 'Minutes per shower', max: 30, unit: 'minutes', assumption: 'about 9 L per minute' },
  { key: 'laundry', label: 'Laundry loads per week', max: 14, unit: 'loads', assumption: 'about 100 L per load; varies by machine' },
  { key: 'dishes', label: 'Dishwashing tap minutes per day', max: 60, unit: 'minutes', assumption: 'about 8 L per minute' },
  { key: 'flushes', label: 'Toilet flushes per day', max: 40, unit: 'flushes', assumption: 'choose a flush type above' },
] as const
