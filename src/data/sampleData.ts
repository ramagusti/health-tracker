import { DailySummary, HeartRateData, StepsData, SleepData, StressData, WeightData, WaterData } from '@/types/health';

// Generate last 30 days of sample health data
function generateSampleData(): DailySummary[] {
  const data: DailySummary[] = [];
  const now = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const steps = Math.floor(3000 + Math.random() * 12000);
    const sleepHours = 5 + Math.random() * 4;
    
    data.push({
      date: dateStr,
      steps,
      heartRateAvg: Math.floor(60 + Math.random() * 30),
      heartRateMax: Math.floor(100 + Math.random() * 60),
      heartRateMin: Math.floor(50 + Math.random() * 15),
      sleepHours: parseFloat(sleepHours.toFixed(1)),
      sleepQuality: Math.floor(60 + Math.random() * 40),
      stressAvg: Math.floor(2 + Math.random() * 6),
      spo2Avg: 95 + Math.random() * 4,
      calories: Math.floor(1500 + Math.random() * 1500),
      exercise: steps > 8000 ? [{
        date: dateStr,
        type: 'Walking',
        duration: Math.floor(20 + Math.random() * 40),
        calories: Math.floor(100 + Math.random() * 200),
        distance: Math.floor(steps * 0.7),
        heartRateAvg: Math.floor(100 + Math.random() * 30),
        heartRateMax: Math.floor(130 + Math.random() * 30),
      }] : [],
      water: Math.floor(1000 + Math.random() * 2000),
      weight: 70 + Math.random() * 5 - (i * 0.02),
      floors: Math.floor(Math.random() * 15),
    });
  }
  
  return data;
}

export const sampleHealthData = generateSampleData();

// Recent data for quick stats (last 7 days)
export const recentData = sampleHealthData.slice(-7);

// Today's data
export const todayData = sampleHealthData[sampleHealthData.length - 1];

// Calculate trends
export function calculateTrend(current: number, previous: number): 'up' | 'down' | 'stable' {
  const diff = current - previous;
  const percentChange = Math.abs(diff / previous) * 100;
  if (percentChange < 5) return 'stable';
  return diff > 0 ? 'up' : 'down';
}

// Calculate averages for a period
export function calculateAverages(data: DailySummary[]) {
  return {
    avgSteps: Math.round(data.reduce((sum, d) => sum + d.steps, 0) / data.length),
    avgSleep: parseFloat((data.reduce((sum, d) => sum + (d.sleepHours || 0), 0) / data.length).toFixed(1)),
    avgHeartRate: Math.round(data.reduce((sum, d) => sum + (d.heartRateAvg || 0), 0) / data.length),
    avgStress: Math.round(data.reduce((sum, d) => sum + (d.stressAvg || 0), 0) / data.length),
    avgCalories: Math.round(data.reduce((sum, d) => sum + (d.calories || 0), 0) / data.length),
    avgWater: Math.round(data.reduce((sum, d) => sum + (d.water || 0), 0) / data.length),
  };
}

// Verdict calculation
export function calculateVerdict(data: DailySummary[]): { score: number; status: string; insights: string[] } {
  const avg = calculateAverages(data);
  let score = 50;
  const insights: string[] = [];
  
  // Steps scoring (max 20 points)
  if (avg.avgSteps >= 10000) {
    score += 20;
    insights.push('Great step count! Keep moving.');
  } else if (avg.avgSteps >= 7000) {
    score += 15;
    insights.push('Good steps, try to reach 10k more often.');
  } else if (avg.avgSteps >= 5000) {
    score += 10;
    insights.push('Steps are below target. Try a short walk daily.');
  } else {
    score += 5;
    insights.push('Low activity. Consider increasing daily movement.');
  }
  
  // Sleep scoring (max 15 points)
  if (avg.avgSleep >= 7 && avg.avgSleep <= 9) {
    score += 15;
    insights.push('Excellent sleep duration!');
  } else if (avg.avgSleep >= 6) {
    score += 10;
    insights.push('Sleep could be better. Aim for 7-9 hours.');
  } else {
    score += 5;
    insights.push('Sleep deprivation detected. Prioritize rest.');
  }
  
  // Heart rate scoring (max 10 points)
  if (avg.avgHeartRate >= 60 && avg.avgHeartRate <= 80) {
    score += 10;
  } else if (avg.avgHeartRate >= 50 && avg.avgHeartRate <= 100) {
    score += 7;
  } else {
    score += 4;
    insights.push('Unusual resting heart rate. Consider checking with a doctor.');
  }
  
  // Stress scoring (max 5 points)
  if (avg.avgStress <= 3) {
    score += 5;
  } else if (avg.avgStress <= 5) {
    score += 3;
  } else {
    score += 1;
    insights.push('High stress levels. Try meditation or relaxation.');
  }
  
  const status = score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : score >= 55 ? 'Fair' : score >= 40 ? 'Poor' : 'Critical';
  
  return { score, status, insights };
}
