// src/types.ts

export interface FlashcardData {
  id: string;
  question: string;
  answer: string;
  category: string;
  mnemonic: string; // scientifically-proven memory hooks (الروابط الذهنية)
  bulletPoints?: string[]; // to make the answer easier to digest
  quizOptions?: string[]; // array of strings (1 correct, 3 wrong)
}

export type StudyStatus = 'learning' | 'reviewing' | 'mastered';

export interface CardState {
  card: FlashcardData;
  status: StudyStatus;
  nextReviewAt: number;
}

export interface CardPerformance {
  masteredCount: number;
  reviewCount: number;
  lastReviewed: number;
  score: number; // e.g. calculated based on masters vs reviews
  interval: number; // in days
  easeFactor: number;
  nextReviewAt: number; // timestamp
}

export type AppView = 'flashcards' | 'quiz' | 'stats' | 'lectures' | 'speed-review';

export interface Lecture {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  examFocus: { question: string; answer: string }[];
  mnemonics: { term: string; mnemonic: string }[];
}
