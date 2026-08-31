import React, { useState } from "react";
import {
  Sparkles,
  AlertTriangle,
  FlaskConical,
  TrendingUp,
  Users,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Send,
  Zap,
  Lightbulb,
  ShieldAlert,
  Target,
} from "lucide-react";
import {
  MarketAnalyticsData,
  AnomalyItem,
  CampaignChannel,
} from "../types/analytics";

interface AiIntelligenceHubProps {
  data: MarketAnalyticsData;
  initialAnomalyToDiagnose?: AnomalyItem | null;
  initialFunnelHypothesisTarget?: { stepName: string; baselineRate: number } | null;
}

export const AiIntelligenceHub: React.FC<AiIntelligenceHubProps> = ({
  data,
  initialAnomalyToDiagnose,
  initialFunnelHypothesisTarget,
}) => {
  const [activeTab, setActiveTab] = useState<"rca" | "hypothesis" | "budget" | "persona">(
    initialAnomalyToDiagnose ? "rca" : initialFunnelHypothesisTarget ? "hypothesis" : "rca"
  );

  // RCA State
  const [selectedAnomaly, setSelectedAnomaly] = useState<AnomalyItem>(
    initialAnomalyToDiagnose || data.anomalies[0] || {
      id: "custom",
      metricName: "Weekly Retention Drop in Cohort 4",
      severity: "High",
      currentValue: "55.0%",
      expectedValue: "61.0%",
      deviationPercent: "-9.8%",
      detectedAt: "Today",
      category: "Engagement",
      description: "Sudden drop in Week 2 cohort activation.",
    }
  );
  const [rcaLoading, setRcaLoading] = useState(false);
  const [rcaResult, setRcaResult] = useState<any>(null);

  // Hypothesis Generator State
  const [targetGoal, setTargetGoal] = useState<string>(
    initialFunnelHypothesisTarget
      ? `Improve conversion rate on "${initialFunnelHypothesisTarget.stepName}"`
      : "Increase Day 7 Activation for Self-Serve Users"
  );
  const [currentBaseline, setCurrentBaseline] = useState<string>(
    initialFunnelHypothesisTarget ? `${initialFunnelHypothesisTarget.baselineRate}%` : "12.6%"
  );
  const [frictionArea, setFrictionArea] = useState<string>(
    initialFunnelHypothesisTarget ? initialFunnelHypothesisTarget.stepName : "Onboarding Team Invites"
  );
  const [hypothesisLoading, setHypothesisLoading] = useState(false);
  const [hypothesisResult, setHypothesisResult] = useState<any>(null);

  // Budget Optimizer State
  const [budgetTotal, setBudgetTotal] = useState<number>(data.campaigns.totalSpend);
  const [budgetObjective, setBudgetObjective] = useState<string>(
    "Maximize Blended ROAS while maintaining CAC below target"
  );
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [budgetResult, setBudgetResult] = useState<any>(null);

  // Persona Simulator State
  const [personaConcept, setPersonaConcept] = useState<string>(
    "Introduce AI-Powered Visual Data Copilot with automatic anomaly alerting and Slack digest exports"
  );
  const [personaLoading, setPersonaLoading] = useState(false);
  const [personaResult, setPersonaResult] = useState<any>(null);

  // Trigger RCA Analysis
  const handleRunRca = async () => {
    setRcaLoading(true);
    setRcaResult(null);
    try {
      const response = await fetch("/api/ai/analyze-anomaly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metricName: selectedAnomaly.metricName,
          metricData: [
            { current: selectedAnomaly.currentValue, expected: selectedAnomaly.expectedValue, deviation: selectedAnomaly.deviationPercent },
          ],
          context: {
            description: selectedAnomaly.description,
            category: selectedAnomaly.category,
            severity: selectedAnomaly.severity,
          },
          datasetType: data.industryName,
        }),
      });
      const resData = await response.json();
      if (resData.success) {
        setRcaResult(resData.analysis);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRcaLoading(false);
    }
  };

  // Trigger Hypothesis Generation
  const handleGenerateHypothesis = async () => {
    setHypothesisLoading(true);
    setHypothesisResult(null);
    try {
      const response = await fetch("/api/ai/generate-hypothesis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetGoal,
          currentBaseline,
          frictionArea,
          targetAudience: "Primary Segment",
          industry: data.industryName,
        }),
      });
      const resData = await response.json();
      if (resData.success) {
        setHypothesisResult(resData.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHypothesisLoading(false);
    }
  };

  // Trigger Budget Optimization
  const handleOptimizeBudget = async () => {
    setBudgetLoading(true);
    setBudgetResult(null);
    try {
      const response = await fetch("/api/ai/optimize-campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          totalBudget: budgetTotal,
          channels: data.campaigns.channels.map((c) => ({
            name: c.name,
            currentSpend: c.spend,
            roas: c.roas,
            cac: c.cac,
            conversions: c.conversions,
            revenue: c.revenue,
          })),
          businessObjective: budgetObjective,
          targetCac: data.campaigns.blendedCac,
          currentRoas: data.campaigns.blendedRoas,
        }),
      });
      const resData = await response.json();
      if (resData.success) {
        setBudgetResult(resData.optimization);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBudgetLoading(false);
    }
  };

  // Trigger Persona Simulator
  const handleSimulatePersonas = async () => {
    setPersonaLoading(true);
    setPersonaResult(null);
    try {
      const response = await fetch("/api/ai/simulate-personas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          featureOrCampaignConcept: personaConcept,
          personas: [
            "Senior Engineering / Data Lead (Evaluates precision & integration overhead)",
            "Product Growth Manager (Evaluates conversion lift & time-to-value)",
            "CFO / Finance Approver (Evaluates ROI payback & license costs)",
          ],
        }),
      });
      const resData = await response.json();
      if (resData.success) {
        setPersonaResult(resData.simulation);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPersonaLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero AI Intelligence Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gemini 3.7 Flash Intelligence Engine</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              AI Market & Product Intelligence Suite
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Automated metric anomaly root-cause diagnosis, statistical experiment hypothesis design, and predictive persona simulation.
            </p>
          </div>
        </div>

        {/* Sub Navigation for AI Tools */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto scrollbar-none">
          {[
            { id: "rca", label: "Root Cause Diagnosis (RCA)", icon: AlertTriangle },
            { id: "hypothesis", label: "A/B Hypothesis Designer", icon: FlaskConical },
            { id: "budget", label: "Budget Strategy Optimizer", icon: TrendingUp },
            { id: "persona", label: "Synthetic Persona Simulator", icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                id={`ai-subtab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tool 1: Metric Anomaly RCA */}
      {activeTab === "rca" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Anomaly Selector Panel */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Select Anomaly for Diagnosis</span>
            </h3>

            <div className="space-y-2.5">
              {data.anomalies.map((ano) => (
                <div
                  key={ano.id}
                  onClick={() => setSelectedAnomaly(ano)}
                  className={`bg-slate-800/80 hover:bg-slate-800 border rounded-xl p-3.5 transition-all cursor-pointer ${
                    selectedAnomaly?.id === ano.id
                      ? "border-amber-500 ring-1 ring-amber-500/30 bg-amber-950/10"
                      : "border-slate-700/80"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-200">{ano.metricName}</span>
                    <span className="text-[10px] px-2 py-0.2 rounded-full font-bold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      {ano.severity}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                    <span className="text-white font-bold">{ano.currentValue}</span>
                    <span className="text-rose-400 font-semibold">{ano.deviationPercent}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{ano.description}</p>
                </div>
              ))}
            </div>

            <button
              id="btn-run-ai-rca"
              onClick={handleRunRca}
              disabled={rcaLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white font-semibold py-2.5 rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
            >
              {rcaLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Diagnosing with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Execute AI Root Cause Analysis</span>
                </>
              )}
            </button>
          </div>

          {/* Diagnosis Output Result */}
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Data Science Root Cause Report</span>
            </h3>

            {!rcaResult && !rcaLoading && (
              <div className="py-16 text-center text-slate-500 space-y-3">
                <Lightbulb className="w-8 h-8 mx-auto text-slate-600" />
                <p className="text-sm text-slate-400">
                  Select a metric anomaly on the left and click &ldquo;Execute AI Root Cause Analysis&rdquo;.
                </p>
              </div>
            )}

            {rcaLoading && (
              <div className="py-16 text-center space-y-3">
                <RefreshCw className="w-8 h-8 mx-auto text-amber-400 animate-spin" />
                <p className="text-sm text-slate-300">
                  Analyzing multi-dimensional metrics, user cohorts, and telemetry logs...
                </p>
              </div>
            )}

            {rcaResult && (
              <div className="space-y-5 animate-in fade-in duration-300">
                {/* Executive Summary */}
                <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                    Executive Finding
                  </span>
                  <p className="text-sm text-slate-100 font-medium leading-relaxed">
                    {rcaResult.summary}
                  </p>
                </div>

                {/* Likely Root Causes */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Identified Root Causes
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {rcaResult.likelyRootCauses?.map((cause: any, idx: number) => (
                      <div key={idx} className="bg-slate-800/60 border border-slate-700/60 p-3 rounded-xl space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-100">{cause.cause}</span>
                          <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                            {cause.probability} Prob.
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{cause.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Prescriptions */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Actionable Prescriptions
                  </h4>
                  <div className="space-y-2">
                    {rcaResult.actionablePrescriptions?.map((item: any, idx: number) => (
                      <div key={idx} className="bg-slate-800/40 border border-slate-700/60 p-3 rounded-xl flex items-start gap-3">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div className="text-xs space-y-0.5">
                          <span className="font-semibold text-slate-200">{item.action}</span>
                          <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                            <span>Timeframe: <strong className="text-slate-300">{item.timeframe}</strong></span>
                            <span>Expected Impact: <strong className="text-emerald-400">{item.expectedImpact}</strong></span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Experiment Proposal */}
                {rcaResult.experimentProposal && (
                  <div className="bg-purple-950/20 border border-purple-500/30 rounded-xl p-4 space-y-2">
                    <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">
                      Recommended Remediation Experiment
                    </span>
                    <p className="text-xs text-slate-200 font-medium italic">
                      &ldquo;{rcaResult.experimentProposal.hypothesis}&rdquo;
                    </p>
                    <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                      <span>Primary: <strong className="text-slate-200">{rcaResult.experimentProposal.primaryMetric}</strong></span>
                      <span>Guardrail: <strong className="text-slate-200">{rcaResult.experimentProposal.guardrailMetric}</strong></span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 2: AI Hypothesis Generator */}
      {activeTab === "hypothesis" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-purple-400" />
              <span>Experiment Parameters</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Target Product Goal</label>
                <input
                  type="text"
                  value={targetGoal}
                  onChange={(e) => setTargetGoal(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs px-3 py-2 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Friction Area / Stage</label>
                <input
                  type="text"
                  value={frictionArea}
                  onChange={(e) => setFrictionArea(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs px-3 py-2 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Current Baseline Conversion</label>
                <input
                  type="text"
                  value={currentBaseline}
                  onChange={(e) => setCurrentBaseline(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs px-3 py-2 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <button
              id="btn-generate-ai-hypothesis"
              onClick={handleGenerateHypothesis}
              disabled={hypothesisLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-2.5 rounded-xl text-xs shadow-lg shadow-purple-500/20 transition-all disabled:opacity-50"
            >
              {hypothesisLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing Hypotheses...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Generate Test Proposals</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Statistically Sound Experiment Hypotheses</span>
            </h3>

            {!hypothesisResult && !hypothesisLoading && (
              <div className="py-16 text-center text-slate-500 space-y-2">
                <Lightbulb className="w-8 h-8 mx-auto text-slate-600" />
                <p className="text-sm text-slate-400">
                  Fill in your target goal and click &ldquo;Generate Test Proposals&rdquo; to receive high-leverage A/B designs.
                </p>
              </div>
            )}

            {hypothesisLoading && (
              <div className="py-16 text-center space-y-3">
                <RefreshCw className="w-8 h-8 mx-auto text-purple-400 animate-spin" />
                <p className="text-sm text-slate-300">
                  Computing minimum detectable effects and variant psychology...
                </p>
              </div>
            )}

            {hypothesisResult && (
              <div className="space-y-4 animate-in fade-in duration-300">
                {hypothesisResult.proposals?.map((prop: any, idx: number) => (
                  <div
                    key={idx}
                    className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">{prop.title}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        {prop.tier}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 italic bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                      &ldquo;{prop.hypothesis}&rdquo;
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className="bg-slate-900/60 p-2.5 rounded-lg">
                        <span className="text-[10px] text-slate-400 block">Primary Metric</span>
                        <span className="font-semibold text-slate-200">{prop.primaryMetric}</span>
                      </div>
                      <div className="bg-slate-900/60 p-2.5 rounded-lg">
                        <span className="text-[10px] text-slate-400 block">Required Sample</span>
                        <span className="font-semibold text-indigo-400">{prop.recommendedSampleSize}</span>
                      </div>
                      <div className="bg-slate-900/60 p-2.5 rounded-lg">
                        <span className="text-[10px] text-slate-400 block">Est. Duration</span>
                        <span className="font-semibold text-emerald-400">~{prop.estimatedDurationWeeks} Weeks</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 3: AI Budget Optimizer */}
      {activeTab === "budget" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Budget Objectives</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Total Monthly Budget ($)</label>
                <input
                  type="number"
                  value={budgetTotal}
                  onChange={(e) => setBudgetTotal(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs px-3 py-2 rounded-xl font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Target Strategy</label>
                <select
                  value={budgetObjective}
                  onChange={(e) => setBudgetObjective(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs px-3 py-2 rounded-xl focus:outline-none"
                >
                  <option value="Maximize Blended ROAS while maintaining CAC below target">
                    Maximize Blended ROAS (Efficiency Focus)
                  </option>
                  <option value="Aggressive User Acquisition / Top-of-Funnel Volume">
                    Aggressive User Volume (Scale Focus)
                  </option>
                  <option value="Minimize Blended CAC & Cut Waste Channels">
                    Minimize Blended CAC (Cost Cutting)
                  </option>
                </select>
              </div>
            </div>

            <button
              id="btn-optimize-ai-budget"
              onClick={handleOptimizeBudget}
              disabled={budgetLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold py-2.5 rounded-xl text-xs shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
            >
              {budgetLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Optimizing Channel Allocations...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Run AI Budget Optimization</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Optimal Channel Reallocation & Forecast</span>
            </h3>

            {!budgetResult && !budgetLoading && (
              <div className="py-16 text-center text-slate-500 space-y-2">
                <Lightbulb className="w-8 h-8 mx-auto text-slate-600" />
                <p className="text-sm text-slate-400">
                  Click &ldquo;Run AI Budget Optimization&rdquo; to calculate multi-channel diminishing return ceilings.
                </p>
              </div>
            )}

            {budgetLoading && (
              <div className="py-16 text-center space-y-3">
                <RefreshCw className="w-8 h-8 mx-auto text-emerald-400 animate-spin" />
                <p className="text-sm text-slate-300">
                  Simulating multi-channel elasticity curves and CAC saturation points...
                </p>
              </div>
            )}

            {budgetResult && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                    Strategic Thesis
                  </span>
                  <p className="text-xs text-slate-100 leading-relaxed font-medium">
                    {budgetResult.strategySummary}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center bg-slate-800/50 p-3 rounded-xl border border-slate-700/60">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Projected Revenue</span>
                    <span className="text-sm font-bold text-emerald-400 font-mono">
                      {budgetResult.projectedAggregateOutcomes?.projectedTotalRevenue}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Projected Blended ROAS</span>
                    <span className="text-sm font-bold text-white font-mono">
                      {budgetResult.projectedAggregateOutcomes?.projectedBlendedRoas}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Projected CAC</span>
                    <span className="text-sm font-bold text-indigo-400 font-mono">
                      {budgetResult.projectedAggregateOutcomes?.projectedBlendedCac}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {budgetResult.recommendedAllocations?.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="bg-slate-800/60 border border-slate-700/60 p-3 rounded-xl flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-200 block">{item.channel}</span>
                        <span className="text-[11px] text-slate-400">{item.rationale}</span>
                      </div>
                      <div className="text-right font-mono">
                        <span className="font-bold text-white block">${item.recommendedSpend?.toLocaleString()}</span>
                        <span className="text-emerald-400 font-semibold">{item.spendDeltaPercent}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 4: Synthetic Persona Simulator */}
      {activeTab === "persona" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>Feature / Pricing Proposition</span>
            </h3>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Proposed Update / Campaign Concept</label>
              <textarea
                rows={4}
                value={personaConcept}
                onChange={(e) => setPersonaConcept(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs p-3 rounded-xl focus:outline-none leading-relaxed resize-none"
              />
            </div>

            <button
              id="btn-simulate-ai-personas"
              onClick={handleSimulatePersonas}
              disabled={personaLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold py-2.5 rounded-xl text-xs shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
            >
              {personaLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Simulating Psychology...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Simulate Market Personas</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Simulated Persona Sentiment & Adoption Likelihood</span>
            </h3>

            {!personaResult && !personaLoading && (
              <div className="py-16 text-center text-slate-500 space-y-2">
                <Lightbulb className="w-8 h-8 mx-auto text-slate-600" />
                <p className="text-sm text-slate-400">
                  Input a product concept on the left to simulate reactions from key market buyer personas.
                </p>
              </div>
            )}

            {personaLoading && (
              <div className="py-16 text-center space-y-3">
                <RefreshCw className="w-8 h-8 mx-auto text-cyan-400 animate-spin" />
                <p className="text-sm text-slate-300">
                  Simulating synthetic buyer objections, psychological drivers, and conversion probabilities...
                </p>
              </div>
            )}

            {personaResult && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block mb-1">
                    Market Evaluation
                  </span>
                  <p className="text-xs text-slate-100 font-medium leading-relaxed">
                    {personaResult.conceptEvaluation}
                  </p>
                </div>

                <div className="space-y-3">
                  {personaResult.personaReactions?.map((p: any, idx: number) => (
                    <div
                      key={idx}
                      className="bg-slate-800/70 border border-slate-700 rounded-xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{p.personaName}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            p.adoptionLikelihood === "High"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {p.adoptionLikelihood} Adoption ({p.conversionProbabilityPercent}%)
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 italic bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                        &ldquo;{p.simulatedQuote}&rdquo;
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                        <div>
                          <span className="text-slate-400 block font-medium">Primary Objection:</span>
                          <span className="text-rose-300">{p.primaryObjection}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Compelling Value:</span>
                          <span className="text-emerald-300">{p.compellingValueProp}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
