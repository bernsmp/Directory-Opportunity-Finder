// Step 3: Calculate Opportunity Scores and Generate Analysis

import { OpportunityScore, AnalysisResults, NicheResearch } from './types';
import { getAICompletion, AIProvider } from './aiProvider';

export interface ScoreOpportunitiesParams {
  researchResults: NicheResearch[];
  topN?: number;
  provider?: AIProvider;
  model?: string;
}

function convertResearchToOpportunityInput(research: NicheResearch) {
  // Convert research data to scoring inputs (1-10 scale)
  const avgSearchVolume = research.keywordData.reduce((sum, k) => sum + (k.searchVolume || 0), 0) / research.keywordData.length;
  const searchVolumeScore = Math.min(Math.round(avgSearchVolume / 1000), 10);

  const avgCompetition = research.seoCompetition.reduce((sum, c) => {
    const score = c.difficulty === 'LOW' ? 8 : c.difficulty === 'MEDIUM' ? 5 : 2;
    return sum + score;
  }, 0) / research.seoCompetition.length;
  const competitionScore = Math.round(avgCompetition);

  const availableDomains = research.domainAvailability.filter(d => d.available).length;
  const domainQualityScore = Math.min(Math.round(availableDomains / 2), 10);

  const trendsScore = research.marketTrends.trend === 'growing' ? 9 : research.marketTrends.trend === 'stable' ? 6 : 3;

  // Check for monetization keywords
  const nicheLC = research.subNiche.toLowerCase();
  const monetizationScore = (
    nicheLC.includes('luxury') ||
    nicheLC.includes('premium') ||
    nicheLC.includes('service')
  ) ? 8 : 5;

  // Find best available domain
  const bestDomain = research.domainAvailability.find(d => d.available)?.domain ||
                     `${research.subNiche.toLowerCase().replace(/[^a-z0-9]/g, '')}directory.com`;

  return {
    domain: bestDomain,
    subNiche: research.subNiche,
    searchVolume: searchVolumeScore,
    competition: competitionScore,
    domainQuality: domainQualityScore,
    trends: trendsScore,
    monetization: monetizationScore
  };
}

function calculateScore(data: Omit<OpportunityScore, 'score' | 'tier' | 'analysis'>): number {
  const score = (
    (data.searchVolume * 3) +
    (data.competition * 3) +
    (data.domainQuality * 2) +
    (data.trends * 1) +
    (data.monetization * 1)
  ) / 10; // Normalize to 0-10 scale

  return parseFloat(score.toFixed(2));
}

function assignTier(score: number): OpportunityScore['tier'] {
  if (score >= 8.5) return 'Top Tier';
  if (score >= 7.0) return 'Solid';
  if (score >= 5.5) return 'Interesting but Riskier';
  return 'Low Priority';
}

async function generateAnalysis(
  opp: OpportunityScore,
  provider?: AIProvider,
  model?: string
): Promise<string> {
  const prompt = `Analyze this domain opportunity and provide detailed insights:

Domain: ${opp.domain}
Niche: ${opp.subNiche}
Score: ${opp.score}/10 (${opp.tier})
Search Volume: ${opp.searchVolume}/10
Competition: ${opp.competition}/10
Domain Quality: ${opp.domainQuality}/10
Trends: ${opp.trends}/10
Monetization: ${opp.monetization}/10

Please provide analysis for:
1. Market Demand Assessment
2. Competition Analysis
3. Revenue Potential
4. Launch Strategy Recommendations
5. 3-5 Alternative Domain Suggestions

Format your response as structured sections with clear headings.`;

  try {
    const response = await getAICompletion({
      provider,
      model,
      messages: [
        { role: 'system', content: 'You are an expert domain and business opportunity analyst. Provide detailed, actionable insights based on the provided metrics.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      maxTokens: 1000,
    });

    return response.content || 'Analysis generation failed';
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return `Analysis generation failed: ${message}`;
  }
}

export async function scoreOpportunities(
  params: ScoreOpportunitiesParams
): Promise<AnalysisResults> {
  const { researchResults, topN = 10, provider, model } = params;

  // Take top N research results
  const topResearch = researchResults.slice(0, topN);

  // Convert to opportunity format and calculate scores
  const opportunities: OpportunityScore[] = topResearch.map(research => {
    const oppData = convertResearchToOpportunityInput(research);
    const score = calculateScore(oppData);
    const tier = assignTier(score);

    return {
      ...oppData,
      score,
      tier
    };
  });

  // Sort by score descending
  opportunities.sort((a, b) => b.score - a.score);

  // Generate AI analysis for each opportunity
  const analysisPromises = opportunities.map(async (opp) => {
    const analysis = await generateAnalysis(opp, provider, model);
    return {
      ...opp,
      analysis
    };
  });

  const detailedResults = await Promise.all(analysisPromises);

  // Group by tiers
  const tiers = {
    'Top Tier': detailedResults.filter(opp => opp.tier === 'Top Tier'),
    'Solid': detailedResults.filter(opp => opp.tier === 'Solid'),
    'Interesting but Riskier': detailedResults.filter(opp => opp.tier === 'Interesting but Riskier'),
    'Low Priority': detailedResults.filter(opp => opp.tier === 'Low Priority')
  };

  // Generate summary
  const summary = {
    totalOpportunities: detailedResults.length,
    averageScore: parseFloat(
      (detailedResults.reduce((sum, opp) => sum + opp.score, 0) / detailedResults.length).toFixed(2)
    ),
    tierDistribution: {
      topTier: tiers['Top Tier'].length,
      solid: tiers['Solid'].length,
      risky: tiers['Interesting but Riskier'].length,
      lowPriority: tiers['Low Priority'].length
    }
  };

  return {
    summary,
    scoringAlgorithm: {
      searchVolume: '3 points',
      competition: '3 points',
      domainQuality: '2 points',
      trends: '1 point',
      monetization: '1 point',
      total: '10 points'
    },
    tierDefinitions: {
      'Top Tier': '8.5+ points',
      'Solid': '7.0-8.4 points',
      'Interesting but Riskier': '5.5-6.9 points',
      'Low Priority': 'Below 5.5 points'
    },
    tiers,
    allOpportunities: detailedResults
  };
}
