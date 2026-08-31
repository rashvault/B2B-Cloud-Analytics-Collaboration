/**
 * Statistical calculations for A/B Testing, Experimentation & Attribution
 */

// Standard normal cumulative distribution function (CDF)
export function standardNormalCdf(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.sqrt(2.0);

  const t = 1.0 / (1.0 + p * absX);
  const y =
    1.0 -
    ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);

  return 0.5 * (1.0 + sign * y);
}

// Inverse standard normal (probit) function
export function standardNormalInverse(p: number): number {
  if (p <= 0 || p >= 1) return 0;
  // Rational approximation by Abramowitz and Stegun
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
    1.38357751867269e2, -3.066479806614716e1, 2.506628277459239e0,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
    6.680131188771972e1, -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0,
    -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0,
  ];
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0,
    3.754408661907416e0,
  ];

  const q = p < 0.5 ? p : 1 - p;
  let r: number;
  let x: number;

  if (q > 0.02425) {
    const u = q - 0.5;
    const r2 = u * u;
    x =
      (u *
        (((((a[0] * r2 + a[1]) * r2 + a[2]) * r2 + a[3]) * r2 + a[4]) * r2 +
          a[5])) /
      (((((b[0] * r2 + b[1]) * r2 + b[2]) * r2 + b[3]) * r2 + b[4]) * r2 + 1);
  } else {
    r = Math.sqrt(-2 * Math.log(q));
    x =
      (((((c[0] * r + c[1]) * r + c[2]) * r + c[3]) * r + c[4]) * r + c[5]) /
      ((((d[0] * r + d[1]) * r + d[2]) * r + d[3]) * r + 1);
    if (p < 0.5) x = -x;
  }
  return x;
}

// Two-sample Z-test for proportions
export interface ZTestResult {
  controlRate: number; // e.g. 0.05
  treatmentRate: number; // e.g. 0.06
  relativeLift: number; // e.g. 20 (%)
  absoluteDifference: number; // e.g. 0.01
  standardError: number;
  zScore: number;
  pValue: number;
  isSignificant: boolean;
  confidenceInterval: [number, number]; // [lower, upper] in %
  bayesProbabilityToBeatControl: number; // %
}

export function calculateZTest(
  controlConversions: number,
  controlSample: number,
  treatmentConversions: number,
  treatmentSample: number,
  confidenceLevel: number = 0.95
): ZTestResult {
  if (controlSample <= 0 || treatmentSample <= 0) {
    return {
      controlRate: 0,
      treatmentRate: 0,
      relativeLift: 0,
      absoluteDifference: 0,
      standardError: 0,
      zScore: 0,
      pValue: 1,
      isSignificant: false,
      confidenceInterval: [0, 0],
      bayesProbabilityToBeatControl: 50,
    };
  }

  const pC = controlConversions / controlSample;
  const pT = treatmentConversions / treatmentSample;
  const diff = pT - pC;
  const relLift = pC > 0 ? (diff / pC) * 100 : 0;

  // Pooled probability for standard error under null hypothesis
  const pPooled = (controlConversions + treatmentConversions) / (controlSample + treatmentSample);
  const sePooled = Math.sqrt(pPooled * (1 - pPooled) * (1 / controlSample + 1 / treatmentSample));

  // Standard error for confidence interval (unpooled)
  const seUnpooled = Math.sqrt((pC * (1 - pC)) / controlSample + (pT * (1 - pT)) / treatmentSample);

  const zScore = sePooled > 0 ? diff / sePooled : 0;
  // Two-tailed p-value
  const pValue = 2 * (1 - standardNormalCdf(Math.abs(zScore)));

  // Critical value for desired confidence level
  const alpha = 1 - confidenceLevel;
  const zCrit = Math.abs(standardNormalInverse(1 - alpha / 2));

  // Confidence Interval on relative lift
  const seRel = pC > 0 ? (seUnpooled / pC) * 100 : 0;
  const ciLower = relLift - zCrit * seRel;
  const ciUpper = relLift + zCrit * seRel;

  // Bayesian probability approximation (Normal approximation of Beta posterior)
  const bayesProb = standardNormalCdf((pT - pC) / Math.max(seUnpooled, 0.00001)) * 100;

  return {
    controlRate: pC * 100,
    treatmentRate: pT * 100,
    relativeLift: Number(relLift.toFixed(2)),
    absoluteDifference: Number((diff * 100).toFixed(3)),
    standardError: Number(sePooled.toFixed(5)),
    zScore: Number(zScore.toFixed(3)),
    pValue: Number(pValue.toFixed(4)),
    isSignificant: pValue < alpha,
    confidenceInterval: [Number(ciLower.toFixed(2)), Number(ciUpper.toFixed(2))],
    bayesProbabilityToBeatControl: Number(bayesProb.toFixed(1)),
  };
}

// Sample size calculator formula for A/B tests
export interface SampleSizeCalculation {
  sampleSizePerVariant: number;
  totalSampleSize: number;
  estimatedDaysNeeded: number;
  zAlpha: number;
  zBeta: number;
}

export function calculateRequiredSampleSize(
  baselineConversionRatePercent: number,
  mdePercent: number, // Relative Minimum Detectable Effect (e.g. 10%)
  confidenceLevelPercent: number = 95,
  powerPercent: number = 80,
  dailyTraffic: number = 2000,
  numberOfVariants: number = 2
): SampleSizeCalculation {
  const p = Math.max(0.0001, Math.min(0.9999, baselineConversionRatePercent / 100));
  const relativeMde = Math.max(0.001, mdePercent / 100);
  const delta = p * relativeMde;
  const p2 = p + delta;

  const alpha = (100 - confidenceLevelPercent) / 100;
  const beta = (100 - powerPercent) / 100;

  const zAlpha = Math.abs(standardNormalInverse(1 - alpha / 2));
  const zBeta = Math.abs(standardNormalInverse(1 - beta));

  const variance1 = p * (1 - p);
  const variance2 = p2 * (1 - p2);

  // Evan Miller / Fleiss sample size formula
  const numerator = Math.pow(zAlpha * Math.sqrt(2 * variance1) + zBeta * Math.sqrt(variance1 + variance2), 2);
  const denominator = Math.pow(delta, 2);

  const nPerVariant = Math.ceil(numerator / denominator);
  const total = nPerVariant * numberOfVariants;
  const days = dailyTraffic > 0 ? Math.ceil(total / dailyTraffic) : 0;

  return {
    sampleSizePerVariant: nPerVariant,
    totalSampleSize: total,
    estimatedDaysNeeded: Math.max(1, days),
    zAlpha: Number(zAlpha.toFixed(2)),
    zBeta: Number(zBeta.toFixed(2)),
  };
}

// Attribution recalculation helper
export function recalculateAttributionMetrics(
  channels: any[],
  model: "first_touch" | "last_touch" | "linear" | "time_decay" | "data_driven",
  totalConversions: number,
  totalRevenue: number
) {
  return channels.map((ch) => {
    let weight = 0.2;
    if (model === "first_touch") weight = ch.firstTouchShare / 100;
    else if (model === "last_touch") weight = ch.lastTouchShare / 100;
    else if (model === "linear") weight = ch.linearShare / 100;
    else if (model === "time_decay") weight = ch.timeDecayShare / 100;
    else if (model === "data_driven") weight = ch.dataDrivenShare / 100;

    const attributedConversions = Math.round(totalConversions * weight);
    const attributedRevenue = Math.round(totalRevenue * weight);
    const cac = attributedConversions > 0 ? Math.round(ch.spend / attributedConversions) : 0;
    const roas = ch.spend > 0 ? Number((attributedRevenue / ch.spend).toFixed(2)) : 0;

    return {
      ...ch,
      conversions: attributedConversions,
      revenue: attributedRevenue,
      cac,
      roas,
    };
  });
}
