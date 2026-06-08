import React, { useState, useEffect, useRef } from 'react';
import { historyOfEngineeringCards } from '../data';
import { FlashcardData } from '../types';
import { updatePerformance } from '../lib/performance';
import { CheckCircle2, XCircle, ArrowRight, Zap, Timer } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const TIME_PER_QUESTION = 12; // 12 seconds for speed review
const QUIZ_LENGTH = 10;

export default function SpeedReviewView() {
  const [questions, setQuestions] = useState<{ card: FlashcardData, options: string[] }[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Generate random quick quiz
    const shuffledCards = [...historyOfEngineeringCards].sort(() => Math.random() - 0.5).slice(0, Math.min(QUIZ_LENGTH, historyOfEngineeringCards.length));
    
    const generatedQuiz = shuffledCards.map(card => {
      let options = card.quizOptions ? [...card.quizOptions] : [card.answer.substring(0, 30), "مقاومة المواد 1", "تاريخ العمارة 2", "تخطيط إقليمي"];
      options = options.sort(() => Math.random() - 0.5);
      return { card, options };
    });
    
    setQuestions(generatedQuiz);
  }, []);

  useEffect(() => {
    if (questions.length === 0 || quizFinished || isAnswered) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIndex, isAnswered, questions.length, quizFinished]);

  const handleTimeOut = () => {
    setIsAnswered(true);
    setSelectedOption("TIMEOUT");
    updatePerformance(questions[currentIndex].card.id, 'quiz_wrong');
  };

  const handleOptionSelect = (option: string) => {
    if (isAnswered) return;
    if (timerRef.current) clearInterval(timerRef.current);
    
    setSelectedOption(option);
    setIsAnswered(true);
    
    const currentQ = questions[currentIndex];
    const correctOption = currentQ.card.quizOptions?.[0] || "";

    if (option === correctOption) {
      setScore(s => s + 1);
      updatePerformance(currentQ.card.id, 'quiz_correct');
    } else {
      updatePerformance(currentQ.card.id, 'quiz_wrong');
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsAnswered(false);
      setSelectedOption(null);
      setTimeLeft(TIME_PER_QUESTION);
    } else {
      setQuizFinished(true);
    }
  };

  if (questions.length === 0) return <div className="p-10 text-center font-bold text-slate-500" dir="rtl">جاري إعداد التحدي...</div>;

  if (quizFinished) {
    return (
      <div className="max-w-xl mx-auto mt-20 p-10 bg-white rounded-3xl shadow-xl flex flex-col items-center justify-center text-center" dir="rtl">
        <Zap className="w-16 h-16 text-amber-500 mb-6" />
        <h2 className="text-3xl font-black text-slate-800 mb-4">انتهى تحدي السرعة!</h2>
        <p className="text-lg text-slate-600 font-medium mb-6">
          لقد أجبت بشكل صحيح على <span className="font-bold text-emerald-600">{score}</span> من أصل <span className="font-bold text-slate-800">{questions.length}</span>
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="bg-amber-500 text-white font-bold px-8 py-3 rounded-xl hover:bg-amber-600 transition-all font-mono shadow-md"
        >
          إعادة التحدي
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  // Safe fallback to first option as correct if no quizOptions originally provided
  const correctOption = currentQ.card.quizOptions?.[0] || currentQ.options[0];

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4 flex flex-col" dir="rtl">
      <div className="bg-white rounded-3xl shadow-lg border border-slate-100 p-8 relative overflow-hidden">
        
        {/* Progress bar container */}
        <div className="absolute top-0 left-0 right-0 w-full h-2 bg-slate-100">
          <motion.div 
            className={`h-full ${timeLeft <= 3 ? 'bg-red-500' : 'bg-amber-400'}`}
            initial={{ width: '100%' }}
            animate={{ width: `${(timeLeft / TIME_PER_QUESTION) * 100}%` }}
            transition={{ duration: 1, ease: 'linear' }}
          />
        </div>

        <div className="flex items-center justify-between mb-8 mt-4">
          <div className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2">
            <Zap className="w-4 h-4" />
            السؤال {currentIndex + 1} من {questions.length}
          </div>
          <div className={`flex items-center gap-2 font-black text-xl px-4 py-1.5 rounded-full ${timeLeft <= 3 ? 'text-white bg-red-500 animate-pulse' : 'text-slate-700 bg-slate-100'}`}>
             <Timer className="w-6 h-6" /> 
             <span className="font-mono">{timeLeft}</span><span>ث</span>
          </div>
        </div>

        <h3 className="text-2xl font-bold text-slate-800 leading-snug mb-8 text-center p-6 bg-slate-50 rounded-2xl border border-slate-100">
          {currentQ.card.question}
        </h3>

        <div className="space-y-4">
          <AnimatePresence>
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrectOpt = opt === correctOption;
              let btnClass = "w-full text-right p-5 rounded-xl border-2 transition-all font-bold text-lg focus:outline-none flex justify-between items-center ";
              
              if (!isAnswered) {
                btnClass += "border-slate-200 bg-white hover:border-amber-400 hover:bg-amber-50 hover:shadow-md text-slate-700 cursor-pointer";
              } else {
                if (isCorrectOpt) {
                   btnClass += "border-emerald-500 bg-emerald-50 text-emerald-800 scale-[1.02] shadow-md shadow-emerald-100";
                } else if (isSelected) {
                   btnClass += "border-red-400 bg-red-50 text-red-700";
                } else {
                   btnClass += "border-slate-200 bg-slate-50 text-slate-400 opacity-60";
                }
              }

              return (
                <motion.button 
                  key={idx}
                  onClick={() => handleOptionSelect(opt)}
                  disabled={isAnswered}
                  className={btnClass}
                  whileHover={!isAnswered ? { scale: 1.01 } : {}}
                  whileTap={!isAnswered ? { scale: 0.98 } : {}}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <span className="flex-1">{opt}</span>
                  {isAnswered && isCorrectOpt && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                  {isAnswered && isSelected && !isCorrectOpt && selectedOption !== "TIMEOUT" && <XCircle className="w-6 h-6 text-red-500" />}
                </motion.button>
              );
            })}
          </AnimatePresence>
          {isAnswered && selectedOption === "TIMEOUT" && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center font-bold font-mono text-xl py-3 text-red-600 bg-red-50 border border-red-200 rounded-xl mt-4"
            >
              انتهى الوقت!
            </motion.div>
          )}
        </div>

        {isAnswered && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 flex flex-col items-center"
          >
            {selectedOption !== correctOption && currentQ.card.mnemonic && (
              <div className="w-full mb-6 p-5 bg-indigo-50 border border-indigo-200 text-indigo-800 rounded-xl">
                 <p className="font-bold text-sm mb-2 text-indigo-600 flex items-center gap-2">
                   <Target className="w-4 h-4" /> اربط بسرعة:
                 </p>
                 <p className="font-medium text-lg leading-relaxed">{currentQ.card.mnemonic}</p>
              </div>
            )}
            
            <button 
              onClick={handleNext}
              className="bg-slate-800 text-white font-bold px-8 py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-slate-900 transition-all w-full shadow-lg active:scale-95"
            >
              التالي <ArrowRight className="w-5 h-5 rotate-180" />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
