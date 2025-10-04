// Core types for the directory opportunity analyzer

export interface SubNiche {
  id: number;
  name: string;
  description: string;
  target_audience: string;
  market_potential: 'High' | 'Medium' | 'Low';
  competition_level: 'High' | 'Medium' | 'Low';
  category_source: string;
  generated_at: string;
}

export interface KeywordData {
  keyword: string;
  searchVolume: number | null;
  competition: 'LOW' | 'MEDIUM' | 'HIGH';
  cpc: number;
  trend: 'increasing' | 'stable' | 'declining';
  error?: string;
}

export interface DomainAvailability {
  domain: string;
  available: boolean | null;
  registrar: string | null;
  error?: string;
}

export interface SEOCompetition {
  keyword: string;
  competitorCount: number;
  avgDomainAuthority: number;
  difficulty: 'LOW' | 'MEDIUM' | 'HIGH';
  topResults: Array<{
    position: number;
    domain: string;
    domainAuthority: number;
    backlinks: number;
    isDirectory: boolean;
  }>;
  error?: string;
}

export interface MarketTrends {
  niche: string;
  trendData: Array<{
    date: string;
    interest: number;
  }>;
  avgInterest: number;
  trend: 'growing' | 'stable' | 'declining';
  seasonality: boolean;
  error?: string;
}

export interface NicheResearch {
  subNiche: string;
  keywordData: KeywordData[];
  domainAvailability: DomainAvailability[];
  seoCompetition: SEOCompetition[];
  marketTrends: MarketTrends;
  opportunityScore: number;
  researchedAt: string;
}

export interface OpportunityScore {
  domain: string;
  subNiche: string;
  searchVolume: number;
  competition: number;
  domainQuality: number;
  trends: number;
  monetization: number;
  score: number;
  tier: 'Top Tier' | 'Solid' | 'Interesting but Riskier' | 'Low Priority';
  analysis?: string;
}

export interface AnalysisResults {
  summary: {
    totalOpportunities: number;
    averageScore: number;
    tierDistribution: {
      topTier: number;
      solid: number;
      risky: number;
      lowPriority: number;
    };
  };
  scoringAlgorithm: {
    searchVolume: string;
    competition: string;
    domainQuality: string;
    trends: string;
    monetization: string;
    total: string;
  };
  tierDefinitions: {
    'Top Tier': string;
    'Solid': string;
    'Interesting but Riskier': string;
    'Low Priority': string;
  };
  tiers: {
    'Top Tier': OpportunityScore[];
    'Solid': OpportunityScore[];
    'Interesting but Riskier': OpportunityScore[];
    'Low Priority': OpportunityScore[];
  };
  allOpportunities: OpportunityScore[];
}
