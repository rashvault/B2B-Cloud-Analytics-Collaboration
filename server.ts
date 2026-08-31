import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Anomaly & Root Cause Analysis
app.post("/api/ai/analyze-anomaly", async (req, res) => {
  try {
    const { metricName, metricData, context, datasetType } = req.body;
    const ai = getGeminiClient();

    const prompt = `You are a Principal Product Data Scientist and Growth Analytics Expert.
Analyze the following anomaly or performance data:
Metric Name: ${metricName || "Product & Campaign Metrics"}
Industry Dataset: ${datasetType || "General Tech"}
Context: ${JSON.stringify(context || {})}
Recent Metric Data Points: ${JSON.stringify(metricData || [])}

Please provide a structured, high-value data science diagnosis in JSON format:
{
  "summary": "Concise 1-2 sentence executive summary of the finding",
  "anomalySeverity": "Low" | "Medium" | "High" | "Critical",
  "likelyRootCauses": [
    {
      "cause": "Specific factor",
      "probability": "e.g. 85%",
      "explanation": "Why this caused the shift based on user behavior or marketing mechanics"
    }
  ],
  "impactAssessment": {
    "revenueRisk": "Estimated risk or opportunity",
    "userSegmentsAffected": ["Segment 1", "Segment 2"]
  },
  "actionablePrescriptions": [
    {
      "action": "Immediate tactical intervention",
      "timeframe": "24-48 hours",
      "expectedImpact": "Expected recovery metric"
    },
    {
      "action": "Strategic optimization",
      "timeframe": "1-2 weeks",
      "expectedImpact": "Long term efficiency"
    }
  ],
  "experimentProposal": {
    "hypothesis": "If we [change], then [metric] will improve because [reason]",
    "suggestedVariants": ["Control", "Treatment A", "Treatment B"],
    "primaryMetric": "Metric to measure",
    "guardrailMetric": "Metric not to harm"
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, analysis: parsed });
  } catch (error: any) {
    console.error("AI Anomaly Analysis Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate anomaly analysis",
    });
  }
});

// AI Hypothesis & Experimentation Designer
app.post("/api/ai/generate-hypothesis", async (req, res) => {
  try {
    const { targetGoal, currentBaseline, frictionArea, targetAudience, industry } = req.body;
    const ai = getGeminiClient();

    const prompt = `You are a Lead Growth Experimentation Architect.
A product team needs high-leverage A/B/n test hypotheses for:
- Industry: ${industry || "SaaS"}
- Target Goal: ${targetGoal}
- Current Baseline: ${currentBaseline || "N/A"}
- Friction Area / Stage: ${frictionArea || "Funnel dropoff"}
- Target Audience: ${targetAudience || "All Users"}

Generate 3 rigorous, statistically testable experiment proposals in JSON format:
{
  "proposals": [
    {
      "title": "Clear experiment name",
      "tier": "Quick Win" | "High Impact" | "Radical Innovation",
      "hypothesis": "If [Action], then [Expected Lift] in [Primary Metric], because [Psychological/Frictional Reason]",
      "variants": [
        { "name": "Control (A)", "description": "Current user journey" },
        { "name": "Variant B", "description": "Primary intervention" },
        { "name": "Variant C (Optional)", "description": "Alternative aggressive intervention" }
      ],
      "primaryMetric": "e.g. Day 7 Onboarding Completion Rate",
      "secondaryMetrics": ["Session Duration", "Support Tickets"],
      "guardrailMetrics": ["Unsubscribe Rate", "Page Load Latency"],
      "recommendedSampleSize": "e.g. 15,000 visitors per variant",
      "estimatedDurationWeeks": 2,
      "minimumDetectableEffect": "e.g. 5.5% relative lift",
      "confidenceLevelRecommended": "95%"
    }
  ],
  "strategicTakeaway": "Key insight on testing philosophy for this area"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.4,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("AI Hypothesis Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate experiment hypothesis",
    });
  }
});

// AI Campaign ROI & Budget Allocation Optimizer
app.post("/api/ai/optimize-campaigns", async (req, res) => {
  try {
    const { totalBudget, channels, businessObjective, targetCac, currentRoas } = req.body;
    const ai = getGeminiClient();

    const prompt = `You are a Chief Marketing Analytics Officer.
Analyze the current marketing channel mix and recommend an optimal budget reallocation:
- Total Budget: $${totalBudget || 50000}
- Objective: ${businessObjective || "Maximize Blended ROAS while keeping CAC under target"}
- Target CAC: $${targetCac || 80}
- Current Blended ROAS: ${currentRoas || 2.8}x
- Channel Performance Data: ${JSON.stringify(channels || [])}

Provide an optimal reallocation and predictive forecast in JSON format:
{
  "strategySummary": "Executive summary of budget shifts",
  "recommendedAllocations": [
    {
      "channel": "Channel name matching input",
      "currentSpend": 10000,
      "recommendedSpend": 14000,
      "spendDeltaPercent": "+40%",
      "rationale": "High ROAS headroom, low saturation index",
      "projectedRoas": 3.8,
      "projectedCac": 65
    }
  ],
  "projectedAggregateOutcomes": {
    "projectedTotalRevenue": "$240,000",
    "projectedBlendedRoas": "3.45x",
    "projectedBlendedCac": "$68.50",
    "expectedIncrementalConversions": "+28%"
  },
  "channelTactics": [
    {
      "channel": "Channel name",
      "creativeOrTargetingTactic": "Specific recommendation (e.g. Retargeting lookalike audiences from high-LTV cohorts)",
      "diminishingReturnsThreshold": "Max effective monthly spend before CAC spikes"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, optimization: parsed });
  } catch (error: any) {
    console.error("AI Campaign Optimizer Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to optimize campaigns",
    });
  }
});

// AI Synthetic Persona Testing Simulator
app.post("/api/ai/simulate-personas", async (req, res) => {
  try {
    const { featureOrCampaignConcept, personas } = req.body;
    const ai = getGeminiClient();

    const prompt = `You are a Consumer Psychology and User Persona Simulator.
Simulate the reaction of key market user personas to the following product update or campaign proposition:
Concept / Proposition: "${featureOrCampaignConcept}"
Target Personas: ${JSON.stringify(personas || ["Enterprise Tech Buyer", "SMB Growth Marketer", "Power End-User"])}

Return simulated reactions in JSON format:
{
  "conceptEvaluation": "Brief overarching sentiment",
  "personaReactions": [
    {
      "personaName": "Persona title",
      "sentimentScore": 82,
      "adoptionLikelihood": "High" | "Medium" | "Low",
      "primaryObjection": "Main friction or worry",
      "compellingValueProp": "What resonates most strongly",
      "simulatedQuote": "First person quote reacting to the feature",
      "conversionProbabilityPercent": 74
    }
  ],
  "mitigationAdvice": "Top 2 adjustments to maximize adoption across all personas"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.5,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, simulation: parsed });
  } catch (error: any) {
    console.error("AI Persona Simulation Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to run persona simulation",
    });
  }
});

// Setup Vite middleware in dev or static serving in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Analytics Platform Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
