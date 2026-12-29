import { isHouseholdProfileId, type HouseholdProfileId } from './state'

export const BILL_SNAPSHOT_STORAGE_KEY = 'meterly-bill-snapshot-v1'

export type BillAmounts = {
  electricity: number
  water: number
  total: number
}

export type BillSnapshot = BillAmounts & {
  profileId: HouseholdProfileId
  savedAt: string
}

export type BillDelta = {
  amount: number
  percent: number | null
}

export type BillDeltas = Record<keyof BillAmounts, BillDelta>

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

export function calculateBillDeltas(current: BillAmounts, previous: BillAmounts): BillDeltas {
  const compare = (now: number, before: number): BillDelta => ({
    amount: now - before,
    percent: before === 0 ? null : ((now - before) / before) * 100,
  })

  return {
    electricity: compare(current.electricity, previous.electricity),
    water: compare(current.water, previous.water),
    total: compare(current.total, previous.total),
  }
}

export function isBillSnapshot(value: unknown): value is BillSnapshot {
  if (!isRecord(value)) return false
  const validAmount = (amount: unknown) => typeof amount === 'number' && Number.isFinite(amount) && amount >= 0
  return validAmount(value.electricity) &&
    validAmount(value.water) &&
    validAmount(value.total) &&
    isHouseholdProfileId(value.profileId) &&
    typeof value.savedAt === 'string' &&
    Number.isFinite(Date.parse(value.savedAt))
}
