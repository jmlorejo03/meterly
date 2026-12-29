import type { Appliance, HouseholdProfileId, State } from '../lib/state'

type ProfileAppliance = Omit<Appliance, 'id'>
type WaterHabits = Pick<State, 'showers' | 'minutes' | 'laundry' | 'dishes' | 'flushes' | 'bathMethod' | 'flushLitres'>
type HouseholdProfile = {
  id: Exclude<HouseholdProfileId, 'none' | 'custom'>
  label: string
  description: string
  appliances: ProfileAppliance[]
  water: WaterHabits
}

export const HOUSEHOLD_PROFILE_LABELS: Record<HouseholdProfileId, string> = {
  none: 'No preset',
  custom: 'Custom estimate',
  'solo-renter': 'Solo renter',
  'couple-wfh': 'Couple / WFH',
  'family-of-four': 'Family of 4',
}

export const HOUSEHOLD_PROFILES: HouseholdProfile[] = [
  {
    id: 'solo-renter',
    label: 'Solo renter',
    description: '1 person · fan, fridge, laptop',
    appliances: [
      { name: 'Refrigerator inverter', category: 'Kitchen', qty: 1, watts: 60, hours: 24, days: 30, target: 24 },
      { name: 'Electric fan', category: 'Cooling', qty: 1, watts: 60, hours: 8, days: 30, target: 6 },
      { name: 'Wi-Fi router', category: 'Work & Entertainment', qty: 1, watts: 10, hours: 24, days: 30, target: 24 },
      { name: 'Laptop', category: 'Work & Entertainment', qty: 1, watts: 60, hours: 5, days: 30, target: 4 },
      { name: 'LED bulb 9W', category: 'Work & Entertainment', qty: 3, watts: 9, hours: 5, days: 30, target: 4 },
      { name: 'Rice cooker', category: 'Kitchen', qty: 1, watts: 500, hours: 0.7, days: 30, target: 0.5 },
    ],
    water: { showers: 1, minutes: 6, laundry: 2, dishes: 1, flushes: 5, bathMethod: 'shower', flushLitres: 6 },
  },
  {
    id: 'couple-wfh',
    label: 'Couple / WFH',
    description: '2 people · aircon, two workstations',
    appliances: [
      { name: 'Inverter aircon 1.0HP', category: 'Cooling', qty: 1, watts: 600, hours: 5, days: 30, target: 4 },
      { name: 'Refrigerator inverter', category: 'Kitchen', qty: 1, watts: 60, hours: 24, days: 30, target: 24 },
      { name: 'Electric fan', category: 'Cooling', qty: 2, watts: 60, hours: 6, days: 30, target: 5 },
      { name: 'Wi-Fi router', category: 'Work & Entertainment', qty: 1, watts: 10, hours: 24, days: 30, target: 24 },
      { name: 'Laptop', category: 'Work & Entertainment', qty: 2, watts: 60, hours: 6, days: 30, target: 5 },
      { name: 'LED bulb 9W', category: 'Work & Entertainment', qty: 4, watts: 9, hours: 5, days: 30, target: 4 },
      { name: 'Rice cooker', category: 'Kitchen', qty: 1, watts: 500, hours: 1, days: 30, target: 0.75 },
    ],
    water: { showers: 2, minutes: 7, laundry: 3, dishes: 2, flushes: 10, bathMethod: 'shower', flushLitres: 6 },
  },
  {
    id: 'family-of-four',
    label: 'Family of 4',
    description: '4 people · aircon, fans, laundry',
    appliances: [
      { name: 'Inverter aircon 1.5HP', category: 'Cooling', qty: 1, watts: 900, hours: 5, days: 30, target: 4 },
      { name: 'Refrigerator inverter', category: 'Kitchen', qty: 1, watts: 60, hours: 24, days: 30, target: 24 },
      { name: 'Electric fan', category: 'Cooling', qty: 3, watts: 60, hours: 8, days: 30, target: 6 },
      { name: 'LED bulb 9W', category: 'Work & Entertainment', qty: 6, watts: 9, hours: 5, days: 30, target: 4 },
      { name: 'Wi-Fi router', category: 'Work & Entertainment', qty: 1, watts: 10, hours: 24, days: 30, target: 24 },
      { name: 'Rice cooker', category: 'Kitchen', qty: 1, watts: 500, hours: 1.5, days: 30, target: 1 },
      { name: 'Washing machine automatic', category: 'Laundry & Bath', qty: 1, watts: 400, hours: 1, days: 8, target: 0.75 },
    ],
    water: { showers: 4, minutes: 7, laundry: 5, dishes: 4, flushes: 22, bathMethod: 'shower', flushLitres: 6 },
  },
]

export function createHouseholdProfileUpdate(profileId: Exclude<HouseholdProfileId, 'none' | 'custom'>): Partial<State> {
  const profile = HOUSEHOLD_PROFILES.find(candidate => candidate.id === profileId)
  if (!profile) throw new RangeError(`Unknown household profile: ${profileId}`)
  return {
    profileId,
    eMode: 'list',
    items: profile.appliances.map((appliance, index) => ({ ...appliance, id: `${profileId}-${index + 1}` })),
    prevK: 0,
    currK: 0,
    wMode: 'habit',
    prevW: 0,
    currW: 0,
    ...profile.water,
  }
}

export const EMPTY_HOUSEHOLD_UPDATE: Partial<State> = {
  profileId: 'none',
  eMode: 'list',
  items: [],
  prevK: 0,
  currK: 0,
  wMode: 'meter',
  prevW: 0,
  currW: 0,
  showers: 0,
  minutes: 0,
  bathMethod: 'shower',
  flushLitres: 6,
  laundry: 0,
  dishes: 0,
  flushes: 0,
}
