// Main analyzer orchestrator - combines all steps

import { generateSubNiches } from './generateNiches';
import { researchMarketOpportunities } from './researchMarket';
import { scoreOpportunities } from './scoreOpportunities';
import { formatHTMLResponse } from './formatHTML';
import type { AnalysisResults } from './types';
import type { AIProvider } from './aiProvider';

export interface AnalyzeParams {
  category: string;
  targetCount?: number;
  topN?: number;
  provider?: AIProvider;
  model?: string;
}

export interface AnalyzeResult {
  html: string;
  data: AnalysisResults;
}

/**
 * Main function that orchestrates the entire directory opportunity analysis
 * Can be called from API routes or embedded in other applications
 */
export async function analyzeDirectoryOpportunities(
  params: AnalyzeParams
): Promise<AnalyzeResult> {
  const { category, targetCount = 20, topN = 10, provider, model } = params;

  // Step 1: Generate sub-niches
  console.log(`Step 1: Generating ${targetCount} sub-niches for "${category}"...`);
  const nicheResults = await generateSubNiches({ category, targetCount, provider, model });

  // Step 2: Research market opportunities (using top sub-niches)
  const nicheNames = nicheResults.sub_niches.map(n => n.name);
  console.log(`Step 2: Researching ${nicheNames.length} sub-niches...`);
  const researchResults = await researchMarketOpportunities({
    subNiches: nicheNames
  });

  // Step 3: Score and analyze opportunities
  console.log(`Step 3: Scoring and analyzing top ${topN} opportunities...`);
  const analysisResults = await scoreOpportunities({
    researchResults,
    topN,
    provider,
    model
  });

  // Step 4: Format as HTML
  console.log('Step 4: Formatting results as HTML...');
  const html = formatHTMLResponse(
    analysisResults,
    `Directory Opportunities: ${category}`
  );

  return {
    html,
    data: analysisResults
  };
}

// Re-export all types and individual functions for flexibility
export * from './types';
export { generateSubNiches } from './generateNiches';
export { researchMarketOpportunities } from './researchMarket';
export { scoreOpportunities } from './scoreOpportunities';
export { formatHTMLResponse } from './formatHTML';
