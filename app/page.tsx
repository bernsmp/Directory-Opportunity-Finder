'use client';

import { useState } from 'react';

export default function Home() {
  const [category, setCategory] = useState('home and lifestyle');
  const [targetCount, setTargetCount] = useState(20);
  const [topN, setTopN] = useState(10);
  const [provider, setProvider] = useState<'openai' | 'gemini'>('openai');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!category.trim()) {
      setError('Please enter a category');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category,
          targetCount,
          topN,
          provider
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Analysis failed');
      }

      // Get the HTML response
      const html = await response.text();

      // Open in new window
      const newWindow = window.open('', '_blank');
      if (newWindow) {
        newWindow.document.write(html);
        newWindow.document.close();
      } else {
        setError('Please allow pop-ups to view results');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4">
              Directory Opportunity Finder
            </h1>
            <p className="text-xl text-purple-100">
              Discover profitable directory business opportunities using AI-powered market research
            </p>
          </div>

          {/* Main Card */}
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="space-y-6">
              {/* Category Input */}
              <div>
                <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
                  Category to Analyze
                </label>
                <input
                  id="category"
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., home and lifestyle, sustainable fashion, tech startups"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                />
                <p className="mt-2 text-sm text-gray-500">
                  Enter a broad market category to analyze
                </p>
              </div>

              {/* AI Provider Selection */}
              <div>
                <label htmlFor="provider" className="block text-sm font-semibold text-gray-700 mb-2">
                  AI Provider
                </label>
                <select
                  id="provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as 'openai' | 'gemini')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-white"
                >
                  <option value="openai">OpenAI GPT-4o (Best Quality - ~$0.025/analysis)</option>
                  <option value="gemini">Google Gemini 1.5 Flash (Fast & Cheap - ~$0.002/analysis)</option>
                </select>
                <p className="mt-2 text-sm text-gray-500">
                  {provider === 'openai'
                    ? 'Best for complex analysis and highest quality insights'
                    : 'Fast and cost-effective - great for testing and high-volume use'}
                </p>
              </div>

              {/* Advanced Options */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="targetCount" className="block text-sm font-semibold text-gray-700 mb-2">
                    Sub-Niches to Generate
                  </label>
                  <input
                    id="targetCount"
                    type="number"
                    value={targetCount}
                    onChange={(e) => setTargetCount(parseInt(e.target.value))}
                    min="5"
                    max="25"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                  />
                </div>
                <div>
                  <label htmlFor="topN" className="block text-sm font-semibold text-gray-700 mb-2">
                    Top Opportunities
                  </label>
                  <input
                    id="topN"
                    type="number"
                    value={topN}
                    onChange={(e) => setTopN(parseInt(e.target.value))}
                    min="3"
                    max="20"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                  />
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {/* Analyze Button */}
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-4 px-6 rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95 shadow-lg"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing... (this may take a few minutes)
                  </span>
                ) : (
                  'Analyze Directory Opportunities'
                )}
              </button>
            </div>
          </div>

          {/* Info Section */}
          <div className="mt-12 bg-white/10 backdrop-blur-lg rounded-xl p-6 text-white">
            <h2 className="text-2xl font-bold mb-4">How It Works</h2>
            <div className="space-y-3">
              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center font-bold mr-3">1</div>
                <p><strong>Generate Sub-Niches:</strong> AI analyzes your category and creates 20 specific sub-niches</p>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center font-bold mr-3">2</div>
                <p><strong>Market Research:</strong> Analyzes search volume, domain availability, SEO competition, and trends</p>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center font-bold mr-3">3</div>
                <p><strong>Score Opportunities:</strong> Ranks using weighted algorithm (search volume, competition, domains, trends)</p>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center font-bold mr-3">4</div>
                <p><strong>Detailed Analysis:</strong> Generates AI-powered insights for each opportunity with launch strategies</p>
              </div>
            </div>
          </div>

          {/* API Info */}
          <div className="mt-8 bg-white/10 backdrop-blur-lg rounded-xl p-6 text-white">
            <h3 className="text-lg font-bold mb-2">API Endpoint</h3>
            <p className="text-sm mb-3">
              This tool is also available as an API for embedding in other applications:
            </p>
            <code className="block bg-black/30 px-4 py-3 rounded text-sm overflow-x-auto">
              POST /api/analyze
              <br />
              {`{ "category": "your category", "targetCount": 20, "topN": 10 }`}
            </code>
            <p className="text-sm mt-3 opacity-75">
              Or use GET: /api/analyze?category=your+category
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
