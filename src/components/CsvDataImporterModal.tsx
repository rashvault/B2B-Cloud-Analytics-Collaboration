import React, { useState } from "react";
import {
  Upload,
  X,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { MarketAnalyticsData } from "../types/analytics";

interface CsvDataImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportData: (customData: Partial<MarketAnalyticsData>) => void;
}

export const CsvDataImporterModal: React.FC<CsvDataImporterModalProps> = ({
  isOpen,
  onClose,
  onImportData,
}) => {
  const [activeTab, setActiveTab] = useState<"campaigns" | "funnel" | "json">("campaigns");
  const [csvText, setCsvText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const sampleCampaignCsv = `channel,spend,clicks,conversions,revenue
Google Search Ads,12000,5400,280,48000
Meta Social Prospecting,8500,4100,140,22500
LinkedIn B2B Sponsored,15000,2200,95,36000
YouTube Brand Video,6000,3100,60,11000`;

  const sampleFunnelCsv = `stepNumber,name,visitors
1,Website Landing,50000
2,Product Demo / Features,28000
3,Sign Up Initiated,12500
4,Workspace Configured,8200
5,Subscription Paid,2100`;

  const handleApplySample = () => {
    if (activeTab === "campaigns") {
      setCsvText(sampleCampaignCsv);
    } else if (activeTab === "funnel") {
      setCsvText(sampleFunnelCsv);
    }
  };

  const handleParseAndImport = () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!csvText.trim()) {
      setErrorMsg("Please enter or paste CSV data to parse.");
      return;
    }

    try {
      if (activeTab === "json") {
        const parsed = JSON.parse(csvText);
        onImportData(parsed);
        setSuccessMsg("JSON Analytics Dataset successfully imported!");
        setTimeout(() => {
          onClose();
        }, 1200);
        return;
      }

      const lines = csvText.trim().split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        setErrorMsg("CSV must contain a header row and at least 1 data row.");
        return;
      }

      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());

      if (activeTab === "campaigns") {
        const channels = lines.slice(1).map((line, idx) => {
          const cols = line.split(",").map((c) => c.trim());
          const spend = parseFloat(cols[1]) || 1000;
          const clicks = parseFloat(cols[2]) || 500;
          const conversions = parseFloat(cols[3]) || 50;
          const revenue = parseFloat(cols[4]) || 3000;
          const roas = Number((revenue / spend).toFixed(2));
          const cac = Math.round(spend / Math.max(1, conversions));

          return {
            id: `custom_${idx + 1}`,
            name: cols[0] || `Channel ${idx + 1}`,
            category: "Custom Imported",
            spend,
            impressions: clicks * 15,
            clicks,
            ctr: 3.5,
            cpc: Number((spend / clicks).toFixed(2)),
            conversions,
            conversionRate: Number(((conversions / clicks) * 100).toFixed(2)),
            cac,
            revenue,
            roas,
            paybackMonths: 3,
            attributionWeights: {
              first_touch: 0.25,
              last_touch: 0.25,
              linear: 0.25,
              time_decay: 0.25,
              data_driven: 0.25,
            },
          };
        });

        const totalSpend = channels.reduce((acc, c) => acc + c.spend, 0);
        const totalRevenue = channels.reduce((acc, c) => acc + c.revenue, 0);
        const totalConversions = channels.reduce((acc, c) => acc + c.conversions, 0);

        onImportData({
          campaigns: {
            totalSpend,
            totalRevenue,
            totalConversions,
            blendedCac: Math.round(totalSpend / Math.max(1, totalConversions)),
            blendedRoas: Number((totalRevenue / Math.max(1, totalSpend)).toFixed(2)),
            avgLtv: 850,
            ltvCacRatio: Number(((850 / (totalSpend / totalConversions))).toFixed(2)),
            channels,
            historicalTrend: [],
            ltvProgressionMonths: [],
          },
        });

        setSuccessMsg(`Successfully imported ${channels.length} campaign channels!`);
        setTimeout(() => onClose(), 1000);
      } else if (activeTab === "funnel") {
        const funnelSteps = lines.slice(1).map((line, idx) => {
          const cols = line.split(",").map((c) => c.trim());
          const visitors = parseFloat(cols[2]) || parseFloat(cols[1]) || 1000;
          return {
            stepNumber: idx + 1,
            name: cols[1] || `Step ${idx + 1}`,
            visitors,
            conversionRateFromStart: 100,
            stepConversionRate: 100,
            dropoffRate: 0,
            avgDurationMinutes: 2.5,
          };
        });

        const topVisitors = funnelSteps[0]?.visitors || 1000;
        funnelSteps.forEach((s, idx) => {
          s.conversionRateFromStart = Number(((s.visitors / topVisitors) * 100).toFixed(1));
          if (idx > 0) {
            const prevVisitors = funnelSteps[idx - 1].visitors;
            s.stepConversionRate = Number(((s.visitors / prevVisitors) * 100).toFixed(1));
            s.dropoffRate = Number((100 - s.stepConversionRate).toFixed(1));
          }
        });

        onImportData({
          engagement: {
            funnel: funnelSteps,
          } as any,
        });

        setSuccessMsg(`Successfully imported ${funnelSteps.length} funnel steps!`);
        setTimeout(() => onClose(), 1000);
      }
    } catch (e: any) {
      setErrorMsg(`Parsing failed: ${e.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Import Custom Analytics Dataset</h3>
              <p className="text-xs text-slate-400">
                Paste CSV or JSON telemetry into Vantage Analytics Engine
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {/* Format selector tabs */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-slate-800/80 p-1 rounded-xl border border-slate-700 text-xs">
              <button
                onClick={() => { setActiveTab("campaigns"); setCsvText(""); }}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === "campaigns" ? "bg-indigo-600 text-white font-semibold" : "text-slate-400"
                }`}
              >
                Campaigns CSV
              </button>
              <button
                onClick={() => { setActiveTab("funnel"); setCsvText(""); }}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === "funnel" ? "bg-indigo-600 text-white font-semibold" : "text-slate-400"
                }`}
              >
                Funnel Steps CSV
              </button>
              <button
                onClick={() => { setActiveTab("json"); setCsvText(""); }}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === "json" ? "bg-indigo-600 text-white font-semibold" : "text-slate-400"
                }`}
              >
                Full JSON Schema
              </button>
            </div>

            <button
              onClick={handleApplySample}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium underline"
            >
              Insert Sample Data
            </button>
          </div>

          {/* Textarea input */}
          <div>
            <textarea
              rows={8}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={
                activeTab === "campaigns"
                  ? "channel,spend,clicks,conversions,revenue\nGoogle Search,12000,5000,250,45000"
                  : activeTab === "funnel"
                  ? "stepNumber,name,visitors\n1,Homepage,50000\n2,Pricing,20000"
                  : '{\n  "industryName": "My Custom SaaS",\n  ...\n}'
              }
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs font-mono p-3.5 rounded-xl focus:outline-none focus:border-indigo-500"
            />
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 p-5 border-t border-slate-800 bg-slate-900/50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleParseAndImport}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-xl text-xs shadow-md shadow-indigo-500/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Parse & Load Dataset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
