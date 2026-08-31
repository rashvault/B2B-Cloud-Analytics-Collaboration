import React, { useState } from "react";
import {
  Users,
  TrendingUp,
  Clock,
  UserCheck,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Filter,
  Grid,
  Info,
  CheckCircle2,
  PieChart as PieChartIcon,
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
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";
import { MarketAnalyticsData, FeatureMetric } from "../types/analytics";

interface EngagementViewProps {
  data: MarketAnalyticsData;
  onGenerateHypothesisForFunnel: (stepName: string, baselineRate: number) => void;
}

export const EngagementView: React.FC<EngagementViewProps> = ({
  data,
  onGenerateHypothesisForFunnel,
}) => {
  const { engagement } = data;
  const [selectedFeature, setSelectedFeature] = useState<FeatureMetric | null>(null);
  const [activeFunnelStage, setActiveFunnelStage] = useState<number | null>(null);

  // Helper to assign color intensity for retention heatmap
  const getCohortColor = (rate: number) => {
    if (rate === 0) return "bg-slate-900/60 text-slate-600 border-slate-800/40";
    if (rate >= 70) return "bg-emerald-500/30 text-emerald-300 font-bold border-emerald-500/40";
    if (rate >= 50) return "bg-indigo-500/30 text-indigo-200 font-semibold border-indigo-500/40";
    if (rate >= 35) return "bg-blue-500/25 text-blue-200 border-blue-500/30";
    if (rate >= 20) return "bg-slate-700/60 text-slate-300 border-slate-700";
    return "bg-slate-800/80 text-slate-400 border-slate-800";
  };

  return (
    <div className="space-y-6">
      {/* Top Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Product Engagement & Lifecycle Telemetry</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            User Engagement, Retention & Funnels
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Cohort survival matrices, multi-touch dropoff funnels, and feature adoption quadrant analysis.
          </p>
        </div>

        {/* Quick KPI pills */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2">
            <span className="text-[11px] text-slate-400 block">DAU / MAU Stickiness</span>
            <span className="text-lg font-bold text-blue-400">{engagement.stickinessRatio}%</span>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2">
            <span className="text-[11px] text-slate-400 block">Day 30 Retention</span>
            <span className="text-lg font-bold text-emerald-400">{engagement.retentionDay30}%</span>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2">
            <span className="text-[11px] text-slate-400 block">Avg Session Length</span>
            <span className="text-lg font-bold text-slate-200">{engagement.avgSessionDurationMin}m</span>
          </div>
        </div>
      </div>

      {/* Retention Cohort Heatmap Matrix */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Grid className="w-4 h-4 text-indigo-400" />
              <span>Weekly User Retention Cohort Matrix</span>
            </h3>
            <p className="text-xs text-slate-400">
              Percentage of acquired users active in subsequent weeks (W0 through W7)
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-slate-800 border border-slate-700" /> &lt;20%</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-blue-500/30 border border-blue-500/50" /> 35-50%</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500/40 border border-emerald-500/60" /> &gt;70%</span>
          </div>
        </div>

        {/* Matrix Table */}
        <div className="overflow-x-auto pb-2">
          <table className="w-full text-xs text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3 font-semibold">Cohort</th>
                <th className="py-2.5 px-3 font-semibold text-right">Users</th>
                {["W0 (Start)", "W1", "W2", "W3", "W4", "W5", "W6", "W7"].map((week) => (
                  <th key={week} className="py-2.5 px-2 font-semibold text-center">{week}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {engagement.cohorts.map((cohort, rIdx) => (
                <tr key={cohort.cohortDate} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 font-sans text-slate-200 font-medium">
                    {cohort.cohortDate}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-400 font-sans">
                    {cohort.cohortSize.toLocaleString()}
                  </td>
                  {cohort.retentionRates.map((rate, cIdx) => (
                    <td key={cIdx} className="py-1 px-1.5 text-center">
                      <div
                        className={`py-1.5 px-1 rounded-lg border text-xs transition-all ${getCohortColor(
                          rate
                        )}`}
                        title={`Cohort ${cohort.cohortDate} - Week ${cIdx}: ${
                          rate > 0 ? `${rate}% (${Math.round((cohort.cohortSize * rate) / 100)} users)` : "In progress / Not reached"
                        }`}
                      >
                        {rate > 0 ? `${rate}%` : "-"}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Multi-Stage User Conversion Funnel */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Full Lifecycle Conversion Funnel & Stage Dropoffs</span>
            </h3>
            <p className="text-xs text-slate-400">
              Identify friction points where users churn before activating or monetizing
            </p>
          </div>
          <span className="text-xs text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 font-medium">
            Overall Conversion: {engagement.funnel[engagement.funnel.length - 1]?.conversionRateFromStart}%
          </span>
        </div>

        {/* Funnel Visual Horizontal Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          {engagement.funnel.map((step, idx) => {
            const isHighestDrop =
              idx > 0 &&
              step.dropoffRate ===
                Math.max(...engagement.funnel.slice(1).map((s) => s.dropoffRate));

            return (
              <div
                key={step.stepNumber}
                onClick={() => setActiveFunnelStage(step.stepNumber)}
                className={`bg-slate-800/80 hover:bg-slate-800 border rounded-xl p-4 flex flex-col justify-between transition-all cursor-pointer relative overflow-hidden ${
                  activeFunnelStage === step.stepNumber
                    ? "border-indigo-500 ring-2 ring-indigo-500/30"
                    : isHighestDrop
                    ? "border-rose-500/40 bg-rose-950/10"
                    : "border-slate-700/80"
                }`}
              >
                {isHighestDrop && (
                  <span className="absolute top-2 right-2 text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30 uppercase">
                    Major Leak
                  </span>
                )}

                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Step {step.stepNumber}
                  </span>
                  <h4 className="text-xs font-semibold text-slate-100 line-clamp-2 h-8">
                    {step.name}
                  </h4>
                  <div className="mt-3">
                    <span className="text-lg font-bold text-white block">
                      {step.visitors.toLocaleString()}
                    </span>
                    <span className="text-xs text-indigo-400 font-semibold">
                      {step.conversionRateFromStart}% of total
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-700/60 space-y-1.5 text-[11px]">
                  {idx > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Step Dropoff:</span>
                      <span className="font-bold text-rose-400">-{step.dropoffRate}%</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Avg Time:</span>
                    <span className="text-slate-300 font-medium">{step.avgDurationMinutes} min</span>
                  </div>

                  {idx > 0 && (
                    <button
                      id={`btn-funnel-ai-${step.stepNumber}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onGenerateHypothesisForFunnel(step.name, step.stepConversionRate);
                      }}
                      className="mt-2 w-full flex items-center justify-center gap-1 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white py-1 rounded text-[10px] font-semibold transition-colors"
                    >
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      <span>Test Hypothesis</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature Adoption Matrix & Session Length Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feature Adoption Quadrant Matrix */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-purple-400" />
                <span>Feature Adoption & Value Quadrant</span>
              </h3>
              <p className="text-xs text-slate-400">
                Adoption breadth (% of users) vs usage frequency (times/week)
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {engagement.features.map((feat) => (
              <div
                key={feat.id}
                onClick={() => setSelectedFeature(feat)}
                className={`bg-slate-800/70 hover:bg-slate-800 border rounded-xl p-3.5 flex items-center justify-between transition-all cursor-pointer ${
                  selectedFeature?.id === feat.id
                    ? "border-indigo-500 bg-indigo-950/20"
                    : "border-slate-700/70"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-100">{feat.name}</span>
                    <span
                      className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase ${
                        feat.quadrant === "Champion"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : feat.quadrant === "Habitual"
                          ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                          : feat.quadrant === "Specialized"
                          ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                          : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {feat.quadrant}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span>Adoption: <strong className="text-slate-200">{feat.adoptionRate}%</strong></span>
                    <span>Frequency: <strong className="text-slate-200">{feat.weeklyFrequency}x/wk</strong></span>
                    <span>Satisfaction: <strong className="text-slate-200">{feat.satisfactionScore}/100</strong></span>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-xs font-bold ${
                      feat.growthRatePercent >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {feat.growthRatePercent >= 0 ? `+${feat.growthRatePercent}%` : `${feat.growthRatePercent}%`}
                  </span>
                  <span className="text-[10px] text-slate-500 block">MoM Trend</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Session Depth & Duration Buckets */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span>Session Length & User Depth Distribution</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Segmentation of user base by active session duration
                </p>
              </div>
            </div>

            <div className="h-60 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagement.sessionDepthBuckets} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="durationBucket" stroke="#64748b" fontSize={10} angle={-15} textAnchor="end" />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(val: any) => [`${Number(val).toLocaleString()} users`, "User Count"]}
                  />
                  <Bar dataKey="userCount" name="Users" fill="#06b6d4" radius={[6, 6, 0, 0]}>
                    {engagement.sessionDepthBuckets.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={["#38bdf8", "#3b82f6", "#6366f1", "#8b5cf6"][index % 4]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center gap-3">
            <Info className="w-4 h-4 text-cyan-400 shrink-0" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Power users (&gt;30m session) drive <strong>68% of product monetization</strong> despite comprising {engagement.sessionDepthBuckets[3]?.percentage || 12}% of total traffic.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
