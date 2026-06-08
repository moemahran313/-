import React, { useState, useEffect } from 'react';
import { historyOfEngineeringCards } from '../data';
import { FlashcardData } from '../types';
import { getWeakCards, updatePerformance } from '../lib/performance';
import { Target, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function QuizView() {
  const [questions, setQuestions] = useState<{ card: FlashcardData, options: string[] }[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    // Generate personalized quiz based on performance
    const weakCards = getWeakCards(historyOfEngineeringCards, 30);
    
    // Shuffle options for each card
    const generatedQuiz = weakCards.map(card => {
      // Use predefined quiz options if available, otherwise just mock it up (though we added it to all)
      let options = card.quizOptions ? [...card.quizOptions] : [card.answer.substring(0, 30), "خيار خاطئ 1", "خيار خاطئ 2", "خيار خاطئ 3"];
      // Randomize options
      options = options.sort(() => Math.random() - 0.5);
      return { card, options };
    });
    
    setQuestions(generatedQuiz);
  }, []);

  const currentQ = questions[currentIndex];

  const handleOptionSelect = (option: string) => {
    if (isAnswered) return;
    
    setSelectedOption(option);
    setIsAnswered(true);
    
    const isCorrect = option === currentQ.card.quizOptions?.[0] || option === currentQ.card.answer; // we defined correct as first in raw data usually, wait, we randomized it but wait! 
    // Wait, how do I know the correct option? The correct option is the FIRST one in the raw data's quizOptions array.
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
    } else {
      setQuizFinished(true);
    }
  };

  if (questions.length === 0) return <div className="p-10 text-center font-bold text-slate-500">جاري إعداد الاختبار المخصص...</div>;

  if (quizFinished) {
    return (
      <div className="max-w-xl mx-auto mt-20 p-10 bg-white rounded-3xl shadow-xl flex flex-col items-center justify-center text-center">
        <Target className="w-16 h-16 text-indigo-600 mb-6" />
        <h2 className="text-3xl font-black text-slate-800 mb-4">انتهى الاختبار المخصص!</h2>
        <p className="text-lg text-slate-600 font-medium mb-6">
          لقد أجبت بشكل صحيح على <span className="font-bold text-emerald-600">{score}</span> من أصل <span className="font-bold text-slate-800">{questions.length}</span>
        </p>
        <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl">
          تم تحديث خوارزميات الحفظ بناءً على أدائك للتركيز على البطاقات التي تحتاجها.
        </p>
      </div>
    );
  }

  const correctOption = currentQ.card.quizOptions?.[0] || "";

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4 flex flex-col">
      <div className="bg-white rounded-3xl shadow-lg border border-slate-100 p-8">
        
        <div className="flex items-center justify-between mb-8">
          <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-bold">
            السؤال {currentIndex + 1} من {questions.length}
          </div>
          <div className="flex items-center gap-2 text-slate-500 font-medium">
             <Target className="w-5 h-5 text-indigo-500" /> تركيز على نقاط الضعف
          </div>
        </div>

        <h3 className="text-2xl font-bold text-slate-800 leading-snug mb-8 text-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
          {currentQ.card.question}
        </h3>

        <div className="space-y-4">
          <AnimatePresence>
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrectOpt = opt === correctOption;
              let btnClass = "w-full text-right p-4 rounded-xl border-2 transition-all font-bold text-lg focus:outline-none flex justify-between items-center ";
              
              if (!isAnswered) {
                btnClass += "border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50 text-slate-700";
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
                  className={btnClass}
                  whileHover={!isAnswered ? { scale: 1.01 } : {}}
                  whileTap={!isAnswered ? { scale: 0.98 } : {}}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <span className="flex-1">{opt}</span>
                  {isAnswered && isCorrectOpt && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                  {isAnswered && isSelected && !isCorrectOpt && <XCircle className="w-6 h-6 text-red-500" />}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>

        {isAnswered && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 flex flex-col items-center"
          >
            {selectedOption !== correctOption && currentQ.card.mnemonic && (
              <div className="w-full mb-6 p-4 bg-orange-50 border border-orange-200 text-orange-800 rounded-xl">
                 <p className="font-bold text-sm mb-1 text-orange-600">تذكر الرابط الذهني:</p>
                 <p className="font-medium text-lg">{currentQ.card.mnemonic}</p>
              </div>
            )}
            
            <button 
              onClick={handleNext}
              className="bg-indigo-600 text-white font-bold px-8 py-4 rounded-xl flex items-center gap-2 hover:bg-indigo-700 transition-all w-full justify-center shadow-lg active:scale-95"
            >
              التالي <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
