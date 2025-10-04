// Step 1: Generate Sub-Niches using AI

import { SubNiche } from './types';
import { getAICompletion, AIProvider } from './aiProvider';

export interface GenerateNichesParams {
  category: string;
  targetCount?: number;
  provider?: AIProvider;
  model?: string;
}

export interface GenerateNichesResult {
  category: string;
  total_sub_niches: number;
  high_potential_count: number;
  low_competition_count: number;
  analysis_date: string;
  sub_niches: SubNiche[];
  summary_stats: {
    high_market_potential: number;
    medium_market_potential: number;
    low_market_potential: number;
    high_competition: number;
    medium_competition: number;
    low_competition: number;
  };
}

export async function generateSubNiches(
  params: GenerateNichesParams
): Promise<GenerateNichesResult> {
  const {
    category,
    targetCount = 20,
    provider,
    model
  } = params;

  const prompt = `You are a market research expert specializing in directory and business opportunity analysis.

Analyze the category "${category}" and generate exactly ${targetCount} specific, actionable sub-niches that would be valuable for directory opportunity analysis.

For each sub-niche, consider:
- Market size potential
- Business directory opportunities
- Specific target audience
- Commercial viability
- Search volume potential

Format your response as a JSON array where each sub-niche is an object with:
- "name": The sub-niche name
- "description": Brief description of the market opportunity
- "target_audience": Primary target demographic
- "market_potential": Assessment (High/Medium/Low)
- "competition_level": Competition assessment (High/Medium/Low)

Ensure sub-niches are:
1. Specific enough to target effectively
2. Different from each other
3. Commercially viable
4. Searchable online
5. Suitable for directory listings

Return only the JSON array, no other text.`;

  const response = await getAICompletion({
    provider,
    model,
    messages: [
      { role: 'system', content: 'You are a market research expert. Always respond with valid JSON only.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.7,
    maxTokens: 2000,
  });

  const generatedContent = response.content.trim();

  // Parse the JSON response
  let subNiches;
  try {
    subNiches = JSON.parse(generatedContent);
  } catch {
    // If JSON parsing fails, try to extract JSON from the response
    const jsonMatch = generatedContent.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      subNiches = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error('Failed to parse AI response as JSON');
    }
  }

  // Validate and structure the results
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const processedSubNiches: SubNiche[] = subNiches.map((niche: any, index: number) => ({
    id: index + 1,
    name: niche.name || `Sub-niche ${index + 1}`,
    description: niche.description || '',
    target_audience: niche.target_audience || '',
    market_potential: niche.market_potential || 'Medium',
    competition_level: niche.competition_level || 'Medium',
    category_source: category,
    generated_at: new Date().toISOString()
  }));

  // Generate analysis summary
  const highPotential = processedSubNiches.filter(n => n.market_potential === 'High').length;
  const lowCompetition = processedSubNiches.filter(n => n.competition_level === 'Low').length;

  return {
    category,
    total_sub_niches: processedSubNiches.length,
    high_potential_count: highPotential,
    low_competition_count: lowCompetition,
    analysis_date: new Date().toISOString(),
    sub_niches: processedSubNiches,
    summary_stats: {
      high_market_potential: highPotential,
      medium_market_potential: processedSubNiches.filter(n => n.market_potential === 'Medium').length,
      low_market_potential: processedSubNiches.filter(n => n.market_potential === 'Low').length,
      high_competition: processedSubNiches.filter(n => n.competition_level === 'High').length,
      medium_competition: processedSubNiches.filter(n => n.competition_level === 'Medium').length,
      low_competition: lowCompetition
    }
  };
}
