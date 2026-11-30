export type ScreenView = 'home' | 'scan' | 'analysis' | 'results';

export interface OutlookItem {
  score: number;
  prediction: string;
}

export interface FaceReading {
  id: string;
  title: string;
  subtitle?: string;
  dateLabel: string;
  auraSignature: string;
  headline: string;
  summary: string;
  portraitUrl: string;
  iconName?: string;
  isDailyForecast?: boolean;
  outlook: {
    career: OutlookItem;
    love: OutlookItem;
    health: OutlookItem;
  };
  traits: {
    eyes: string;
    brow: string;
    jawline: string;
  };
}
