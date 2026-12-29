export type AppliancePreset = {
  name: string
  watts: number
  hours: number
  category: string
  cycling?: boolean
}

export const APPLIANCE_PRESETS: AppliancePreset[] = [
  { name: 'Inverter aircon 1.0HP', watts: 600, hours: 8, category: 'Cooling', cycling: true },
  { name: 'Inverter aircon 1.5HP', watts: 900, hours: 8, category: 'Cooling', cycling: true },
  { name: 'Window non-inverter aircon 0.5HP', watts: 550, hours: 8, category: 'Cooling', cycling: true },
  { name: 'Clip fan', watts: 15, hours: 12, category: 'Cooling' },
  { name: 'Desk/table fan', watts: 40, hours: 12, category: 'Cooling' },
  { name: 'Electric fan', watts: 60, hours: 12, category: 'Cooling' },
  { name: 'Stand/electric fan', watts: 60, hours: 12, category: 'Cooling' },
  { name: 'Ceiling fan', watts: 65, hours: 12, category: 'Cooling' },
  { name: 'Exhaust fan', watts: 30, hours: 8, category: 'Cooling' },
  { name: 'Air cooler', watts: 65, hours: 8, category: 'Cooling' },
  { name: 'Phone charger', watts: 18, hours: 2, category: 'Personal & Charging' },
  { name: 'Fast phone charger', watts: 33, hours: 2, category: 'Personal & Charging' },
  { name: 'Tablet charger', watts: 20, hours: 2, category: 'Personal & Charging' },
  { name: 'Power bank charging', watts: 18, hours: 3, category: 'Personal & Charging' },
  { name: 'Rechargeable fan charging', watts: 15, hours: 4, category: 'Personal & Charging' },
  { name: 'Hair dryer', watts: 1200, hours: 0.2, category: 'Personal & Charging' },
  { name: 'Electric flat iron', watts: 1000, hours: 0.3, category: 'Personal & Charging' },
  { name: 'Rice cooker', watts: 500, hours: 1, category: 'Kitchen' },
  { name: 'Electric kettle', watts: 1500, hours: 0.3, category: 'Kitchen' },
  { name: 'Air fryer', watts: 1400, hours: 0.5, category: 'Kitchen' },
  { name: 'Induction cooker', watts: 1500, hours: 1, category: 'Kitchen', cycling: true },
  { name: 'Microwave oven', watts: 1000, hours: 0.3, category: 'Kitchen' },
  { name: 'Coffee maker', watts: 800, hours: 0.3, category: 'Kitchen' },
  { name: 'Blender', watts: 400, hours: 0.1, category: 'Kitchen' },
  { name: 'Toaster / sandwich maker', watts: 750, hours: 0.2, category: 'Kitchen' },
  { name: 'Hot/cold water dispenser', watts: 550, hours: 8, category: 'Kitchen', cycling: true },
  { name: 'Refrigerator', watts: 60, hours: 24, category: 'Kitchen', cycling: true },
  { name: 'Refrigerator inverter', watts: 60, hours: 24, category: 'Kitchen', cycling: true },
  { name: 'Chest freezer', watts: 90, hours: 24, category: 'Kitchen', cycling: true },
  { name: 'LED bulb 9W', watts: 9, hours: 5, category: 'Work & Entertainment' },
  { name: 'LED bulb 15W', watts: 15, hours: 5, category: 'Work & Entertainment' },
  { name: 'LED tube light', watts: 18, hours: 5, category: 'Work & Entertainment' },
  { name: 'Desk lamp', watts: 10, hours: 5, category: 'Work & Entertainment' },
  { name: 'Wi-Fi router', watts: 10, hours: 24, category: 'Work & Entertainment' },
  { name: 'Laptop', watts: 60, hours: 8, category: 'Work & Entertainment' },
  { name: 'External monitor', watts: 25, hours: 8, category: 'Work & Entertainment' },
  { name: 'Desktop PC', watts: 200, hours: 6, category: 'Work & Entertainment' },
  { name: 'LED TV 32"–43"', watts: 70, hours: 5, category: 'Work & Entertainment' },
  { name: 'LED TV', watts: 70, hours: 5, category: 'Work & Entertainment' },
  { name: 'Smart TV 55"', watts: 110, hours: 5, category: 'Work & Entertainment' },
  { name: 'Gaming console', watts: 120, hours: 3, category: 'Work & Entertainment' },
  { name: 'Soundbar / speakers', watts: 30, hours: 4, category: 'Work & Entertainment' },
  { name: 'Washing machine semi-auto', watts: 350, hours: 0.5, category: 'Laundry & Bath' },
  { name: 'Washing machine automatic', watts: 400, hours: 0.5, category: 'Laundry & Bath' },
  { name: 'Washing machine', watts: 400, hours: 0.5, category: 'Laundry & Bath' },
  { name: 'Spin dryer', watts: 150, hours: 0.3, category: 'Laundry & Bath' },
  { name: 'Clothes steamer', watts: 1200, hours: 0.2, category: 'Laundry & Bath' },
  { name: 'Shower heater', watts: 3500, hours: 0.5, category: 'Laundry & Bath' },
  { name: 'Bidet / exhaust combo', watts: 15, hours: 1, category: 'Laundry & Bath' },
]

export const APPLIANCE_CATEGORIES = ['Cooling', 'Personal & Charging', 'Kitchen', 'Work & Entertainment', 'Laundry & Bath', 'Other']
