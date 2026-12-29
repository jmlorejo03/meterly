import { RotateCcw } from 'lucide-react'
import { HOUSEHOLD_PROFILES, createHouseholdProfileUpdate, EMPTY_HOUSEHOLD_UPDATE } from '../data/householdProfiles'
import type { HouseholdProfileId, Set } from '../lib/state'
import { Card } from './ui'

export function HouseholdProfilePicker({ profileId, set }: { profileId: HouseholdProfileId; set: Set }) {
  return <Card className="household-profile-picker">
    <div>
      <h2 className="font-semibold">Start with a household profile</h2>
      <p className="mt-1 text-xs text-mute">A practical starting estimate; adjust appliances and habits to fit your home.</p>
    </div>
    <div className="household-profile-options">
      {HOUSEHOLD_PROFILES.map(profile => <button
        key={profile.id}
        type="button"
        className="household-profile-option"
        aria-pressed={profileId === profile.id}
        onClick={() => set(createHouseholdProfileUpdate(profile.id))}
      >
        <strong>{profile.label}</strong>
        <span>{profile.description}</span>
      </button>)}
    </div>
    <button type="button" className="btn household-profile-reset" onClick={() => set(EMPTY_HOUSEHOLD_UPDATE)}>
      <RotateCcw size={16} className="h-4 w-4 shrink-0" />Reset to zero
    </button>
  </Card>
}
