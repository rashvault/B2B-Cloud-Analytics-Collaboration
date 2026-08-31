import React from "react";
import {
  BarChart3,
  TrendingUp,
  FlaskConical,
  Sparkles,
  Users,
  Upload,
  Download,
  Calendar,
  Layers,
  Activity,
  ChevronDown,
} from "lucide-react";
import { DateRangeKey, IndustryPresetKey, UserSegmentKey } from "../types/analytics";

interface NavbarProps {
  activeTab: "overview" | "engagement" | "campaigns" | "experiments" | "ai_hub";
  setActiveTab: (tab: "overview" | "engagement" | "campaigns" | "experiments" | "ai_hub") => void;
  currentPreset: IndustryPresetKey;
  setPreset: (preset: IndustryPresetKey) => void;
  dateRange: DateRangeKey;
  setDateRange: (range: DateRangeKey) => void;
  segment: UserSegmentKey;
  setSegment: (seg: UserSegmentKey) => void;
  onOpenImporter: () => void;
  onExportData: () => void;
  anomalyCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentPreset,
  setPreset,
  dateRange,
  setDateRange,
  segment,
  setSegment,
  onOpenImporter,
  onExportData,
  anomalyCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100">
      {/* Top primary brand & global filters bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-bold text-lg">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-white">Vantage</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-medium border border-indigo-500/30">
                  Analytics OS
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono hidden sm:block">
                Market, Engagement & Experimentation Engine
              </p>
            </div>
          </div>

          {/* Global filters: Preset Switcher, Date Range, Segment */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Preset Selector */}
            <div className="relative group">
              <label htmlFor="industry-preset-select" className="sr-only">Industry Preset</label>
              <div className="flex items-center gap-1.5 bg-slate-800/90 hover:bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 transition-colors cursor-pointer">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden md:inline text-slate-400">Industry:</span>
                <select
                  id="industry-preset-select"
                  value={currentPreset}
                  onChange={(e) => setPreset(e.target.value as IndustryPresetKey)}
                  aria-label="Select industry analytics preset"
                  className="bg-transparent text-slate-100 font-semibold focus:outline-none cursor-pointer pr-2"
                >
                  <option value="saas_b2b" className="bg-slate-900 text-slate-100">B2B SaaS Workspace</option>
                  <option value="ecommerce_dtc" className="bg-slate-900 text-slate-100">E-Commerce / DTC</option>
                  <option value="mobile_gaming" className="bg-slate-900 text-slate-100">Mobile Gaming</option>
                  <option value="fintech_neobank" className="bg-slate-900 text-slate-100">Fintech Neobank</option>
                </select>
              </div>
            </div>

            {/* Date Range Selector */}
            <div className="flex items-center gap-1 bg-slate-800/80 border border-slate-700/80 rounded-lg p-1 text-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-400 ml-1 hidden sm:inline" />
              {(["7d", "30d", "90d", "ytd"] as DateRangeKey[]).map((range) => (
                <button
                  key={range}
                  id={`btn-range-${range}`}
                  onClick={() => setDateRange(range)}
                  className={`px-2 py-1 rounded font-medium transition-all uppercase ${
                    dateRange === range
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            {/* Data Actions: CSV Import & Export */}
            <div className="flex items-center gap-1.5">
              <button
                id="btn-open-importer"
                onClick={onOpenImporter}
                title="Import custom CSV dataset"
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden lg:inline">Import CSV</span>
              </button>
              <button
                id="btn-export-data"
                onClick={onExportData}
                title="Export analytics report"
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden lg:inline">Export</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs bar */}
        <div className="flex items-center justify-between overflow-x-auto border-t border-slate-800/80 py-2 scrollbar-none gap-2">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              id="tab-btn-overview"
              onClick={() => setActiveTab("overview")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === "overview"
                  ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              <span>Executive Overview</span>
              {anomalyCount > 0 && (
                <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30 animate-pulse">
                  {anomalyCount} Alert{anomalyCount > 1 ? "s" : ""}
                </span>
              )}
            </button>

            <button
              id="tab-btn-engagement"
              onClick={() => setActiveTab("engagement")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === "engagement"
                  ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Users className="w-4 h-4 text-blue-400" />
              <span>User Engagement & Funnels</span>
            </button>

            <button
              id="tab-btn-campaigns"
              onClick={() => setActiveTab("campaigns")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === "campaigns"
                  ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Campaign ROI & Attribution</span>
            </button>

            <button
              id="tab-btn-experiments"
              onClick={() => setActiveTab("experiments")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === "experiments"
                  ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <FlaskConical className="w-4 h-4 text-purple-400" />
              <span>Experimentation Lab (A/B)</span>
            </button>

            <button
              id="tab-btn-ai-hub"
              onClick={() => setActiveTab("ai_hub")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === "ai_hub"
                  ? "bg-gradient-to-r from-amber-500/20 to-indigo-500/20 text-amber-300 border border-amber-500/40 font-semibold"
                  : "text-slate-400 hover:text-amber-300 hover:bg-slate-800/60"
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI Intelligence & Diagnosis</span>
            </button>
          </div>

          {/* Segment Selector */}
          <div className="flex items-center gap-1.5 pl-2 text-xs">
            <span className="text-slate-500 hidden xl:inline">Segment:</span>
            <select
              id="user-segment-select"
              value={segment}
              onChange={(e) => setSegment(e.target.value as UserSegmentKey)}
              aria-label="Filter by user audience segment"
              className="bg-slate-800 border border-slate-700/80 text-slate-300 text-xs rounded-md px-2 py-1 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Segments</option>
              <option value="enterprise">Enterprise Tier</option>
              <option value="self_serve">Self-Serve / SMB</option>
              <option value="mobile">Mobile Devices</option>
              <option value="desktop">Desktop Workstations</option>
              <option value="organic">Organic Inbound</option>
              <option value="paid">Paid Acquisition</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};
