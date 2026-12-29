import { UTILITY_TIPS, type UtilityTip } from '../data/utilityTips'
import { electricity, kwh, peso, type State, water } from './state'
import { TARIFFS } from './tariffs'

export type TipsInput = { state: State }
export type RelevantTips = {
  electricTip: UtilityTip
  waterTip: UtilityTip
  hasElectricInput: boolean
  hasWaterInput: boolean
}

const COOLING_SHARE_THRESHOLD = 0.4
const HIGH_WATER_USAGE_M3 = 20
const NEAR_TIER_DISTANCE_M3 = 1

function withMessage(tip: UtilityTip, en: string, taglish: string): UtilityTip {
  return { ...tip, message: { en, taglish } }
}

function nextWaterTier(state: State, usage: number): number | undefined {
  if (state.provider === 'custom') return undefined

  const tiers = TARIFFS[state.provider].periods[state.period].tiers
  const boundaries = [10, ...tiers.map(tier => tier.upTo)]
  return boundaries
    .filter(boundary => Number.isFinite(boundary) && boundary > usage)
    .sort((a, b) => a - b)[0]
}

export function selectRelevantTips({ state }: TipsInput): RelevantTips {
  const electric = electricity(state)
  const waterEstimate = water(state)
  const hasElectricInput = state.eMode === 'list'
    ? state.items.length > 0
    : state.prevK > 0 || state.currK > 0
  const hasWaterInput = state.wMode === 'habit' || state.prevW > 0 || state.currW > 0
  const coolingUsage = state.eMode === 'list'
    ? state.items.filter(item => item.category === 'Cooling').reduce((total, item) => total + kwh(item), 0)
    : 0
  const coolingShare = electric.usage > 0 ? coolingUsage / electric.usage : 0
  const largestAppliance = state.eMode === 'list'
    ? state.items.map(item => ({ name: item.name, usage: kwh(item) })).sort((a, b) => b.usage - a.usage)[0]
    : undefined
  const largestApplianceShare = electric.usage > 0 && largestAppliance
    ? largestAppliance.usage / electric.usage
    : 0

  const electricTip = !hasElectricInput
    ? UTILITY_TIPS.electricity.noInput
    : electric.tips.length > 0
    ? withMessage(
      UTILITY_TIPS.electricity.whatIfSavings,
      `Your What-if settings show about ${peso(electric.save)} per month in possible savings. Take a look and keep only the changes that feel doable for your household.`,
      `May around ${peso(electric.save)} kada buwan na posibleng tipid sa What-if settings mo. Silipin ang estimate at piliin lang ang changes na kaya ninyong gawin.`,
    )
    : coolingShare >= COOLING_SHARE_THRESHOLD
      ? withMessage(
        UTILITY_TIPS.electricity.coolingShare,
        `Cooling makes up about ${Math.round(coolingShare * 100)}% of your listed use (${coolingUsage.toFixed(1)} kWh/month). Try 25°C with a fan for circulation; a sleep timer can help overnight if it fits your routine.`,
        `Mga ${Math.round(coolingShare * 100)}% ng listed use mo ay cooling (${coolingUsage.toFixed(1)} kWh/month). Subukan ang 25°C na may fan para umikot ang hangin; puwedeng gumamit ng sleep timer sa gabi kung swak sa routine ninyo.`,
      )
      : largestAppliance && largestApplianceShare >= COOLING_SHARE_THRESHOLD
        ? withMessage(
          UTILITY_TIPS.electricity.applianceShare,
          `${largestAppliance.name} makes up about ${Math.round(largestApplianceShare * 100)}% of listed electricity use (${largestAppliance.usage.toFixed(1)} kWh/month). Check whether its hours and wattage match your routine${largestAppliance.name.toLowerCase().includes('refrigerator') ? ', and check the door seals and coils' : '; batching heavy ironing or laundry may also fit your schedule'}.`,
          `Mga ${Math.round(largestApplianceShare * 100)}% ng listed electricity use mo ay galing sa ${largestAppliance.name} (${largestAppliance.usage.toFixed(1)} kWh/month). Silipin kung tugma sa routine ninyo ang hours at wattage nito${largestAppliance.name.toLowerCase().includes('refrigerator') ? ', pati ang door seals at coils' : '; puwedeng pagsabay-sabayin ang plantsa o laundry kapag convenient'}.`,
        )
      : electric.bill >= 3000 || electric.usage >= 200
        ? withMessage(
          UTILITY_TIPS.electricity.highBill,
          `This estimate is ${peso(electric.bill)} for ${electric.usage.toFixed(1)} kWh. Meterly uses your selected rate and does not add a separate electricity tax multiplier; actual bills may include taxes or adjustments. The ₱15.5903/kWh figure is a reference, so compare with your latest bill’s effective rate.`,
          `Nasa ${peso(electric.bill)} ang estimate para sa ${electric.usage.toFixed(1)} kWh. Rate na pinili mo ang gamit ng Meterly at walang hiwalay na electricity tax multiplier; puwedeng may taxes o adjustments ang actual bill. Reference lang ang ₱15.5903/kWh, kaya i-check ang effective rate sa latest bill mo.`,
        )
        : withMessage(
          UTILITY_TIPS.electricity.computedEstimate,
          `Your estimate is ${electric.usage.toFixed(1)} kWh and ${peso(electric.bill)} this month, using your selected ₱${state.rate.toFixed(4)}/kWh rate. ₱15.5903/kWh is a reference; your latest bill may use a different effective rate.`,
          `${electric.usage.toFixed(1)} kWh at ${peso(electric.bill)} ang estimate ngayong buwan, gamit ang ₱${state.rate.toFixed(4)}/kWh na pinili mo. Reference lang ang ₱15.5903/kWh; puwedeng iba ang effective rate sa latest bill ninyo.`,
        )

  const nextTier = nextWaterTier(state, waterEstimate.usage)

  const waterTip = !hasWaterInput
    ? UTILITY_TIPS.water.noInput
    : waterEstimate.parts.approximate
    ? withMessage(
      UTILITY_TIPS.water.approximateExtendedRange,
      `Your Maynilad estimate is ${waterEstimate.usage.toFixed(1)} m³. Above 30 m³, it uses the available 21–30 m³ rate because a higher-tier rate is not available here, so treat this as approximate.`,
      `${waterEstimate.usage.toFixed(1)} m³ ang Maynilad estimate mo. Kapag lampas 30 m³, 21–30 m³ rate ang gamit dahil wala pang rate data sa mas mataas na bracket—approximate muna ito.`,
    )
    : nextTier !== undefined &&
      nextTier > waterEstimate.usage &&
      nextTier - waterEstimate.usage <= NEAR_TIER_DISTANCE_M3
      ? withMessage(
        UTILITY_TIPS.water.nearNextTier,
        `At ${waterEstimate.usage.toFixed(1)} m³, you are about ${(nextTier - waterEstimate.usage).toFixed(1)} m³ from the next listed bracket. Check the toilet flap and faucets for silent leaks before your next reading.`,
        `${waterEstimate.usage.toFixed(1)} m³ ang estimate mo—mga ${(nextTier - waterEstimate.usage).toFixed(1)} m³ na lang bago ang next listed bracket. Silipin kung may silent leak sa toilet flap o gripo bago ang susunod na reading.`,
      )
      : waterEstimate.usage >= HIGH_WATER_USAGE_M3
        ? withMessage(
          UTILITY_TIPS.water.highUsage,
          `Your estimate is ${waterEstimate.usage.toFixed(1)} m³ this month. Compare readings, check for a slow toilet or faucet leak, and run full laundry loads when practical.`,
          `${waterEstimate.usage.toFixed(1)} m³ ang estimate mo ngayong buwan. I-compare ang readings, tingnan kung may mabagal na tagas sa inidoro o gripo, at mag-full laundry load kapag kaya.`,
        )
        : withMessage(
          UTILITY_TIPS.water.computedEstimate,
          `Your monthly estimate is ${waterEstimate.usage.toFixed(1)} m³ and ${peso(waterEstimate.bill)}. It is based on the readings or habits entered; turning off the tap while brushing and checking the meter weekly are simple ways to keep an eye on use.`,
          `${waterEstimate.usage.toFixed(1)} m³ at ${peso(waterEstimate.bill)} ang monthly estimate. Base ito sa readings o habits na nilagay mo; puwedeng patayin ang gripo habang nagsisipilyo at silipin ang meter kada linggo.`,
        )

  return { electricTip, waterTip, hasElectricInput, hasWaterInput }
}
