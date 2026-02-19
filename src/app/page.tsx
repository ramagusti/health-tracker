'use client';

import { sampleHealthData, recentData, todayData, calculateAverages, calculateVerdict } from '@/data/sampleData';
import SetupWizard from '@/components/SetupWizard';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

export default function Home() {
  const last30Avg = calculateAverages(sampleHealthData);
  const last7Avg = calculateAverages(recentData);
  const verdict = calculateVerdict(recentData);
  
  // Format date for charts
  const chartData = recentData.map(d => ({
    ...d,
    dateLabel: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
  }));
  
  const monthChartData = sampleHealthData.map(d => ({
    ...d,
    dateLabel: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }));

  return (
    <div className="min-h-screen bg-zinc-900 text-zinc-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8 flex items-center gap-4">
          <img src="/branding/logo-fiTracker-transparent.png" alt="FiTracker" className="h-12 w-12" />
          <div>
            <h1 className="text-3xl font-bold text-white">Health Tracker</h1>
            <p className="text-zinc-400 mt-1">Samsung Health Dashboard • Last updated: {new Date().toLocaleDateString()}</p>
          </div>
        </header>

        <SetupWizard />

        {/* Verdict Card */}
        <div className={`rounded-2xl p-6 mb-8 ${
          verdict.status === 'Excellent' ? 'bg-emerald-900/50 border border-emerald-700' :
          verdict.status === 'Good' ? 'bg-blue-900/50 border border-blue-700' :
          verdict.status === 'Fair' ? 'bg-yellow-900/50 border border-yellow-700' :
          'bg-red-900/50 border border-red-700'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-zinc-400">Health Verdict</p>
              <h2 className="text-4xl font-bold mt-1">{verdict.status}</h2>
              <p className="text-zinc-300 mt-2">Score: {verdict.score}/100</p>
            </div>
            <div className="text-6xl">
              {verdict.status === 'Excellent' ? '💪' : verdict.status === 'Good' ? '👍' : verdict.status === 'Fair' ? '😐' : '⚠️'}
            </div>
          </div>
          {verdict.insights.length > 0 && (
            <div className="mt-4 pt-4 border-t border-zinc-700">
              <p className="text-sm text-zinc-400 mb-2">Insights:</p>
              <ul className="text-sm space-y-1">
                {verdict.insights.map((insight, i) => (
                  <li key={i} className="text-zinc-300">• {insight}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Today's Stats */}
        <section className="mb-8">
          <h3 className="text-lg font-semibold text-zinc-400 mb-4">Today's Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <StatCard label="Steps" value={todayData.steps.toLocaleString()} target="10,000" 
              progress={Math.min(100, (todayData.steps / 10000) * 100)} 
              color="emerald" />
            <StatCard label="Sleep" value={`${todayData.sleepHours}h`} target="7-9h" 
              progress={Math.min(100, ((todayData.sleepHours || 0) / 8) * 100)} 
              color="purple" />
            <StatCard label="Heart Rate" value={`${todayData.heartRateAvg} bpm`} target="60-80" 
              progress={100 - Math.abs((todayData.heartRateAvg || 70) - 70) * 2} 
              color="red" />
            <StatCard label="Calories" value={todayData.calories?.toLocaleString() || '0'} target="2000" 
              progress={Math.min(100, ((todayData.calories || 0) / 2000) * 100)} 
              color="orange" />
            <StatCard label="Water" value={`${Math.round((todayData.water || 0) / 1000)}L`} target="2.5L" 
              progress={Math.min(100, ((todayData.water || 0) / 2500) * 100)} 
              color="blue" />
            <StatCard label="Stress" value={`${todayData.stressAvg}/10`} target="Low" 
              progress={100 - ((todayData.stressAvg || 5) * 10)} 
              color="pink" />
          </div>
        </section>

        {/* 7-Day Averages */}
        <section className="mb-8">
          <h3 className="text-lg font-semibold text-zinc-400 mb-4">7-Day Averages</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <MiniStat label="Steps" value={last7Avg.avgSteps.toLocaleString()} />
            <MiniStat label="Sleep" value={`${last7Avg.avgSleep}h`} />
            <MiniStat label="Heart Rate" value={`${last7Avg.avgHeartRate} bpm`} />
            <MiniStat label="Calories" value={last7Avg.avgCalories.toLocaleString()} />
            <MiniStat label="Water" value={`${(last7Avg.avgWater / 1000).toFixed(1)}L`} />
            <MiniStat label="Stress" value={`${last7Avg.avgStress}/10`} />
          </div>
        </section>

        {/* Charts */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Steps Chart */}
          <div className="bg-zinc-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Steps (Last 7 Days)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="dateLabel" stroke="#71717a" fontSize={12} />
                  <YAxis stroke="#71717a" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#27272a', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="steps" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sleep Chart */}
          <div className="bg-zinc-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Sleep Hours (Last 7 Days)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <XAxis dataKey="dateLabel" stroke="#71717a" fontSize={12} />
                  <YAxis stroke="#71717a" fontSize={12} domain={[0, 12]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#27272a', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="sleepHours" stroke="#a855f7" fill="#a855f733" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Heart Rate Chart */}
          <div className="bg-zinc-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">Heart Rate (Last 7 Days)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="dateLabel" stroke="#71717a" fontSize={12} />
                  <YAxis stroke="#71717a" fontSize={12} domain={[40, 120]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#27272a', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="heartRateAvg" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
                  <Line type="monotone" dataKey="heartRateMax" stroke="#ef444488" strokeWidth={1} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Monthly Steps Trend */}
          <div className="bg-zinc-800 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4">30-Day Steps Trend</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthChartData}>
                  <XAxis dataKey="dateLabel" stroke="#71717a" fontSize={10} interval={4} />
                  <YAxis stroke="#71717a" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#27272a', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="steps" stroke="#10b981" fill="#10b98122" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-zinc-500 text-sm py-8 border-t border-zinc-800">
          <p>Health Tracker • Data from Samsung Health export</p>
          <p className="mt-1">Built with Next.js, Tailwind CSS, and Recharts</p>
        </footer>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ label, value, target, progress, color }: { 
  label: string; 
  value: string; 
  target: string;
  progress: number;
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    emerald: 'bg-emerald-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
    orange: 'bg-orange-500',
    blue: 'bg-blue-500',
    pink: 'bg-pink-500',
  };
  
  return (
    <div className="bg-zinc-800 rounded-xl p-4">
      <p className="text-zinc-400 text-sm">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
      <p className="text-xs text-zinc-500 mt-1">Target: {target}</p>
      <div className="mt-3 h-1.5 bg-zinc-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${colorClasses[color]}`} style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
      </div>
    </div>
  );
}

// Mini Stat Component
function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-zinc-800/50 rounded-lg p-4 text-center">
      <p className="text-zinc-500 text-xs uppercase tracking-wide">{label}</p>
      <p className="text-xl font-semibold mt-1">{value}</p>
    </div>
  );
}
