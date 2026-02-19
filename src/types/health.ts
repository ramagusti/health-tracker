// Samsung Health Data Types

export interface HealthData {
  meta: HealthMeta;
  sleep: SleepData[];
  steps: StepsData[];
  heartRate: HeartRateData[];
  stress: StressData[];
  oxygenSaturation: OxygenSaturationData[];
  exercise: ExerciseData[];
  floors: FloorsData[];
  calories: CaloriesData[];
  water: WaterData[];
  weight: WeightData[];
}

export interface HealthMeta {
  exportDate: string;
  source: string;
  version: string;
}

export interface SleepData {
  date: string;
  startTime: string;
  endTime: string;
  duration: number; // minutes
  deepSleep?: number;
  lightSleep?: number;
  remSleep?: number;
  awakeTime?: number;
  efficiency?: number;
}

export interface StepsData {
  date: string;
  count: number;
  distance?: number; // meters
  calories?: number;
}

export interface HeartRateData {
  date: string;
  time: string;
  value: number; // bpm
  source?: string;
}

export interface StressData {
  date: string;
  time: string;
  level: number; // 1-10 scale typically
  source?: string;
}

export interface OxygenSaturationData {
  date: string;
  time: string;
  value: number; // percentage
}

export interface ExerciseData {
  date: string;
  type: string;
  duration: number; // minutes
  calories?: number;
  distance?: number;
  heartRateAvg?: number;
  heartRateMax?: number;
}

export interface FloorsData {
  date: string;
  count: number;
}

export interface CaloriesData {
  date: string;
  active: number;
  resting?: number;
  total?: number;
}

export interface WaterData {
  date: string;
  amount: number; // ml
}

export interface WeightData {
  date: string;
  value: number; // kg
  bodyFat?: number;
  muscle?: number;
}

export interface DailySummary {
  date: string;
  steps: number;
  heartRateAvg: number | null;
  heartRateMax: number | null;
  heartRateMin: number | null;
  sleepHours: number | null;
  sleepQuality: number | null;
  stressAvg: number | null;
  spo2Avg: number | null;
  calories: number | null;
  exercise: ExerciseData[];
  water: number | null;
  weight: number | null;
  floors: number | null;
}

export interface Verdict {
  category: string;
  score: number; // 0-100
  status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  insights: string[];
  recommendations: string[];
}

export interface PeriodVerdict {
  period: string;
  startDate: string;
  endDate: string;
  verdicts: Verdict[];
  overallScore: number;
  overallStatus: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  summary: string;
}
