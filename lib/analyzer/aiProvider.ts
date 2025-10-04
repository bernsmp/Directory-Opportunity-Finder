// AI Provider abstraction - supports OpenAI and Gemini

import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

export type AIProvider = 'openai' | 'gemini';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AICompletionParams {
  provider?: AIProvider;
  model?: string;
  messages: AIMessage[];
  temperature?: number;
  maxTokens?: number;
}

export interface AICompletionResponse {
  content: string;
  provider: AIProvider;
  model: string;
}

/**
 * Get AI completion from either OpenAI or Gemini
 */
export async function getAICompletion(
  params: AICompletionParams
): Promise<AICompletionResponse> {
  const {
    provider = (process.env.AI_PROVIDER as AIProvider) || 'openai',
    model,
    messages,
    temperature = 0.7,
    maxTokens = 2000
  } = params;

  if (provider === 'gemini') {
    return getGeminiCompletion({ model, messages, temperature, maxTokens });
  } else {
    return getOpenAICompletion({ model, messages, temperature, maxTokens });
  }
}

async function getOpenAICompletion(params: {
  model?: string;
  messages: AIMessage[];
  temperature: number;
  maxTokens: number;
}): Promise<AICompletionResponse> {
  const { model = 'gpt-4o', messages, temperature, maxTokens } = params;

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const response = await openai.chat.completions.create({
    model,
    messages: messages.map(m => ({
      role: m.role,
      content: m.content
    })),
    temperature,
    max_tokens: maxTokens,
  });

  return {
    content: response.choices[0].message.content || '',
    provider: 'openai',
    model
  };
}

async function getGeminiCompletion(params: {
  model?: string;
  messages: AIMessage[];
  temperature: number;
  maxTokens: number;
}): Promise<AICompletionResponse> {
  const { model = 'gemini-1.5-flash', messages, temperature, maxTokens } = params;

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
  const geminiModel = genAI.getGenerativeModel({ model });

  // Gemini doesn't use system/user/assistant roles the same way
  // Combine system message with user message
  const systemMessage = messages.find(m => m.role === 'system');
  const userMessage = messages.find(m => m.role === 'user');

  let prompt = '';
  if (systemMessage) {
    prompt += `${systemMessage.content}\n\n`;
  }
  if (userMessage) {
    prompt += userMessage.content;
  }

  const result = await geminiModel.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
    },
  });

  const response = await result.response;
  const text = response.text();

  return {
    content: text,
    provider: 'gemini',
    model
  };
}

/**
 * Get default model for a provider
 */
export function getDefaultModel(provider: AIProvider): string {
  return provider === 'gemini' ? 'gemini-1.5-flash' : 'gpt-4o';
}

/**
 * Get cost estimate for a provider (approximate)
 */
export function getCostEstimate(provider: AIProvider): {
  inputCostPer1M: number;
  outputCostPer1M: number;
  description: string;
} {
  if (provider === 'gemini') {
    return {
      inputCostPer1M: 0.075, // $0.075 per 1M tokens for Gemini 1.5 Flash
      outputCostPer1M: 0.30,
      description: 'Gemini 1.5 Flash - Fast and cost-effective'
    };
  } else {
    return {
      inputCostPer1M: 2.50, // $2.50 per 1M tokens for GPT-4o
      outputCostPer1M: 10.00,
      description: 'GPT-4o - Highest quality, best for complex analysis'
    };
  }
}
