// Step 4: Format Analysis Results as HTML

import { AnalysisResults } from './types';

function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

function formatAnalysisText(analysis: string): string {
  // Split by common headings and format
  const lines = analysis.split('\n');
  let html = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check if it's a heading (starts with number or #)
    if (/^#+\s/.test(trimmed) || /^\d+\.\s/.test(trimmed)) {
      html += `<h4>${escapeHtml(trimmed.replace(/^#+\s/, '').replace(/^\d+\.\s/, ''))}</h4>`;
    } else if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
      html += `<li>${escapeHtml(trimmed.substring(1).trim())}</li>`;
    } else {
      html += `<p>${escapeHtml(trimmed)}</p>`;
    }
  }

  return html;
}

export function formatHTMLResponse(
  results: AnalysisResults,
  title: string = 'Directory Opportunity Analysis'
): string {
  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #1a202c;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background-color: white;
            padding: 40px;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        h1 {
            color: #2d3748;
            font-size: 2.5rem;
            margin-bottom: 10px;
            border-bottom: 4px solid #667eea;
            padding-bottom: 15px;
        }
        h2 {
            color: #4a5568;
            font-size: 1.8rem;
            margin-top: 40px;
            margin-bottom: 20px;
            padding-left: 15px;
            border-left: 5px solid #667eea;
        }
        h3 {
            color: #718096;
            font-size: 1.3rem;
            margin-top: 25px;
            margin-bottom: 15px;
        }
        h4 {
            color: #4a5568;
            font-size: 1.1rem;
            margin-top: 15px;
            margin-bottom: 10px;
            font-weight: 600;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin: 30px 0;
        }
        .summary-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 25px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
        .summary-card h3 {
            color: white;
            font-size: 1rem;
            margin: 0 0 10px 0;
            opacity: 0.9;
        }
        .summary-card .value {
            font-size: 2.5rem;
            font-weight: bold;
        }
        .opportunity-card {
            background-color: #f7fafc;
            padding: 30px;
            margin: 25px 0;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .opportunity-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 24px rgba(0,0,0,0.12);
        }
        .opportunity-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
        }
        .domain-name {
            font-size: 1.5rem;
            font-weight: bold;
            color: #2d3748;
        }
        .score-badge {
            background-color: #667eea;
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 1.1rem;
        }
        .tier-badge {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 6px;
            font-weight: 600;
            font-size: 0.9rem;
            margin-bottom: 15px;
        }
        .tier-top { background-color: #48bb78; color: white; }
        .tier-solid { background-color: #4299e1; color: white; }
        .tier-risky { background-color: #ed8936; color: white; }
        .tier-low { background-color: #a0aec0; color: white; }
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .metric {
            background-color: white;
            padding: 15px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
        }
        .metric-label {
            font-size: 0.85rem;
            color: #718096;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .metric-value {
            font-size: 1.5rem;
            font-weight: bold;
            color: #667eea;
            margin-top: 5px;
        }
        .analysis-section {
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #667eea;
            margin-top: 20px;
        }
        .analysis-section p {
            margin: 10px 0;
            color: #4a5568;
        }
        .analysis-section li {
            margin: 8px 0 8px 20px;
            color: #4a5568;
        }
        .tier-section {
            margin-top: 50px;
        }
        .tier-count {
            color: #718096;
            font-size: 1rem;
            margin-left: 10px;
        }
        .timestamp {
            text-align: center;
            color: #a0aec0;
            font-style: italic;
            margin-top: 50px;
            padding-top: 30px;
            border-top: 2px solid #e2e8f0;
        }
        .algorithm-info {
            background-color: #edf2f7;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .algorithm-info ul {
            list-style: none;
            padding-left: 0;
        }
        .algorithm-info li {
            padding: 5px 0;
            color: #4a5568;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>${escapeHtml(title)}</h1>

        <div class="summary-grid">
            <div class="summary-card">
                <h3>Total Opportunities</h3>
                <div class="value">${results.summary.totalOpportunities}</div>
            </div>
            <div class="summary-card">
                <h3>Average Score</h3>
                <div class="value">${results.summary.averageScore}/10</div>
            </div>
            <div class="summary-card">
                <h3>Top Tier</h3>
                <div class="value">${results.summary.tierDistribution.topTier}</div>
            </div>
            <div class="summary-card">
                <h3>Solid</h3>
                <div class="value">${results.summary.tierDistribution.solid}</div>
            </div>
        </div>

        <div class="algorithm-info">
            <h3>Scoring Algorithm</h3>
            <ul>
                <li><strong>Search Volume:</strong> ${results.scoringAlgorithm.searchVolume} (30% weight)</li>
                <li><strong>Competition:</strong> ${results.scoringAlgorithm.competition} (30% weight)</li>
                <li><strong>Domain Quality:</strong> ${results.scoringAlgorithm.domainQuality} (20% weight)</li>
                <li><strong>Trends:</strong> ${results.scoringAlgorithm.trends} (10% weight)</li>
                <li><strong>Monetization:</strong> ${results.scoringAlgorithm.monetization} (10% weight)</li>
            </ul>
        </div>

        ${Object.entries(results.tiers).map(([tierName, opportunities]) => {
          if (opportunities.length === 0) return '';

          const tierClass = tierName === 'Top Tier' ? 'tier-top' :
                           tierName === 'Solid' ? 'tier-solid' :
                           tierName === 'Interesting but Riskier' ? 'tier-risky' : 'tier-low';

          return `
            <div class="tier-section">
                <h2>${escapeHtml(tierName)} <span class="tier-count">(${opportunities.length})</span></h2>
                ${opportunities.map(opp => `
                    <div class="opportunity-card">
                        <div class="opportunity-header">
                            <div class="domain-name">${escapeHtml(opp.domain)}</div>
                            <div class="score-badge">${opp.score}/10</div>
                        </div>
                        <div class="tier-badge ${tierClass}">${escapeHtml(opp.tier)}</div>

                        <h3>Niche: ${escapeHtml(opp.subNiche)}</h3>

                        <div class="metrics-grid">
                            <div class="metric">
                                <div class="metric-label">Search Volume</div>
                                <div class="metric-value">${opp.searchVolume}/10</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Competition</div>
                                <div class="metric-value">${opp.competition}/10</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Domain Quality</div>
                                <div class="metric-value">${opp.domainQuality}/10</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Trends</div>
                                <div class="metric-value">${opp.trends}/10</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Monetization</div>
                                <div class="metric-value">${opp.monetization}/10</div>
                            </div>
                        </div>

                        ${opp.analysis ? `
                            <div class="analysis-section">
                                <h3>Detailed Analysis</h3>
                                ${formatAnalysisText(opp.analysis)}
                            </div>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
          `;
        }).join('')}

        <div class="timestamp">
            Generated on ${new Date().toLocaleString()}
        </div>
    </div>
</body>
</html>`;

  return htmlContent;
}
