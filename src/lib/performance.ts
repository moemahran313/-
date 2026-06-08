import { CardPerformance, FlashcardData } from './types';

const STORAGE_KEY = 'historyOfEngineering_performance_v1';

export function getPerformance(): Record<string, CardPerformance> {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : {};
}

export function updatePerformance(cardId: string, status: 'mastered' | 'reviewing' | 'quiz_correct' | 'quiz_wrong') {
  const perfs = getPerformance();
  if (!perfs[cardId]) {
    perfs[cardId] = { 
        masteredCount: 0, 
        reviewCount: 0, 
        lastReviewed: Date.now(), 
        score: 0,
        interval: 0,
        easeFactor: 2.5,
        nextReviewAt: 0
    };
  }
  
  const p = perfs[cardId];
  
  // Initialize missing fields for backwards compatibility
  if (p.interval === undefined) p.interval = 0;
  if (p.easeFactor === undefined) p.easeFactor = 2.5;
  if (p.nextReviewAt === undefined) p.nextReviewAt = 0;

  let grade = 3;
  if (status === 'mastered') {
    p.masteredCount += 1;
    p.score += 2;
    grade = 5;
  } else if (status === 'quiz_correct') {
    p.score += 1;
    grade = 4;
  } else if (status === 'reviewing') {
    p.reviewCount += 1;
    p.score -= 1;
    grade = 2; // incorrect / hard
  } else if (status === 'quiz_wrong') {
    p.score -= 2;
    grade = 1; // complete blackout
  }
  
  // SM-2 Spaced Repetition Algorithm
  if (grade >= 3) {
    if (p.interval === 0) {
        p.interval = 1;
    } else if (p.interval === 1) {
        p.interval = 6;
    } else {
        p.interval = Math.round(p.interval * p.easeFactor);
    }
  } else {
    // Failed, reset interval
    p.interval = 0;
  }

  p.easeFactor = p.easeFactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
  if (p.easeFactor < 1.3) p.easeFactor = 1.3;

  p.lastReviewed = Date.now();
  // 1 day = 24 * 60 * 60 * 1000
  p.nextReviewAt = Date.now() + (p.interval * 24 * 60 * 60 * 1000);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(perfs));
}

export function getWeakCards(allCards: FlashcardData[], limit: number = 5): FlashcardData[] {
  const perfs = getPerformance();
  
  // Sort all cards by score, ascending (lowest score = weakest)
  const sorted = [...allCards].sort((a, b) => {
    const pA = perfs[a.id];
    const pB = perfs[b.id];
    
    // If not tested yet, give them a neutral score of 0
    const scoreA = pA ? pA.score : 0;
    const scoreB = pB ? pB.score : 0;
    
    // To mix it up if scores are equal
    if (scoreA === scoreB) {
      return Math.random() - 0.5;
    }
    return scoreA - scoreB;
  });
  
  return sorted.slice(0, limit);
}

export function getDueCards(allCards: FlashcardData[]): FlashcardData[] {
  const perfs = getPerformance();
  const now = Date.now();
  
  return [...allCards].filter(card => {
    const p = perfs[card.id];
    if (!p) return true; // new card
    // Return true if due time has passed
    return p.nextReviewAt <= now;
  }).sort((a, b) => {
    const pA = perfs[a.id];
    const pB = perfs[b.id];
    // 0 is treated as lowest, so new/failed cards appear first
    const dueA = pA ? pA.nextReviewAt : 0;
    const dueB = pB ? pB.nextReviewAt : 0;
    return dueA - dueB;
  });
}

export function resetPerformance() {
    localStorage.removeItem(STORAGE_KEY);
}
