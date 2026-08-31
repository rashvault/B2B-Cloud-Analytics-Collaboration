import React, { useState } from "react";
import {
  FlaskConical,
  Calculator,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Clock,
  Target,
  Sliders,
  Play,
  CheckCircle,
  Percent,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from "recharts";
import {
  MarketAnalyticsData,
  Experiment,
  ExperimentVariant,
  FeatureFlagRollout,
} from "../types/analytics";
import {
  calculateZTest,
  calculateRequiredSampleSize,
} from "../utils/statistics";

interface ExperimentationViewProps {
  data: MarketAnalyticsData;
  onOpenHypothesisGenerator: () => void;
}

export const ExperimentationView: React.FC<ExperimentationViewProps> = ({
  data,
  onOpenHypothesisGenerator,
}) => {
  const { experiments, featureFlags } = data;
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment>(experiments[0] || null);

  // Calculator State
  const [baselineRate, setBaselineRate] = useState<number>(5.0);
  const [mde, setMde] = useState<number>(10.0); // 10% relative lift
  const [confidenceLevel, setConfidenceLevel] = useState<number>(95);
  const [power, setPower] = useState<number>(80);
  const [dailyTraffic, setDailyTraffic] = useState<number>(3500);

  // Custom A/B Z-Test Validator State
  const [calcControlSample, setCalcControlSample] = useState<number>(5000);
  const [calcControlConv, setCalcControlConv] = useState<number>(250);
  const [calcTreatmentSample, setCalcTreatmentSample] = useState<number>(5000);
  const [calcTreatmentConv, setCalcTreatmentConv] = useState<number>(310);

  // Feature flag interactive toggles / rollout states
  const [flags, setFlags] = useState<FeatureFlagRollout[]>(featureFlags);

  // Calculate sample size
  const sampleSizeResults = calculateRequiredSampleSize(
    baselineRate,
    mde,
    confidenceLevel,
    power,
    dailyTraffic,
    2
  );

  // Custom Z-Test result
  const customZTestResult = calculateZTest(
    calcControlConv,
    calcControlSample,
    calcTreatmentConv,
    calcTreatmentSample,
    confidenceLevel / 100
  );

  const handleToggleFlag = (id: string) => {
    setFlags((prev) =>
      prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f))
    );
  };

  const handleRolloutChange = (id: string, pct: number) => {
    setFlags((prev) =>
      prev.map((f) => (f.id === id ? { ...f, rolloutPercentage: pct } : f))
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 uppercase tracking-wider mb-1">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Bayesian & Frequentist Experimentation Engine</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            A/B/n Experimentation & Feature Flagging
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Statistical power calculators, confidence interval bands, and gradual canary rollout controls.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="btn-open-hypothesis-gen"
            onClick={onOpenHypothesisGenerator}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-purple-500/25 transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>AI Hypothesis Generator</span>
          </button>
        </div>
      </div>

      {/* Main Experiment Spotlight & Variant Breakdown */}
      {selectedExperiment && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          {/* Experiment Title & Status Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
                  {selectedExperiment.category}
                </span>
                <span
                  className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                    selectedExperiment.winnerVariantId
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : selectedExperiment.status === "running"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 animate-pulse"
                      : "bg-slate-700 text-slate-300"
                  }`}
                >
                  {selectedExperiment.winnerVariantId ? "Statistically Significant Win" : selectedExperiment.status}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">{selectedExperiment.title}</h3>
              <p className="text-xs text-slate-300 italic max-w-3xl">
                Hypothesis: &ldquo;{selectedExperiment.hypothesis}&rdquo;
              </p>
            </div>

            {/* Test Picker dropdown / chips */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {experiments.map((exp) => (
                <button
                  key={exp.id}
                  id={`btn-select-exp-${exp.id}`}
                  onClick={() => setSelectedExperiment(exp)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    selectedExperiment.id === exp.id
                      ? "bg-purple-600 text-white shadow-sm font-semibold"
                      : "bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700"
                  }`}
                >
                  {exp.title.split(" ")[0]}... ({exp.category})
                </button>
              ))}
            </div>
          </div>

          {/* Variants Scorecard Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedExperiment.variants.map((v) => {
              const isWinner = selectedExperiment.winnerVariantId === v.id;

              return (
                <div
                  key={v.id}
                  className={`bg-slate-800/80 border rounded-xl p-5 space-y-3 relative overflow-hidden ${
                    isWinner
                      ? "border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-950/10"
                      : v.isControl
                      ? "border-slate-700/80"
                      : "border-purple-500/40"
                  }`}
                >
                  {isWinner && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Winner</span>
                    </div>
                  )}

                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      {v.isControl ? "Control (Baseline)" : "Treatment Variant"}
                    </span>
                    <h4 className="text-sm font-semibold text-slate-100 mt-0.5">{v.name}</h4>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-700/60 text-center font-mono">
                    <div className="bg-slate-900/60 p-2 rounded-lg">
                      <span className="text-[10px] font-sans text-slate-400 block">Sample Size</span>
                      <span className="text-sm font-bold text-white font-mono">
                        {v.sampleSize.toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-lg">
                      <span className="text-[10px] font-sans text-slate-400 block">Conv. Rate</span>
                      <span className="text-sm font-bold text-white font-mono">{v.conversionRate}%</span>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-lg">
                      <span className="text-[10px] font-sans text-slate-400 block">Relative Lift</span>
                      <span
                        className={`text-sm font-bold font-mono ${
                          v.relativeLift > 0
                            ? "text-emerald-400"
                            : v.relativeLift < 0
                            ? "text-rose-400"
                            : "text-slate-400"
                        }`}
                      >
                        {v.relativeLift > 0 ? `+${v.relativeLift}%` : `${v.relativeLift}%`}
                      </span>
                    </div>
                  </div>

                  {!v.isControl && (
                    <div className="pt-2 text-xs text-slate-300 space-y-1.5 bg-slate-900/40 p-3 rounded-lg border border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Bayesian Prob. to Beat Control:</span>
                        <strong className="text-emerald-400 font-mono">
                          {v.probabilityToBeatControl}%
                        </strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Two-Tailed p-value:</span>
                        <strong className="text-slate-200 font-mono">{v.pValue}</strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">95% Confidence Interval:</span>
                        <strong className="text-purple-300 font-mono">
                          [{v.confidenceInterval[0]}%, +{v.confidenceInterval[1]}%]
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Daily Timeline Convergence Chart */}
          {selectedExperiment.dailyTimeline && (
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Cumulative Conversion Rate & Statistical Convergence Over Time</span>
                </h4>
                <span className="text-[11px] text-slate-400">
                  {selectedExperiment.daysRunning} Days Running &bull; {selectedExperiment.sampleSizeTotal.toLocaleString()} Total Visitors
                </span>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selectedExperiment.dailyTimeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${v}%`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "12px" }}
                      formatter={(val: any) => [`${val}%`, "Conversion Rate"]}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
                    <Line type="monotone" dataKey="controlRate" name="Control (A)" stroke="#94a3b8" strokeWidth={2} strokeDasharray="3 3" dot={{ r: 3 }} />
                    {Object.keys(selectedExperiment.dailyTimeline[0]?.treatmentRates || {}).map((treatKey, idx) => (
                      <Line
                        key={treatKey}
                        type="monotone"
                        dataKey={`treatmentRates.${treatKey}`}
                        name={`Treatment (${treatKey})`}
                        stroke={["#10b981", "#8b5cf6", "#3b82f6"][idx % 3]}
                        strokeWidth={3}
                        dot={{ r: 4 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Two-Column Tool Suite: Statistical Power Calculator & Z-Test Proportion Validator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sample Size & Power Calculator */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Calculator className="w-4 h-4 text-indigo-400" />
                <span>Sample Size & Statistical Power Estimator</span>
              </h3>
              <p className="text-xs text-slate-400">
                Pre-experiment power sizing based on Evan Miller / Fleiss normal approximations
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Baseline Conversion Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Baseline Conversion Rate:</span>
                <span className="font-bold text-white font-mono">{baselineRate}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={40}
                step={0.5}
                value={baselineRate}
                onChange={(e) => setBaselineRate(Number(e.target.value))}
                aria-label="Baseline Conversion Rate"
                className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* Minimum Detectable Effect (MDE) Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Minimum Detectable Effect (Relative MDE):</span>
                <span className="font-bold text-indigo-400 font-mono">+{mde}%</span>
              </div>
              <input
                type="range"
                min={2}
                max={50}
                step={1}
                value={mde}
                onChange={(e) => setMde(Number(e.target.value))}
                aria-label="Minimum Detectable Effect"
                className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* Daily Traffic Volume Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Estimated Daily Visitors to Flow:</span>
                <span className="font-bold text-white font-mono">{dailyTraffic.toLocaleString()} / day</span>
              </div>
              <input
                type="range"
                min={500}
                max={50000}
                step={500}
                value={dailyTraffic}
                onChange={(e) => setDailyTraffic(Number(e.target.value))}
                aria-label="Daily Visitors"
                className="w-full accent-indigo-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* Confidence & Power Controls */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Confidence Level (1 - &alpha;)</label>
                <select
                  value={confidenceLevel}
                  onChange={(e) => setConfidenceLevel(Number(e.target.value))}
                  aria-label="Confidence Level"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
                >
                  <option value={90}>90% Confidence (&alpha; = 0.10)</option>
                  <option value={95}>95% Confidence (&alpha; = 0.05)</option>
                  <option value={99}>99% Confidence (&alpha; = 0.01)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Statistical Power (1 - &beta;)</label>
                <select
                  value={power}
                  onChange={(e) => setPower(Number(e.target.value))}
                  aria-label="Statistical Power"
                  className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none"
                >
                  <option value={80}>80% Standard Power</option>
                  <option value={90}>90% High Power</option>
                </select>
              </div>
            </div>
          </div>

          {/* Calculator Output Display */}
          <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-4 grid grid-cols-3 gap-2 text-center">
            <div>
              <span className="text-[10px] text-slate-400 block font-sans">Per Variant Sample</span>
              <span className="text-base font-bold text-white font-mono">
                {sampleSizeResults.sampleSizePerVariant.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-sans">Total Visitors Needed</span>
              <span className="text-base font-bold text-indigo-400 font-mono">
                {sampleSizeResults.totalSampleSize.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-sans">Est. Duration</span>
              <span className="text-base font-bold text-emerald-400 font-mono">
                ~{sampleSizeResults.estimatedDaysNeeded} Days
              </span>
            </div>
          </div>
        </div>

        {/* Live Two-Sample Z-Test Calculator */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Percent className="w-4 h-4 text-emerald-400" />
                  <span>Two-Sample Z-Test Significance Checker</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Input custom test numbers to calculate exact p-value, Z-score, and Bayesian confidence
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Control Inputs */}
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 space-y-2">
                <span className="text-xs font-semibold text-slate-300 block">Control (A)</span>
                <div>
                  <label className="text-[10px] text-slate-400 block">Sample Visitors</label>
                  <input
                    type="number"
                    value={calcControlSample}
                    onChange={(e) => setCalcControlSample(Math.max(1, Number(e.target.value)))}
                    aria-label="Control sample visitors"
                    className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs px-2.5 py-1 rounded font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">Conversions</label>
                  <input
                    type="number"
                    value={calcControlConv}
                    onChange={(e) => setCalcControlConv(Math.max(0, Number(e.target.value)))}
                    aria-label="Control conversions"
                    className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs px-2.5 py-1 rounded font-mono"
                  />
                </div>
                <div className="text-[11px] text-slate-400 pt-1">
                  Rate: <strong className="text-white font-mono">{customZTestResult.controlRate.toFixed(2)}%</strong>
                </div>
              </div>

              {/* Treatment Inputs */}
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 space-y-2">
                <span className="text-xs font-semibold text-purple-300 block">Treatment (B)</span>
                <div>
                  <label className="text-[10px] text-slate-400 block">Sample Visitors</label>
                  <input
                    type="number"
                    value={calcTreatmentSample}
                    onChange={(e) => setCalcTreatmentSample(Math.max(1, Number(e.target.value)))}
                    aria-label="Treatment sample visitors"
                    className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs px-2.5 py-1 rounded font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">Conversions</label>
                  <input
                    type="number"
                    value={calcTreatmentConv}
                    onChange={(e) => setCalcTreatmentConv(Math.max(0, Number(e.target.value)))}
                    aria-label="Treatment conversions"
                    className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs px-2.5 py-1 rounded font-mono"
                  />
                </div>
                <div className="text-[11px] text-slate-400 pt-1">
                  Rate: <strong className="text-emerald-400 font-mono">{customZTestResult.treatmentRate.toFixed(2)}%</strong>
                </div>
              </div>
            </div>

            {/* Statistical Result Badge */}
            <div className="mt-4 p-4 rounded-xl border space-y-2 bg-slate-800/80 border-slate-700">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">Statistical Verdict:</span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase ${
                    customZTestResult.isSignificant
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  }`}
                >
                  {customZTestResult.isSignificant ? "Statistically Significant" : "Inconclusive"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-1">
                <div>
                  <span className="text-[10px] font-sans text-slate-400 block">Relative Lift</span>
                  <span
                    className={`font-bold ${
                      customZTestResult.relativeLift >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {customZTestResult.relativeLift >= 0
                      ? `+${customZTestResult.relativeLift}%`
                      : `${customZTestResult.relativeLift}%`}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-sans text-slate-400 block">p-value</span>
                  <span className="font-bold text-white">{customZTestResult.pValue}</span>
                </div>
                <div>
                  <span className="text-[10px] font-sans text-slate-400 block">Prob to Beat</span>
                  <span className="font-bold text-indigo-400">
                    {customZTestResult.bayesProbabilityToBeatControl}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Flags & Gradual Canary Rollouts */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Feature Flags & Gradual Canary Traffic Allocation</span>
            </h3>
            <p className="text-xs text-slate-400">
              Manage live production feature rollouts with real-time error rate & latency guardrails
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {flags.map((flag) => (
            <div
              key={flag.id}
              className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                    {flag.key}
                  </span>
                  <button
                    onClick={() => handleToggleFlag(flag.id)}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {flag.enabled ? (
                      <ToggleRight className="w-6 h-6 text-emerald-400" />
                    ) : (
                      <ToggleLeft className="w-6 h-6 text-slate-600" />
                    )}
                  </button>
                </div>

                <h4 className="text-sm font-semibold text-slate-100">{flag.name}</h4>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{flag.description}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-700/60">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Rollout Allocation:</span>
                    <span className="font-bold text-white font-mono">{flag.rolloutPercentage}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={flag.rolloutPercentage}
                    disabled={!flag.enabled}
                    onChange={(e) => handleRolloutChange(flag.id, Number(e.target.value))}
                    aria-label={`Rollout percentage for ${flag.name}`}
                    className={`w-full accent-cyan-500 bg-slate-900 h-1.5 rounded-lg ${
                      flag.enabled ? "cursor-pointer" : "opacity-40 cursor-not-allowed"
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-900/60 p-2 rounded-lg">
                  <div>
                    <span className="text-[10px] font-sans text-slate-500 block">Error Rate</span>
                    <span className={flag.errorRate > 1.0 ? "text-rose-400 font-bold" : "text-slate-300"}>
                      {flag.errorRate}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-sans text-slate-500 block">p95 Latency</span>
                    <span className="text-slate-300">{flag.latencyP95Ms}ms</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
