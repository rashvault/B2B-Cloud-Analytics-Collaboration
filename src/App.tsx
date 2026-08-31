import React, { useState, useMemo } from "react";
import { Navbar } from "./components/Navbar";
import { OverviewDashboard } from "./components/OverviewDashboard";
import { EngagementView } from "./components/EngagementView";
import { CampaignRoiView } from "./components/CampaignRoiView";
import { ExperimentationView } from "./components/ExperimentationView";
import { AiIntelligenceHub } from "./components/AiIntelligenceHub";
import { CsvDataImporterModal } from "./components/CsvDataImporterModal";
import { PRESET_DATASETS } from "./data/presets";
import {
  IndustryPresetKey,
  DateRangeKey,
  UserSegmentKey,
  MarketAnalyticsData,
  AnomalyItem,
  CampaignChannel,
} from "./types/analytics";

export default function App() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "engagement" | "campaigns" | "experiments" | "ai_hub"
  >("overview");
  const [currentPreset, setPreset] = useState<IndustryPresetKey>("saas_b2b");
  const [dateRange, setDateRange] = useState<DateRangeKey>("30d");
  const [segment, setSegment] = useState<UserSegmentKey>("all");

  // Custom data overrides from CSV/JSON imports
  const [customDataOverrides, setCustomDataOverrides] = useState<
    Record<string, Partial<MarketAnalyticsData>>
  >({});

  // AI Context routing states
  const [anomalyForDiagnosis, setAnomalyForDiagnosis] = useState<AnomalyItem | null>(null);
  const [funnelHypothesisTarget, setFunnelHypothesisTarget] = useState<{
    stepName: string;
    baselineRate: number;
  } | null>(null);

  // Importer modal state
  const [isImporterOpen, setIsImporterOpen] = useState<boolean>(false);

  // Derive active dataset based on preset and custom overrides
  const activeDataset: MarketAnalyticsData = useMemo(() => {
    const base = PRESET_DATASETS[currentPreset] || PRESET_DATASETS.saas_b2b;
    const override = customDataOverrides[currentPreset];
    if (!override) return base;

    return {
      ...base,
      ...override,
      engagement: override.engagement
        ? { ...base.engagement, ...override.engagement }
        : base.engagement,
      campaigns: override.campaigns
        ? { ...base.campaigns, ...override.campaigns }
        : base.campaigns,
      experiments: override.experiments || base.experiments,
      anomalies: override.anomalies || base.anomalies,
    };
  }, [currentPreset, customDataOverrides]);

  // Handlers for cross-component AI triggers
  const handleTriggerAnomalyDiagnosis = (anomaly: AnomalyItem) => {
    setAnomalyForDiagnosis(anomaly);
    setActiveTab("ai_hub");
  };

  const handleGenerateHypothesisForFunnel = (stepName: string, baselineRate: number) => {
    setFunnelHypothesisTarget({ stepName, baselineRate });
    setActiveTab("ai_hub");
  };

  const handleOpenAiCampaignOptimizer = (channels: CampaignChannel[], totalBudget: number) => {
    setActiveTab("ai_hub");
  };

  const handleOpenHypothesisGenerator = () => {
    setActiveTab("ai_hub");
  };

  const handleImportData = (customData: Partial<MarketAnalyticsData>) => {
    setCustomDataOverrides((prev) => ({
      ...prev,
      [currentPreset]: customData,
    }));
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeDataset, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `vantage_analytics_${currentPreset}_${dateRange}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white antialiased">
      {/* Top Navbar with Industry selector & date filter */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentPreset={currentPreset}
        setPreset={setPreset}
        dateRange={dateRange}
        setDateRange={setDateRange}
        segment={segment}
        setSegment={setSegment}
        onOpenImporter={() => setIsImporterOpen(true)}
        onExportData={handleExportData}
        anomalyCount={activeDataset.anomalies.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "overview" && (
          <OverviewDashboard
            data={activeDataset}
            onNavigateTab={setActiveTab}
            onTriggerAnomalyDiagnosis={handleTriggerAnomalyDiagnosis}
          />
        )}

        {activeTab === "engagement" && (
          <EngagementView
            data={activeDataset}
            onGenerateHypothesisForFunnel={handleGenerateHypothesisForFunnel}
          />
        )}

        {activeTab === "campaigns" && (
          <CampaignRoiView
            data={activeDataset}
            onOpenAiCampaignOptimizer={handleOpenAiCampaignOptimizer}
          />
        )}

        {activeTab === "experiments" && (
          <ExperimentationView
            data={activeDataset}
            onOpenHypothesisGenerator={handleOpenHypothesisGenerator}
          />
        )}

        {activeTab === "ai_hub" && (
          <AiIntelligenceHub
            data={activeDataset}
            initialAnomalyToDiagnose={anomalyForDiagnosis}
            initialFunnelHypothesisTarget={funnelHypothesisTarget}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Vantage Market & Product Analytics &bull; Statistical Rigor (Bayesian + Frequentist Z-Score)
          </span>
          <div className="flex items-center gap-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-slate-400">Live Telemetry Synchronized</span>
          </div>
        </div>
      </footer>

      {/* CSV / JSON Importer Modal */}
      <CsvDataImporterModal
        isOpen={isImporterOpen}
        onClose={() => setIsImporterOpen(false)}
        onImportData={handleImportData}
      />
    </div>
  );
}
