export type TipLanguage = 'en' | 'taglish'
export type TipTab = 'electricity' | 'water' | 'summary'
export type TipCopy = { en: string; taglish: string }

export type UtilityTip = {
  id: string
  utility: 'electricity' | 'water'
  title: TipCopy
  message: TipCopy
  ctaLabel: TipCopy
  targetTab: TipTab
  priority: number
  approximate?: boolean
}

export const UTILITY_TIPS = {
  electricity: {
    whatIfSavings: {
      id: 'electricity-what-if-savings',
      utility: 'electricity',
      title: {
        en: 'Your What-if slider found a possible saving',
        taglish: 'May puwedeng tipirin sa What-if mo',
      },
      message: {
        en: 'Your What-if settings show a possible saving. Take a look, then keep only the changes that feel doable for your household.',
        taglish: 'Mukhang may tipid sa What-if settings mo. Silipin ang estimate, tapos piliin lang ang changes na kayang gawin sa bahay.',
      },
      ctaLabel: { en: 'View full summary', taglish: 'Tingnan ang summary' },
      targetTab: 'summary',
      priority: 4,
    },
    coolingShare: {
      id: 'electricity-high-cooling-share',
      utility: 'electricity',
      title: { en: 'Cooling takes a big share of this estimate', taglish: 'Malaki ang share ng cooling sa estimate mo' },
      message: {
        en: 'Fans and air-conditioning make up a large share of your listed use. If it works for you, try easing up on aircon hours or turning off CR lights when nobody is using them.',
        taglish: 'Malaki ang share ng fans at aircon sa kuryente mo. Kung okay sa inyo, bawasan nang kaunti ang aircon hours o patayin ang ilaw sa CR kapag walang gumagamit.',
      },
      ctaLabel: { en: 'View full summary', taglish: 'Tingnan ang summary' },
      targetTab: 'summary',
      priority: 3,
    },
    highBill: {
      id: 'electricity-high-kwh-bill',
      utility: 'electricity',
      title: { en: 'Check the rate behind this estimate', taglish: 'I-check ang rate sa estimate na ito' },
      message: {
        en: 'Meterly uses your selected rate and does not add a separate electricity tax multiplier. Actual bills may include taxes or adjustments, so your latest bill is the best rate check.',
        taglish: 'Gumagamit ang Meterly ng rate na pinili mo at walang dagdag na hiwalay na tax multiplier. Puwedeng may taxes o adjustments sa actual bill, kaya magandang i-check ang latest bill mo.',
      },
      ctaLabel: { en: 'View full summary', taglish: 'Tingnan ang summary' },
      targetTab: 'summary',
      priority: 2,
    },
    applianceShare: {
      id: 'electricity-appliance-share',
      utility: 'electricity',
      title: { en: 'One appliance makes up a large share', taglish: 'Malaki ang share ng isang appliance' },
      message: {
        en: 'One appliance accounts for a large part of your listed electricity use. Check its hours and wattage to see whether they match your routine.',
        taglish: 'Malaki ang share ng isang appliance sa listed use mo. Silipin ang hours at wattage kung tugma sa nakasanayan ninyo.',
      },
      ctaLabel: { en: 'View full summary', taglish: 'Tingnan ang summary' },
      targetTab: 'summary',
      priority: 2,
    },
    computedEstimate: {
      id: 'electricity-computed-estimate',
      utility: 'electricity',
      title: { en: 'Your electricity estimate is ready', taglish: 'May electricity estimate na tayo' },
      message: {
        en: 'Your monthly estimate is based on the usage and rate entered. Compare it with your latest bill when you have a moment.',
        taglish: 'Estimate ito base sa usage at rate na inilagay mo. Kapag may time, puwede mo itong i-compare sa latest bill ninyo.',
      },
      ctaLabel: { en: 'View full summary', taglish: 'Tingnan ang summary' },
      targetTab: 'summary',
      priority: 1,
    },
    noInput: {
      id: 'electricity-general-tip',
      utility: 'electricity',
      title: { en: 'Start with a few everyday appliances', taglish: 'Simulan sa ilang gamit sa bahay' },
      message: {
        en: 'Start with one appliance or two meter readings—whichever feels easier. You can refine the estimate later.',
        taglish: 'Puwedeng magsimula sa isang appliance o dalawang meter readings—kung alin ang mas madali. Okay lang ayusin ang estimate later.',
      },
      ctaLabel: { en: 'Estimate water too', taglish: 'Mag-estimate rin ng tubig' },
      targetTab: 'water',
      priority: 1,
    },
  },
  water: {
    approximateExtendedRange: {
      id: 'water-approximate-extended-range',
      utility: 'water',
      title: { en: 'This extended-range estimate is approximate', taglish: 'Approximate ang estimate sa extended range' },
      message: {
        en: 'For Maynilad use above 30 m³, this estimate uses the available 21–30 m³ rate because a higher-tier rate is not available here.',
        taglish: 'Kapag lampas 30 m³ ang Maynilad use, itong estimate ay gumagamit ng 21–30 m³ rate dahil wala pang rate data para sa mas mataas na bracket.',
      },
      ctaLabel: { en: 'View full summary', taglish: 'Tingnan ang summary' },
      targetTab: 'summary',
      priority: 4,
      approximate: true,
    },
    nearNextTier: {
      id: 'water-near-next-tier',
      utility: 'water',
      title: { en: 'You are close to the next water bracket', taglish: 'Malapit ka na sa next water bracket' },
      message: {
        en: 'You are within 1 m³ of the next listed bracket. A quick leak check before your next reading may be worthwhile.',
        taglish: 'Nasa loob ka ng 1 m³ sa next listed bracket. Baka magandang mag-check muna ng tagas bago ang susunod na reading.',
      },
      ctaLabel: { en: 'View full summary', taglish: 'Tingnan ang summary' },
      targetTab: 'summary',
      priority: 3,
    },
    highUsage: {
      id: 'water-high-monthly-usage',
      utility: 'water',
      title: { en: 'Take a look at this month’s water use', taglish: 'Silipin ang water use ngayong buwan' },
      message: {
        en: 'Your estimate is at least 20 m³. Comparing readings and checking for a slow leak or running toilet can help explain the total.',
        taglish: 'Nasa 20 m³ pataas ang estimate mo. Makakatulong i-compare ang readings at silipin kung may tagas o tuloy-tuloy na agos sa inidoro.',
      },
      ctaLabel: { en: 'View full summary', taglish: 'Tingnan ang summary' },
      targetTab: 'summary',
      priority: 2,
    },
    computedEstimate: {
      id: 'water-computed-estimate',
      utility: 'water',
      title: { en: 'Your water estimate is ready', taglish: 'May water estimate na tayo' },
      message: {
        en: 'Your monthly estimate is based on the readings or habits entered. Compare it with your next bill when it arrives.',
        taglish: 'Estimate ito base sa readings o habits na nilagay mo. Puwede mo itong i-compare sa susunod na bill pagdating.',
      },
      ctaLabel: { en: 'View full summary', taglish: 'Tingnan ang summary' },
      targetTab: 'summary',
      priority: 1,
    },
    noInput: {
      id: 'water-general-tip',
      utility: 'water',
      title: { en: 'A meter reading is a good starting point', taglish: 'Magandang simula ang meter reading' },
      message: {
        en: 'When it suits you, add two meter readings or try the household-habits estimate. No need to get every number perfect.',
        taglish: 'Kapag okay sa iyo, maglagay ng dalawang meter readings o subukan ang household habits. Hindi kailangang eksakto agad lahat.',
      },
      ctaLabel: { en: 'Estimate electricity too', taglish: 'Mag-estimate rin ng kuryente' },
      targetTab: 'electricity',
      priority: 1,
    },
  },
} satisfies {
  electricity: Record<string, UtilityTip>
  water: Record<string, UtilityTip>
}
