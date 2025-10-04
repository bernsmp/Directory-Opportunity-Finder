// Step 2: Research Market Opportunities

import axios from 'axios';
import {
  KeywordData,
  DomainAvailability,
  SEOCompetition,
  MarketTrends,
  NicheResearch
} from './types';

export interface ResearchMarketParams {
  subNiches: string[];
  keywords?: string[];
  domainExtensions?: string[];
}

// Helper functions
async function checkDomainAvailability(domain: string): Promise<DomainAvailability> {
  try {
    const response = await axios.get(`https://api.domainsdb.info/v1/domains/search`, {
      params: {
        domain: domain,
        zone: domain.split('.').pop()
      }
    });

    return {
      domain,
      available: !response.data.domains || response.data.domains.length === 0,
      registrar: response.data.domains?.[0]?.registrar || null
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      domain,
      available: null,
      registrar: null,
      error: message
    };
  }
}

async function getSearchVolume(keyword: string): Promise<KeywordData> {
  try {
    // Mock data for demo - in production, use DataForSEO or similar API
    const baseVolume = Math.floor(Math.random() * 10000) + 100;
    const competition = ['LOW', 'MEDIUM', 'HIGH'][Math.floor(Math.random() * 3)] as 'LOW' | 'MEDIUM' | 'HIGH';
    const cpc = parseFloat((Math.random() * 5 + 0.1).toFixed(2));

    return {
      keyword,
      searchVolume: baseVolume,
      competition,
      cpc,
      trend: Math.random() > 0.5 ? 'increasing' : 'stable'
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      keyword,
      searchVolume: null,
      competition: 'MEDIUM',
      cpc: 0,
      trend: 'stable',
      error: message
    };
  }
}

async function analyzeSEOCompetition(keyword: string): Promise<SEOCompetition> {
  try {
    // Mock SEO competition analysis
    const competitorCount = Math.floor(Math.random() * 50) + 10;
    const avgDomainAuthority = Math.floor(Math.random() * 40) + 20;
    const topResults = [];

    for (let i = 0; i < 5; i++) {
      topResults.push({
        position: i + 1,
        domain: `example${i + 1}.com`,
        domainAuthority: Math.floor(Math.random() * 100),
        backlinks: Math.floor(Math.random() * 10000),
        isDirectory: Math.random() > 0.7
      });
    }

    return {
      keyword,
      competitorCount,
      avgDomainAuthority,
      difficulty: avgDomainAuthority > 50 ? 'HIGH' : avgDomainAuthority > 30 ? 'MEDIUM' : 'LOW',
      topResults
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      keyword,
      competitorCount: 0,
      avgDomainAuthority: 0,
      difficulty: 'MEDIUM',
      topResults: [],
      error: message
    };
  }
}

async function getMarketTrends(niche: string): Promise<MarketTrends> {
  try {
    // Mock Google Trends-like data
    const trendData = [];
    const currentDate = new Date();

    for (let i = 12; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      trendData.push({
        date: date.toISOString().slice(0, 7),
        interest: Math.floor(Math.random() * 100) + 1
      });
    }

    const avgInterest = trendData.reduce((sum, item) => sum + item.interest, 0) / trendData.length;
    const recentTrend = trendData.slice(-3).reduce((sum, item) => sum + item.interest, 0) / 3;

    return {
      niche,
      trendData,
      avgInterest: Math.round(avgInterest),
      trend: recentTrend > avgInterest ? 'growing' : recentTrend < avgInterest * 0.9 ? 'declining' : 'stable',
      seasonality: Math.random() > 0.7
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      niche,
      trendData: [],
      avgInterest: 0,
      trend: 'stable',
      seasonality: false,
      error: message
    };
  }
}

function generateDomainVariations(
  niche: string,
  keywords: string[],
  domainExtensions: string[]
): string[] {
  const variations: string[] = [];
  const cleanNiche = niche.toLowerCase().replace(/[^a-z0-9]/g, '');

  keywords.forEach(keyword => {
    const cleanKeyword = keyword.toLowerCase().replace(/[^a-z0-9]/g, '');

    domainExtensions.forEach(ext => {
      variations.push(`${cleanNiche}${cleanKeyword}${ext}`);
      variations.push(`${cleanKeyword}${cleanNiche}${ext}`);
      variations.push(`${cleanNiche}-${cleanKeyword}${ext}`);
      variations.push(`find${cleanNiche}${ext}`);
      variations.push(`${cleanNiche}hub${ext}`);
    });
  });

  return [...new Set(variations)].slice(0, 20); // Limit to 20 variations
}

function calculateOpportunityScore(data: NicheResearch): number {
  let score = 0;

  // Search volume factor (0-40 points)
  const avgSearchVolume = data.keywordData.reduce((sum, k) => sum + (k.searchVolume || 0), 0) / data.keywordData.length;
  score += Math.min(avgSearchVolume / 100, 40);

  // Competition factor (0-30 points) - lower competition is better
  const avgCompetition = data.seoCompetition.reduce((sum, c) => {
    const difficultyScore = c.difficulty === 'LOW' ? 30 : c.difficulty === 'MEDIUM' ? 15 : 5;
    return sum + difficultyScore;
  }, 0) / data.seoCompetition.length;
  score += avgCompetition;

  // Domain availability factor (0-20 points)
  const availableDomains = data.domainAvailability.filter(d => d.available).length;
  score += Math.min(availableDomains * 2, 20);

  // Trend factor (0-10 points)
  if (data.marketTrends.trend === 'growing') score += 10;
  else if (data.marketTrends.trend === 'stable') score += 5;

  return Math.round(score);
}

export async function researchMarketOpportunities(
  params: ResearchMarketParams
): Promise<NicheResearch[]> {
  const {
    subNiches,
    keywords = ['directory', 'list', 'finder', 'search', 'database'],
    domainExtensions = ['.com', '.net', '.org', '.io']
  } = params;

  const results: NicheResearch[] = [];

  for (const subNiche of subNiches) {
    // Generate keyword variations
    const keywordVariations = keywords.map(keyword => `${subNiche} ${keyword}`);
    keywordVariations.push(subNiche);

    // Gather search volume data
    const keywordData: KeywordData[] = [];
    for (const keyword of keywordVariations) {
      const volumeData = await getSearchVolume(keyword);
      keywordData.push(volumeData);
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Check domain availability
    const domainVariations = generateDomainVariations(subNiche, keywords, domainExtensions);
    const domainAvailability: DomainAvailability[] = [];
    for (const domain of domainVariations.slice(0, 10)) {
      const availability = await checkDomainAvailability(domain);
      domainAvailability.push(availability);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Analyze SEO competition
    const seoCompetition: SEOCompetition[] = [];
    for (const keyword of keywordVariations.slice(0, 5)) {
      const competition = await analyzeSEOCompetition(keyword);
      seoCompetition.push(competition);
      await new Promise(resolve => setTimeout(resolve, 150));
    }

    // Get market trends
    const marketTrends = await getMarketTrends(subNiche);

    // Compile results
    const nicheData: NicheResearch = {
      subNiche,
      keywordData,
      domainAvailability,
      seoCompetition,
      marketTrends,
      opportunityScore: 0, // Will be calculated next
      researchedAt: new Date().toISOString()
    };

    // Calculate opportunity score
    nicheData.opportunityScore = calculateOpportunityScore(nicheData);

    results.push(nicheData);
  }

  // Sort by opportunity score
  results.sort((a, b) => b.opportunityScore - a.opportunityScore);

  return results;
}
