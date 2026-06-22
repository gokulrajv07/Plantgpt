import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey || apiKey === 'your_gemini_api_key_here') {
  console.warn('WARNING: GEMINI_API_KEY is not configured in .env. AI features will fail.');
}

const genAI = new GoogleGenerativeAI(apiKey || 'dummy-key');

export const getGeminiModel = (modelName = 'gemini-1.5-flash') => {
  return genAI.getGenerativeModel({ model: modelName });
};

export const getEmbeddingModel = (modelName = 'text-embedding-004') => {
  return genAI.getGenerativeModel({ model: modelName });
};

export default genAI;
