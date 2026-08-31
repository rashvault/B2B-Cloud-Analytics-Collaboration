export type IndustryPresetKey = "saas_b2b" | "ecommerce_dtc" | "mobile_gaming" | "fintech_neobank";

export type DateRangeKey = "7d" | "30d" | "90d" | "180d" | "ytd";

export type UserSegmentKey = "all" | "enterprise" | "self_serve" | "mobile" | "desktop" | "organic" | "paid";

export type AttributionModelType = "first_touch" | "last_touch" | "linear" | "time_decay" | "data_driven";

export type ExperimentStatus = "running" | "concluded" | "draft" | "scheduled";

// Engagement Data Types
export interface CohortRow {
  cohortDate: string; // e.g. "Week 1 (Aug 1)"
  cohortSize: number;
  retentionRates: number[]; // [100, 68, 52, 44, 38, 35, 33, 31] %
}

export interface FunnelStep {
  stepNumber: number;
  name: string;
  visitors: number;
  conversionRateFromStart: number; // %
  stepConversionRate: number; // %
  dropoffRate: number; // %
  avgDurationMinutes: number;
}

export interface FeatureMetric {
  id: string;
  name: string;
  category: "Core" | "Growth" | "Advanced" | "Experimental";
  adoptionRate: number; // % of active users
  weeklyFrequency: number; // times used per user/week
  satisfactionScore: number; // 0 - 100
  growthRatePercent: number; // % lift vs prior period
  quadrant: "Champion" | "Habitual" | "Specialized" | "At Risk";
}

export interface UserEngagementMetrics {
  dau: number;
  mau: number;
  stickinessRatio: number; // DAU/MAU %
  avgSessionDurationMin: number;
  retentionDay30: number;
  churnRatePercent: number;
  activeUsersTrend: {
    date: string;
    dau: number;
    wau: number;
    mau: number;
    newUsers: number;
    churnedUsers: number;
  }[];
  cohorts: CohortRow[];
  funnel: FunnelStep[];
  features: FeatureMetric[];
  sessionDepthBuckets: {
    durationBucket: string;
    userCount: number;
    percentage: number;
  }[];
}

// Campaign ROI Types
export interface CampaignChannel {
  id: string;
  name: string;
  category: "Paid Search" | "Paid Social" | "Organic / SEO" | "Referral / Influencer" | "Email / Lifecycle" | "Events & B2B";
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number; // %
  cpc: number; // $
  signups: number;
  conversions: number;
  revenue: number;
  cac: number; // $
  roas: number; // x (Revenue / Spend)
  ltvEstimate: number; // $
  paybackMonths: number;
  firstTouchShare: number; // %
  lastTouchShare: number; // %
  linearShare: number; // %
  timeDecayShare: number; // %
  dataDrivenShare: number; // %
}

export interface CampaignRoiMetrics {
  totalSpend: number;
  totalRevenue: number;
  blendedRoas: number;
  blendedCac: number;
  totalConversions: number;
  avgLtv: number;
  ltvCacRatio: number;
  channels: CampaignChannel[];
  historicalTrend: {
    date: string;
    spend: number;
    revenue: number;
    conversions: number;
    roas: number;
    cac: number;
  }[];
  ltvProgressionMonths: {
    month: string;
    cohortLtv: number;
    cacThreshold: number;
    grossMarginLtv: number;
  }[];
}

// Experimentation Types
export interface ExperimentVariant {
  id: string;
  name: string;
  isControl: boolean;
  trafficAllocationPercent: number;
  sampleSize: number;
  conversions: number;
  conversionRate: number; // %
  relativeLift: number; // % vs control
  confidenceInterval: [number, number]; // [min, max] %
  pValue: number;
  probabilityToBeatControl: number; // %
  bounceRatePercent: number;
  avgOrderValue?: number;
}

export interface Experiment {
  id: string;
  title: string;
  hypothesis: string;
  category: "Pricing & Checkout" | "Onboarding" | "Landing Page" | "Feature Flow" | "Email Campaign";
  status: ExperimentStatus;
  startDate: string;
  endDate?: string;
  targetMetric: string;
  guardrailMetric: string;
  confidenceThreshold: number; // e.g. 95%
  statisticalPower: number; // e.g. 80%
  sampleSizeTotal: number;
  daysRunning: number;
  winnerVariantId?: string;
  variants: ExperimentVariant[];
  dailyTimeline: {
    day: number;
    date: string;
    controlRate: number;
    treatmentRates: Record<string, number>;
    cumulativeSampleSize: number;
    pValueTrajectory: number;
  }[];
  notes?: string;
}

export interface SampleSizeCalculatorState {
  baselineConversionRate: number; // e.g. 3.5%
  minimumDetectableEffect: number; // e.g. 10% relative
  confidenceLevel: number; // 90%, 95%, 99%
  statisticalPower: number; // 80%, 90%
  dailyTraffic: number; // e.g. 5000 visitors
  numberOfVariants: number; // e.g. 2
}

export interface FeatureFlagRollout {
  id: string;
  name: string;
  description: string;
  key: string;
  enabled: boolean;
  rolloutPercentage: number;
  canaryEnvironment: "Production" | "Staging" | "Beta Ring";
  errorRate: number; // %
  latencyP95Ms: number;
  impactOnConversionPercent: number;
  healthStatus: "healthy" | "degraded" | "critical";
}

// Full Platform Data State
export interface MarketAnalyticsData {
  industryPreset: IndustryPresetKey;
  industryName: string;
  description: string;
  engagement: UserEngagementMetrics;
  campaigns: CampaignRoiMetrics;
  experiments: Experiment[];
  featureFlags: FeatureFlagRollout[];
  anomalies: AnomalyItem[];
}

export interface AnomalyItem {
  id: string;
  metricName: string;
  severity: "High" | "Medium" | "Low";
  currentValue: string;
  expectedValue: string;
  deviationPercent: string;
  detectedAt: string;
  category: "Engagement" | "Campaign" | "Experiment";
  description: string;
}
