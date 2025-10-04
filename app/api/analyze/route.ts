import { NextRequest, NextResponse } from 'next/server';
import { analyzeDirectoryOpportunities } from '@/lib/analyzer';

export const maxDuration = 300; // 5 minutes for this endpoint (handles long-running analysis)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { category, targetCount, topN, provider, model } = body;

    if (!category) {
      return NextResponse.json(
        { error: 'Category is required' },
        { status: 400 }
      );
    }

    // Run the full analysis
    const result = await analyzeDirectoryOpportunities({
      category,
      targetCount: targetCount || 20,
      topN: topN || 10,
      provider,
      model
    });

    // Return HTML response
    return new NextResponse(result.html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  } catch (error) {
    console.error('Analysis error:', error);
    const message = error instanceof Error ? error.message : 'Analysis failed';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const targetCount = parseInt(searchParams.get('targetCount') || '20');
    const topN = parseInt(searchParams.get('topN') || '10');
    const provider = searchParams.get('provider') as 'openai' | 'gemini' | null;
    const model = searchParams.get('model');

    if (!category) {
      return NextResponse.json(
        { error: 'Category is required. Use ?category=YOUR_CATEGORY' },
        { status: 400 }
      );
    }

    // Run the full analysis
    const result = await analyzeDirectoryOpportunities({
      category,
      targetCount,
      topN,
      provider: provider || undefined,
      model: model || undefined
    });

    // Return HTML response
    return new NextResponse(result.html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  } catch (error) {
    console.error('Analysis error:', error);
    const message = error instanceof Error ? error.message : 'Analysis failed';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
