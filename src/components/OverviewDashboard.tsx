import React from "react";
import {
  Users,
  TrendingUp,
  DollarSign,
  FlaskConical,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  ChevronRight,
  Target,
  Zap,
  Layers,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import { MarketAnalyticsData, AnomalyItem } from "../types/analytics";

interface OverviewDashboardProps {
  data: MarketAnalyticsData;
  onNavigateTab: (tab: "overview" | "engagement" | "campaigns" | "experiments" | "ai_hub") => void;
  onTriggerAnomalyDiagnosis: (anomaly: AnomalyItem) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  data,
  onNavigateTab,
  onTriggerAnomalyDiagnosis,
}) => {
  const { engagement, campaigns, experiments, anomalies, industryName } = data;

  const runningExperiments = experiments.filter((e) => e.status === "running");
  const winningExperiments = experiments.filter((e) => e.winnerVariantId);

  return (
    <div className="space-y-6">
      {/* Header Banner with Industry context */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950/70 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">
              <Layers className="w-3.5 h-3.5" />
              <span>Live Market & Product Intelligence</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {industryName}
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              {data.description}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-overview-ai-explore"
              onClick={() => onNavigateTab("ai_hub")}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Ask AI Intelligence</span>
            </button>
          </div>
        </div>
      </div>

      {/* Anomaly Alerts Strip */}
      {anomalies.length > 0 && (
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-4 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Automated Metric Anomalies Detected ({anomalies.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Statistical outliers identified in campaign ROI and cohort retention telemetry
                </p>
              </div>
            </div>
            <span className="text-xs text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20 font-medium">
              Real-time Monitor
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {anomalies.map((ano) => (
              <div
                key={ano.id}
                className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-xl p-3.5 flex flex-col justify-between transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-slate-200 truncate pr-2">
                      {ano.metricName}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        ano.severity === "High"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {ano.severity} Severity
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-lg font-bold text-white">{ano.currentValue}</span>
                    <span className="text-xs font-mono text-rose-400 font-semibold">
                      {ano.deviationPercent} (Exp: {ano.expectedValue})
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {ano.description}
                  </p>
                </div>

                <button
                  id={`btn-diagnose-${ano.id}`}
                  onClick={() => onTriggerAnomalyDiagnosis(ano)}
                  className="mt-3 flex items-center justify-center gap-1.5 w-full bg-slate-700/60 hover:bg-indigo-600 text-slate-200 hover:text-white py-1.5 rounded-lg text-xs font-medium transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>AI Root Cause Diagnosis</span>
                  <ChevronRight className="w-3 h-3 ml-0.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Cards Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* DAU & Stickiness */}
        <div
          onClick={() => onNavigateTab("engagement")}
          className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Daily Active Users (DAU)</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white tracking-tight">
              {engagement.dau.toLocaleString()}
            </span>
            <span className="flex items-center text-xs font-semibold text-emerald-400">
              <ArrowUpRight className="w-3.5 h-3.5" /> +12.4%
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-2 pt-2 border-t border-slate-800">
            <span>DAU/MAU Stickiness</span>
            <span className="font-semibold text-blue-400">{engagement.stickinessRatio}%</span>
          </div>
          <div className="h-10 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={engagement.activeUsersTrend}>
                <Area type="monotone" dataKey="dau" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Campaign Spend & Blended ROAS */}
        <div
          onClick={() => onNavigateTab("campaigns")}
          className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Blended Campaign ROAS</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white tracking-tight">
              {campaigns.blendedRoas}x
            </span>
            <span className="flex items-center text-xs font-semibold text-emerald-400">
              <ArrowUpRight className="w-3.5 h-3.5" /> +0.45x
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-2 pt-2 border-t border-slate-800">
            <span>Total Spend</span>
            <span className="font-semibold text-slate-200">${campaigns.totalSpend.toLocaleString()}</span>
          </div>
          <div className="h-10 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={campaigns.historicalTrend}>
                <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="#10b981" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CAC & LTV Ratio */}
        <div
          onClick={() => onNavigateTab("campaigns")}
          className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Blended CAC & LTV</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white tracking-tight">
              ${campaigns.blendedCac}
            </span>
            <span className="flex items-center text-xs font-semibold text-emerald-400">
              <ArrowDownRight className="w-3.5 h-3.5" /> -8.5%
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-2 pt-2 border-t border-slate-800">
            <span>LTV : CAC Ratio</span>
            <span className="font-semibold text-emerald-400">{campaigns.ltvCacRatio}x</span>
          </div>
          <div className="h-10 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={campaigns.historicalTrend}>
                <Area type="monotone" dataKey="cac" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Experimentation Velocity */}
        <div
          onClick={() => onNavigateTab("experiments")}
          className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Active Experiments</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <FlaskConical className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white tracking-tight">
              {runningExperiments.length} Live
            </span>
            <span className="text-xs font-semibold text-purple-400">
              ({winningExperiments.length} Winning)
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-2 pt-2 border-t border-slate-800">
            <span>Avg Statistical Lift</span>
            <span className="font-semibold text-emerald-400">+24.8%</span>
          </div>
          <div className="h-10 mt-2 flex items-center gap-1.5">
            {experiments.map((exp, idx) => (
              <div
                key={exp.id || idx}
                className={`h-2 flex-1 rounded-full ${
                  exp.winnerVariantId
                    ? "bg-emerald-500"
                    : exp.status === "running"
                    ? "bg-purple-500 animate-pulse"
                    : "bg-slate-700"
                }`}
                title={`${exp.title} (${exp.status})`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Two-Column Deep Insights View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Engagement Trend & Retention Summary */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-white">Active Users & Engagement Trajectory</h3>
                <p className="text-xs text-slate-400">DAU vs WAU vs MAU expansion curve</p>
              </div>
              <button
                onClick={() => onNavigateTab("engagement")}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
              >
                <span>Cohort Matrix</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={engagement.activeUsersTrend}>
                  <defs>
                    <linearGradient id="gradDau" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="date" stroke="#64748b" textAnchor="middle" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Area type="monotone" dataKey="dau" name="Daily Active (DAU)" stroke="#3b82f6" strokeWidth={2} fill="url(#gradDau)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-800 text-center">
            <div className="bg-slate-800/50 p-2.5 rounded-xl">
              <span className="text-xs text-slate-400 block">Avg Session Duration</span>
              <span className="text-sm font-bold text-white">{engagement.avgSessionDurationMin} mins</span>
            </div>
            <div className="bg-slate-800/50 p-2.5 rounded-xl">
              <span className="text-xs text-slate-400 block">Day 30 Retention</span>
              <span className="text-sm font-bold text-emerald-400">{engagement.retentionDay30}%</span>
            </div>
            <div className="bg-slate-800/50 p-2.5 rounded-xl">
              <span className="text-xs text-slate-400 block">Monthly Churn Rate</span>
              <span className="text-sm font-bold text-slate-200">{engagement.churnRatePercent}%</span>
            </div>
          </div>
        </div>

        {/* Marketing Channels ROAS & Spend Attribution */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-white">Channel ROI & Spend Distribution</h3>
                <p className="text-xs text-slate-400">Revenue generated vs media spend by acquisition source</p>
              </div>
              <button
                onClick={() => onNavigateTab("campaigns")}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1"
              >
                <span>Attribution Engine</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campaigns.channels} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} horizontal={false} />
                  <XAxis type="number" stroke="#64748b" fontSize={11} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={10} width={130} tickFormatter={(name) => name.split(" ")[0]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(value: any, name: any) => [`$${Number(value).toLocaleString()}`, name === "revenue" ? "Revenue" : "Spend"]}
                  />
                  <Bar dataKey="spend" name="Spend" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-4 border-t border-slate-800">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-indigo-500 inline-block" /> Spend
              <span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block ml-2" /> Attributed Revenue
            </span>
            <span className="font-semibold text-slate-200">
              Net Profit: ${(campaigns.totalRevenue - campaigns.totalSpend).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Section: Primary Conversion Funnel & Live Experiments Highlight */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Funnel Dropoff Spotlight */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Full Journey Conversion Funnel</h3>
              <p className="text-xs text-slate-400">Step-by-step visitor progression & drop-off velocity</p>
            </div>
            <button
              onClick={() => onNavigateTab("engagement")}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              Deep Funnel View
            </button>
          </div>

          <div className="space-y-3">
            {engagement.funnel.map((step, idx) => (
              <div key={step.stepNumber} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">
                    {step.stepNumber}. {step.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-mono">
                      {step.visitors.toLocaleString()} users
                    </span>
                    <span className="font-semibold text-white bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                      {step.conversionRateFromStart}% overall
                    </span>
                  </div>
                </div>

                {/* Progress bar with dropoff marker */}
                <div className="w-full bg-slate-800 rounded-full h-3 relative overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(3, step.conversionRateFromStart)}%` }}
                  />
                </div>

                {idx > 0 && (
                  <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                    <span>Step Conversion: <strong className="text-slate-300">{step.stepConversionRate}%</strong></span>
                    <span className="text-rose-400">Drop-off: -{step.dropoffRate}%</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Experimentation Highlights */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-white">Experimentation Hub</h3>
                <p className="text-xs text-slate-400">A/B tests in active rollout</p>
              </div>
              <button
                onClick={() => onNavigateTab("experiments")}
                className="text-xs text-purple-400 hover:text-purple-300 font-medium"
              >
                All Tests ({experiments.length})
              </button>
            </div>

            <div className="space-y-3">
              {experiments.slice(0, 2).map((exp) => (
                <div
                  key={exp.id}
                  onClick={() => onNavigateTab("experiments")}
                  className="bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 rounded-xl p-3.5 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider">
                      {exp.category}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        exp.winnerVariantId
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      }`}
                    >
                      {exp.winnerVariantId ? "Stat Win" : "Running"}
                    </span>
                  </div>

                  <h4 className="text-xs font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1">
                    {exp.title}
                  </h4>

                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                    <span>Sample: {exp.sampleSizeTotal.toLocaleString()}</span>
                    {exp.winnerVariantId && (
                      <span className="text-emerald-400 font-bold">
                        +{exp.variants.find((v) => !v.isControl)?.relativeLift}% Lift
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800">
            <button
              onClick={() => onNavigateTab("experiments")}
              className="w-full flex items-center justify-center gap-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 py-2 rounded-xl text-xs font-semibold transition-all"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Launch New Experiment or Calculator</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
