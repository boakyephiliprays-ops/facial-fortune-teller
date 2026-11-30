import type { FaceReading } from '../types/reading';

export const HOME_CELESTIAL_HERO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrD9u4LaP24wJF_SMwwYATD6OEgAgJkR9JDZl8h6GuHfFFvSScH-whZOH7zHfLwLYyO1L2f96X-iJ5MVypchXDbUfQgquMa1ri-cflVkccB41lahkZqfHJ8vanujK96y_Pw6bTnMBbJROhH0GesUaHYMa6RH-6gpK0xMldbROrpM69vzKEuHImrRswPJCx1PiAaRlJHaxKndgs6YKG-8HNpjSsRQ4bHKfymcBIW5PBDHbkgbRdrHiBA383YMMw';

export const SAMPLE_PORTRAIT_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDUM8uUTJUsk-zOB0w_U5COtdIJj3rNW2JXTkytvxmEY4Qms4N7Dz_y04VEH2Ac7tCuCQoVbmFcdaRniGHL6L1vf2BTzcxo2x_Ey0C8_c0cfPvsfcB5XRyKbOKztAH9cM-Ycy3lTaxCt1fZqBQrZzON1adc68TVLr6w8En6wUnmbC8h6iG1x2wtu_KZBHP1F9h4I1YJiuK-HMiMUoxz85e9xD0bskKrk7Nz4Pnzq5_urPR2u1XJt-TB74hoeA';

export const DEFAULT_READINGS: FaceReading[] = [
  {
    id: 'daily-aura-nov-29',
    title: 'Today’s Aura Forecast',
    subtitle: 'Quiet clarity & steady focus',
    dateLabel: 'NOV 29',
    auraSignature: 'Solar Clarity',
    headline: 'Quiet Clarity & Rising Momentum',
    summary:
      'Your features reflect grounded composure paired with renewed curiosity. The next six weeks favor decisive creative steps and open conversations.',
    portraitUrl: SAMPLE_PORTRAIT_URL,
    iconName: 'wb_twilight',
    isDailyForecast: true,
    outlook: {
      career: {
        score: 92,
        prediction:
          'An unexpected collaboration arrives mid-month. Trust your preparation when negotiating scope or compensation.',
      },
      love: {
        score: 86,
        prediction:
          'Warmth around your eye line invites honest connection. A candid conversation deepens trust with someone close.',
      },
      health: {
        score: 89,
        prediction:
          'Energy peaks in the morning hours. Protect quiet evening routines to keep mental clarity sharp.',
      },
    },
    traits: {
      eyes: 'Evenly spaced, bright gaze points to observant judgment and strong intuition in new environments.',
      brow: 'Gentle arch signals creative adaptability and patience when plans shift unexpectedly.',
      jawline: 'Defined, balanced contour reflects steady follow-through on long-term commitments.',
    },
  },
  {
    id: 'full-feature-nov-24',
    title: 'Full Feature Reading',
    subtitle: 'Nov 24 • 92% Career Alignment',
    dateLabel: 'NOV 24',
    auraSignature: 'Lunar Poise',
    headline: 'Measured Depth & Steady Resolve',
    summary:
      'A serene balance across the upper third reveals quiet strategic foresight. Lean into patient craftsmanship over hurried decisions.',
    portraitUrl: SAMPLE_PORTRAIT_URL,
    iconName: 'history',
    isDailyForecast: false,
    outlook: {
      career: {
        score: 92,
        prediction:
          'Steady leadership draws key allies into your orbit. Documentation and clear boundaries unlock a long-awaited milestone.',
      },
      love: {
        score: 84,
        prediction:
          'Unspoken warmth softens recent tension. Shared rituals bring renewed ease to close partnerships.',
      },
      health: {
        score: 88,
        prediction:
          'Breath and posture carry restorative momentum. Afternoon walks restore creative clarity.',
      },
    },
    traits: {
      eyes: 'Calm, attentive focus suggests an ability to read subtle shifts in group dynamics.',
      brow: 'Poised symmetry reflects thoughtful deliberation before committing energy.',
      jawline: 'Grounded lower-face alignment highlights resilience under shifting timelines.',
    },
  },
];
