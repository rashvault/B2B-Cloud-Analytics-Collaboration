import React, { useState } from "react";
import {
  TrendingUp,
  DollarSign,
  PieChart as PieChartIcon,
  Sliders,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  HelpCircle,
  BarChart2,
  CheckCircle2,
  RefreshCw,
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
  ScatterChart,
  Scatter,
  ZAxis,
  Legend,
} from "recharts";
import {
  MarketAnalyticsData,
  AttributionModelType,
  CampaignChannel,
} from "../types/analytics";
import { recalculateAttributionMetrics } from "../utils/statistics";

interface CampaignRoiViewProps {
  data: MarketAnalyticsData;
  onOpenAiCampaignOptimizer: (channels: CampaignChannel[], totalBudget: number) => void;
}

export const CampaignRoiView: React.FC<CampaignRoiViewProps> = ({
  data,
  onOpenAiCampaignOptimizer,
}) => {
  const { campaigns } = data;
  const [attributionModel, setAttributionModel] = useState<AttributionModelType>("data_driven");
  const [budgetSim, setBudgetSim] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    campaigns.channels.forEach((c) => {
      initial[c.id] = c.spend;
    });
    return initial;
  });

  // Recalculate channel metrics dynamically based on selected attribution model
  const activeChannels = recalculateAttributionMetrics(
    campaigns.channels,
    attributionModel,
    campaigns.totalConversions,
    campaigns.totalRevenue
  );

  // Budget simulation recalculations
  const simTotalBudget = Object.values(budgetSim).reduce<number>((a, b) => a + Number(b), 0);
  const simProjectedRevenue = activeChannels.reduce<number>((acc, ch) => {
    const channelSpend = budgetSim[ch.id] ?? ch.spend;
    // Diminishing return factor approximation
    const efficiencyRatio = Math.max(0.7, 1 - (channelSpend - ch.spend) / (ch.spend * 4));
    return acc + channelSpend * ch.roas * efficiencyRatio;
  }, 0);

  const simBlendedRoas = simTotalBudget > 0 ? Number((simProjectedRevenue / simTotalBudget).toFixed(2)) : 0;
  const simProjectedProfit = simProjectedRevenue - simTotalBudget;

  const handleSliderChange = (channelId: string, value: number) => {
    setBudgetSim((prev) => ({
      ...prev,
      [channelId]: value,
    }));
  };

  const handleResetBudget = () => {
    const initial: Record<string, number> = {};
    campaigns.channels.forEach((c) => {
      initial[c.id] = c.spend;
    });
    setBudgetSim(initial);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Attribution Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Multi-Touch Marketing Attribution & Unit Economics</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Campaign ROI & Attribution Studio
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Evaluate CAC, ROAS, and customer lifetime value across multi-touch attribution weighting models.
          </p>
        </div>

        {/* Attribution Model Picker */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl p-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1 font-medium">
            <span>Attribution Model</span>
            <span className="text-[10px] text-indigo-400 font-mono">Dynamic Weights</span>
          </div>
          <div className="flex items-center gap-1">
            {[
              { id: "data_driven", label: "Data-Driven (AI)" },
              { id: "first_touch", label: "First Touch" },
              { id: "last_touch", label: "Last Touch" },
              { id: "linear", label: "Linear" },
              { id: "time_decay", label: "Time Decay" },
            ].map((model) => (
              <button
                key={model.id}
                id={`btn-attr-${model.id}`}
                onClick={() => setAttributionModel(model.id as AttributionModelType)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  attributionModel === model.id
                    ? "bg-indigo-600 text-white shadow-sm font-semibold"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/60"
                }`}
              >
                {model.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Aggregate Unit Economics KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <span className="text-xs text-slate-400 block mb-1">Total Ad Spend</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">${campaigns.totalSpend.toLocaleString()}</span>
            <span className="text-xs text-slate-400">across {campaigns.channels.length} channels</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <span className="text-xs text-slate-400 block mb-1">Attributed Revenue</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-400">${campaigns.totalRevenue.toLocaleString()}</span>
            <span className="text-xs text-emerald-400/80 font-semibold">({campaigns.blendedRoas}x ROAS)</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <span className="text-xs text-slate-400 block mb-1">Blended Customer Acquisition (CAC)</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">${campaigns.blendedCac}</span>
            <span className="text-xs text-slate-400">/ paid customer</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <span className="text-xs text-slate-400 block mb-1">Customer LTV : CAC Ratio</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-indigo-400">{campaigns.ltvCacRatio}x</span>
            <span className="text-xs text-slate-400">(Est. LTV: ${campaigns.avgLtv})</span>
          </div>
        </div>
      </div>

      {/* Channel Performance Scorecard Data Grid */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              <span>Channel Performance & Attribution Scorecard</span>
            </h3>
            <p className="text-xs text-slate-400">
              Metrics calculated via current <strong>{attributionModel.replace("_", " ")}</strong> attribution model
            </p>
          </div>
          <button
            id="btn-open-ai-optimizer"
            onClick={() => onOpenAiCampaignOptimizer(activeChannels, campaigns.totalSpend)}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-md shadow-emerald-500/20 transition-all self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>AI Budget Strategy Optimizer</span>
          </button>
        </div>

        <div className="overflow-x-auto pb-2">
          <table className="w-full text-xs text-left border-collapse min-w-[850px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3 font-semibold">Channel</th>
                <th className="py-3 px-3 font-semibold text-right">Spend</th>
                <th className="py-3 px-3 font-semibold text-right">Clicks</th>
                <th className="py-3 px-3 font-semibold text-right">CTR</th>
                <th className="py-3 px-3 font-semibold text-right">CPC</th>
                <th className="py-3 px-3 font-semibold text-right">Attr. Conv</th>
                <th className="py-3 px-3 font-semibold text-right">CAC</th>
                <th className="py-3 px-3 font-semibold text-right">Attr. Revenue</th>
                <th className="py-3 px-3 font-semibold text-right">ROAS</th>
                <th className="py-3 px-3 font-semibold text-right">Payback</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {activeChannels.map((ch) => {
                const isWinner = ch.roas >= 4.0;
                const isUnderperforming = ch.roas < 1.5;

                return (
                  <tr key={ch.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3 font-sans">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-200">{ch.name}</span>
                        {isWinner && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase font-sans font-bold">
                            High ROI
                          </span>
                        )}
                        {isUnderperforming && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase font-sans font-bold">
                            Underperforming
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 font-sans block">{ch.category}</span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-300 font-sans">
                      ${ch.spend.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400">
                      {ch.clicks.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400">
                      {ch.ctr}%
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400">
                      ${ch.cpc}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-200 font-sans">
                      {ch.conversions.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-white font-sans">
                      ${ch.cac}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400 font-sans">
                      ${ch.revenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-100 font-sans">
                      <span
                        className={`px-2 py-0.5 rounded ${
                          ch.roas >= 3.0
                            ? "bg-emerald-500/20 text-emerald-300"
                            : ch.roas >= 1.5
                            ? "bg-blue-500/20 text-blue-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {ch.roas}x
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-300 font-sans">
                      {ch.paybackMonths} mo
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Two-Column Section: Interactive Budget Allocation Simulator & LTV Cohort Payback */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interactive Budget Rebalancer */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <span>Budget Reallocation Simulator</span>
              </h3>
              <p className="text-xs text-slate-400">
                Simulate projected revenue and blended ROAS by redistributing channel budgets
              </p>
            </div>
            <button
              onClick={handleResetBudget}
              title="Reset budgets to original"
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-4 pt-2">
            {activeChannels.map((ch) => {
              const currentVal = budgetSim[ch.id] ?? ch.spend;
              const delta = currentVal - ch.spend;

              return (
                <div key={ch.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium truncate max-w-[200px]">
                      {ch.name.split("(")[0]}
                    </span>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-white font-bold">${currentVal.toLocaleString()}</span>
                      {delta !== 0 && (
                        <span
                          className={`text-[10px] font-semibold ${
                            delta > 0 ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {delta > 0 ? `+$${delta.toLocaleString()}` : `-$${Math.abs(delta).toLocaleString()}`}
                        </span>
                      )}
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={ch.spend * 2.5}
                    step={500}
                    value={currentVal}
                    onChange={(e) => handleSliderChange(ch.id, Number(e.target.value))}
                    aria-label={`Adjust budget for ${ch.name.split("(")[0]}`}
                    className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
              );
            })}
          </div>

          {/* Simulation Output Card */}
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 mt-4 grid grid-cols-3 gap-3 text-center">
            <div>
              <span className="text-[11px] text-slate-400 block">Simulated Budget</span>
              <span className="text-base font-bold text-white">${simTotalBudget.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">Projected Revenue</span>
              <span className="text-base font-bold text-emerald-400">
                ${Math.round(simProjectedRevenue).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">Projected ROAS</span>
              <span className="text-base font-bold text-indigo-400">{simBlendedRoas}x</span>
            </div>
          </div>
        </div>

        {/* LTV Progression Timeline vs CAC Payback */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span>Customer Lifetime Value (LTV) vs CAC Curve</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Cohort revenue progression over 12 months vs initial acquisition cost
                </p>
              </div>
            </div>

            <div className="h-64 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={campaigns.ltvProgressionMonths}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(val: any, name: any) => [
                      `$${Number(val).toLocaleString()}`,
                      name === "cohortLtv" ? "Cumulative LTV" : name === "cacThreshold" ? "Acquisition CAC" : "Gross Margin LTV",
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                  <Line type="monotone" dataKey="cohortLtv" name="Cumulative LTV" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="grossMarginLtv" name="Gross Margin LTV" stroke="#3b82f6" strokeWidth={2} strokeDasharray="4 4" />
                  <Line type="monotone" dataKey="cacThreshold" name="Initial CAC" stroke="#f43f5e" strokeWidth={2} strokeDasharray="3 3" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <p className="text-xs text-slate-300 leading-relaxed">
              Customers achieve <strong>100% CAC payback within 2.1 months</strong>, yielding a healthy <strong>{campaigns.ltvCacRatio}x LTV:CAC</strong> over 12 months.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
