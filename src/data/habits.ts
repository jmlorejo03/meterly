export const WATER_USE = {
  showerLitresPerMinute: 9,
  laundryLitresPerLoad: 100,
  dishwashingLitresPerTapMinute: 8,
  flushLitres: 6,
  weeksPerMonth: 4.33,
}

export const WATER_HABIT_INPUTS = [
  { key: 'showers', label: 'Showers per day (household)', max: 12, unit: 'showers', assumption: '9 L per minute' },
  { key: 'minutes', label: 'Minutes per shower', max: 30, unit: 'minutes', assumption: '9 L per minute' },
  { key: 'laundry', label: 'Laundry loads per week', max: 14, unit: 'loads', assumption: '100 L per load' },
  { key: 'dishes', label: 'Dishwashing tap minutes per day', max: 60, unit: 'minutes', assumption: '8 L per minute' },
  { key: 'flushes', label: 'Toilet flushes per day', max: 40, unit: 'flushes', assumption: '6 L per flush' },
] as const
