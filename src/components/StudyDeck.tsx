import React, { useState, useEffect } from 'react';
import Flashcard from './Flashcard';
import { historyOfEngineeringCards } from '../data';
import { Brain, Trophy, RefreshCw, Layers, CalendarCheck } from 'lucide-react';
import { FlashcardData } from '../types';
import { updatePerformance, getDueCards } from '../lib/performance';

export default function StudyDeck() {
  const [deck, setDeck] = useState<FlashcardData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAllCaughtUp, setIsAllCaughtUp] = useState(false);
  
  // Progress tracking
  const [masteredCount, setMasteredCount] = useState(0);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  const initDeck = () => {
    const dueCards = getDueCards(historyOfEngineeringCards);
    if (dueCards.length === 0) {
      setIsAllCaughtUp(true);
      // Give them a random subset just to review if they want
      setDeck([...historyOfEngineeringCards].sort(() => Math.random() - 0.5).slice(0, 10));
    } else {
      setIsAllCaughtUp(false);
      // Take up to 20 due cards for this session
      setDeck(dueCards.slice(0, 20));
    }
  };

  useEffect(() => {
    initDeck();
  }, []);

  const handleStatusUpdate = (status: 'mastered' | 'reviewing') => {
    const currentCard = deck[currentIndex];
    updatePerformance(currentCard.id, status);

    if (status === 'mastered') {
      setMasteredCount(prev => prev + 1);
    } else {
      // If needs review, we put it back at the end of the deck
      setDeck(prev => [...prev, currentCard]);
    }

    // Move to next card
    if (currentIndex < deck.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    } else {
      setSessionCompleted(true);
    }
  };

  const restartSession = () => {
    initDeck();
    setCurrentIndex(0);
    setMasteredCount(0);
    setSessionCompleted(false);
    setIsFlipped(false);
  };

  if (deck.length === 0) return <div className="flex p-10 justify-center font-bold text-xl text-slate-500">جاري تحميل البطاقات...</div>;

  if (sessionCompleted) {
    return (
      <div className="max-w-xl mx-auto mt-20 p-10 bg-white rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center text-center">
        <div className="w-24 h-24 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mb-6">
          <Trophy className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-4">أداء ممتاز بطل!</h2>
        <p className="text-lg text-slate-600 mb-8 font-medium">
          لقد أتممت جلسة المراجعة لمادة تاريخ الهندسة.
          <br /> تم حفظ وتأكيد <span className="font-bold text-emerald-600">{masteredCount}</span> بطاقة دراسية بنجاح.
        </p>
        <button 
          onClick={restartSession}
          className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 active:scale-95"
        >
          <RefreshCw className="w-5 h-5" />
          البدء من جديد لتثبيت الحفظ
        </button>
      </div>
    );
  }

  const currentCard = deck[currentIndex];
  // Calculate distinct cards total (original length)
  const totalOriginalCards = historyOfEngineeringCards.length;
  // Calculate percentage based on current position out of total deck size (which may grow if cards are added to back)
  const progressPercent = ((currentIndex) / deck.length) * 100;

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4 flex flex-col min-h-screen">
      
      {/* Header & Progress */}
      <header className="mb-10 w-full max-w-2xl mx-auto pt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 text-white rounded-xl shadow-md ${isAllCaughtUp ? 'bg-emerald-500' : 'bg-indigo-600'}`}>
              {isAllCaughtUp ? <CalendarCheck className="w-6 h-6" /> : <Brain className="w-6 h-6" />}
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800">تاريخ الهندسة</h1>
              <p className="text-slate-500 text-sm font-bold">
                {isAllCaughtUp ? 'تمت مراجعة كل البطاقات اليوم!' : 'التكرار المتباعد (Spaced Repetition)'}
              </p>
            </div>
          </div>
          <div className="text-left bg-slate-100 px-4 py-2 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500 font-bold mb-1">التقدم الكلي</div>
            <div className="font-black text-indigo-700 text-lg flex items-center gap-1" dir="ltr">
               <Layers className="w-4 h-4" /> {currentIndex + 1} / {deck.length}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main Flashcard View */}
      <div className="flex-grow flex flex-col justify-center pb-20">
        <Flashcard 
          key={currentIndex} // forces remount for fresh animations if needed, but we rely on motion
          card={currentCard}
          isFlipped={isFlipped}
          onFlip={() => setIsFlipped(true)}
          onStatusUpdate={handleStatusUpdate}
        />
      </div>

    </div>
  );
}
