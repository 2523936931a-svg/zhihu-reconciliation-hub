export type VerdictType = 'verified' | 'exaggerated' | 'disputed' | 'hidden_flaw';

export interface Citation {
  title: string;
  author: string;
  authorBadgeText?: string;
  authorityLevel: string;
  voteUpCount: number;
  url: string;
  excerpt: string;
  topComments?: string[];
}

export interface RawSourceItem {
  title: string;
  url: string;
  author: string;
  authorBadgeText?: string;
  authorityLevel: string;
  voteUpCount: number;
  commentCount: number;
  excerpt: string;
  topComments?: string[];
}

export interface MatrixItem {
  dimension: string;
  officialClaim: string;
  zhihuReality: string;
  verdict: VerdictType;
  evidenceCount: number;
  citations: Citation[];
}

export interface RadarScore {
  dimension: string;
  officialScore: number;
  zhihuScore: number;
}

export interface AlternativeItem {
  name: string;
  reason: string;
}

export interface TrustFactor {
  name: string;
  score: number;
  weight: string;
  explanation: string;
}

export interface TrustAnalysis {
  overallTrustScore: number;
  computedHypeIndex: number;
  shillWarningCount: number;
  inversionCount: number;
  formulaSummary: string;
  factors: TrustFactor[];
}

export interface TribunalRound {
  round: number;
  topic: string;
  verdict: VerdictType;
  advocate: { role: string; statement: string };
  challenger: { role: string; statement: string; citation?: Citation | null };
  judge: { role: string; ruling: string };
}

export interface TcoSlider {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface TcoModel {
  title: string;
  subtitle: string;
  unit: string;
  basePriceLabel: string;
  basePrice: number;
  compareMode?: boolean;
  sliders: TcoSlider[];
  itemsTemplate: Array<{ name: string; formula: string }>;
}

export interface CrossLingualInsights {
  enabled: boolean;
  englishSourceCount?: number;
  bilingualKeywords?: string[];
  overseasBaseline?: string;
  localRealityGap?: string;
}

export interface ReconciliationReport {
  query: string;
  category: string;
  isComparison?: boolean;
  entityA?: string;
  entityB?: string;
  mode: 'live' | 'live_zhida' | 'live_no_llm' | 'demo';
  generatedAt: string;
  notice?: string;
  overview: {
    verdictScore: number;
    hypeGapIndex: number;
    verdictBadge: string;
    summary: string;
  };
  radarScores: RadarScore[];
  reconciliationMatrix: MatrixItem[];
  pitfalls: {
    knownFlaws: string[];
    marketingHypes: string[];
    suitableFor: string[];
    notSuitableFor: string[];
  };
  alternatives: AlternativeItem[];
  followupPresets?: string[];
  rawSources?: {
    globalSources: RawSourceItem[];
    zhihuSources: RawSourceItem[];
  };
  trustAnalysis?: TrustAnalysis;
  crossLingualInsights?: CrossLingualInsights;
  tribunalRounds?: TribunalRound[];
  tcoModel?: TcoModel;
}

export interface HotTopic {
  id: string;
  title: string;
  category: string;
  heat: string;
  query: string;
  tag: string;
  url?: string;
  summary?: string;
}

export interface QuotaItem {
  APIID: string;
  APIName: string;
  TotalQuota: number;
  TotalUsed: number;
  RemainingQuota: number;
}

export interface PresetCategory {
  id: string;
  label: string;
  items: string[];
}

export interface FollowUpEntry {
  question: string;
  answer: string;
  mode?: string;
}

export interface XRayDemoPage {
  id: string;
  siteName: string;
  url: string;
  claims: string[];
}

export interface XRayAnnotation {
  claimText: string;
  verdict: VerdictType;
  dimension: string;
  zhihuCounter: string;
  evidenceCount: number;
  author: string;
  voteUpCount: number;
  topComment?: string;
}

export interface XRayResult {
  matchedQuery: string;
  category: string;
  verdictScore: number;
  hypeGapIndex: number;
  verdictBadge: string;
  trustAnalysis?: TrustAnalysis;
  knownFlaws: string[];
  annotations: XRayAnnotation[];
}
