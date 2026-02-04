import { generateText } from 'ai';
import OpenAI from 'openai';

import { openai } from '@ai-sdk/openai';

const openaiClient = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null;

export async function generateBookSummary(bookTitle: string, description: string): Promise<string> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return description; // Fallback if no API key
    }

    const prompt = `Write a concise, engaging summary (2-3 paragraphs) for the book "${bookTitle}". 
    Book description: ${description}
    
    Make it compelling and informative, highlighting key themes and appeal to potential readers.`;

    const { text } = await generateText({
      model: openai("gpt-4o"),
      prompt,
    });

    return text;
  } catch (error) {
    console.error("Error generating book summary:", error);
    return description; // Fallback to original description
  }
}

export async function generateBookRecommendations(
  userId: string,
  userPreferences: string[]
): Promise<string[]> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return []; // Fallback if no API key
    }

    const prompt = `Based on these reading preferences: ${userPreferences.join(", ")}, 
    recommend 5 book titles that would be perfect for this reader. 
    Return only the book titles, one per line, without numbering or bullets.`;

    const { text } = await generateText({
      model: openai("gpt-4o"),
      prompt,
    });

    return text.split("\n").filter((line) => line.trim().length > 0);
  } catch (error) {
    console.error("Error generating recommendations:", error);
    return [];
  }
}

export async function analyzeReview(reviewText: string): Promise<{
  sentiment: "positive" | "negative" | "neutral";
  keywords: string[];
  summary: string;
}> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return {
        sentiment: "neutral",
        keywords: [],
        summary: reviewText,
      };
    }

    const prompt = `Analyze this book review and provide:
    1. Sentiment (positive, negative, or neutral)
    2. Key topics/keywords mentioned (comma-separated)
    3. A brief summary (1-2 sentences)
    
    Review: ${reviewText}
    
    Respond in JSON format: {"sentiment": "...", "keywords": ["..."], "summary": "..."}`;

    const { text } = await generateText({
      model: openai("gpt-4o"),
      prompt,
    });

    return JSON.parse(text);
  } catch (error) {
    console.error("Error analyzing review:", error);
    return {
      sentiment: "neutral",
      keywords: [],
      summary: reviewText,
    };
  }
}

export async function chatWithBookAssistant(
  message: string,
  context?: { bookTitle?: string; userHistory?: string[] }
): Promise<string> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return "I'm sorry, AI features are not configured. Please contact support.";
    }

    const contextPrompt = context?.bookTitle
      ? `The user is asking about the book "${context.bookTitle}". `
      : "";
    const historyPrompt = context?.userHistory
      ? `User's reading history includes: ${context.userHistory.join(", ")}. `
      : "";

    const prompt = `${contextPrompt}${historyPrompt}
    User question: ${message}
    
    Provide a helpful, friendly response about books, recommendations, or reading.`;

    const { text } = await generateText({
      model: openai("gpt-4o"),
      prompt,
    });

    return text;
  } catch (error) {
    console.error("Error in chat assistant:", error);
    return "I'm sorry, I'm having trouble right now. Please try again later.";
  }
}

export async function autoCategorizeBook(
  title: string,
  description: string,
  author: string
): Promise<string[]> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return ["General"];
    }

    const prompt = `Based on this book information, suggest 3-5 relevant categories/genres:
    Title: ${title}
    Author: ${author}
    Description: ${description}
    
    Return only category names, one per line, without numbering.`;

    const { text } = await generateText({
      model: openai("gpt-4o"),
      prompt,
    });

    return text.split("\n").filter((line) => line.trim().length > 0);
  } catch (error) {
    console.error("Error auto-categorizing book:", error);
    return ["General"];
  }
}

