export type ApplianceUsage = {
  quantity: number
  watts: number
  hoursPerDay: number
  daysPerMonth: number
}

function assertFiniteNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite, non-negative number`)
  }
}

export function electricityKwh(appliance: ApplianceUsage): number {
  assertFiniteNonNegative(appliance.quantity, 'Quantity')
  assertFiniteNonNegative(appliance.watts, 'Wattage')
  assertFiniteNonNegative(appliance.hoursPerDay, 'Hours per day')
  assertFiniteNonNegative(appliance.daysPerMonth, 'Days per month')
  if (appliance.hoursPerDay > 24) throw new RangeError('Hours per day cannot exceed 24')
  return appliance.quantity * appliance.watts * appliance.hoursPerDay * appliance.daysPerMonth / 1000
}

export function electricityCost(kwh: number, rate: number): number {
  assertFiniteNonNegative(kwh, 'Usage')
  assertFiniteNonNegative(rate, 'Rate')
  return kwh * rate
}

export function meterKwh(previous: number, current: number): number {
  assertFiniteNonNegative(previous, 'Previous meter reading')
  assertFiniteNonNegative(current, 'Current meter reading')
  return Math.max(0, current - previous)
}
