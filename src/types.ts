/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
  matchDetails?: MatchDetails;
}

export interface MatchDetails {
  matched: boolean;
  intentId?: string;
  intentName?: string;
  matchedPattern?: string;
  confidenceScore: number; // 0 to 1
  normalizedInput: string;
  searchDurationMs: number;
}

export interface Intent {
  id: string;
  name: string;
  patterns: string[];
  responses: string[];
  category: string;
}

export interface PresetBot {
  id: string;
  name: string;
  description: string;
  icon: string;
  intents: Intent[];
  fallbackResponses: string[];
}

export interface NormalizationConfig {
  lowercase: boolean;
  stripPunctuation: boolean;
  exactWordMatch: boolean;
  stemWords: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  category: 'Technical' | 'NLP' | 'Architecture';
}

export interface ResumeBullet {
  id: string;
  text: string;
  metric: string;
  skillsHighlighted: string[];
}
