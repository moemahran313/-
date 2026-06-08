import React, { useState, useEffect } from 'react';
import { Volume2, PlayCircle, Minimize2, Check, RotateCcw, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { FlashcardData } from '../types';

interface FlashcardProps {
  card: FlashcardData;
  isFlipped: boolean;
  onFlip: () => void;
  onStatusUpdate: (status: 'mastered' | 'reviewing') => void;
}

export default function Flashcard({ card, isFlipped, onFlip, onStatusUpdate }: FlashcardProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const speakText = (e: React.MouseEvent, text: string) => {
    e.stopPropagation(); // prevent flipping when clicking audio
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // stop current speaking
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.95; // slightly slower for clearer Arabic dictation
      
      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      
      window.speechSynthesis.speak(utterance);
    } else {
      alert('عذراً، متصفحك لا يدعم تحويل النص إلى صوت.');
    }
  };

  // Clean up speech synthesis on component unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
      
      {/* Category Indicator */}
      <div className="flex items-center justify-center gap-2 mb-2">
        <span className="bg-indigo-100 text-indigo-800 text-sm font-bold px-3 py-1 rounded-full border border-indigo-200">
          الموضوع: {card.category}
        </span>
      </div>

      <div 
        className="relative w-full h-[380px] perspective-1000 cursor-pointer group"
        onClick={onFlip}
      >
        <motion.div
          className="w-full h-full relative preserve-3d"
          initial={false}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Front (Question) */}
          <div className="absolute w-full h-full backface-hidden bg-white border-2 border-slate-200 rounded-2xl shadow-xl flex flex-col p-8 hover:border-indigo-400 transition-colors"
               style={{ backfaceVisibility: 'hidden' }}>
            
            <div className="flex-grow flex items-center justify-center text-center">
              <h2 className="text-3xl font-bold text-slate-800 leading-snug">
                {card.question}
              </h2>
            </div>
            
            <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
              <p className="text-slate-400 text-sm font-medium">اِضغط لقلب البطاقة وإظهار الإجابة</p>
              <button 
                onClick={(e) => speakText(e, card.question)}
                className={`p-3 rounded-full transition-all ${isPlaying ? 'bg-indigo-100 text-indigo-600 scale-110' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-indigo-600'}`}
                title="استمع للسؤال (نطقا)"
              >
                <Volume2 className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Back (Answer) */}
          <div className="absolute w-full h-full backface-hidden bg-indigo-600 text-white border-2 border-indigo-500 rounded-2xl shadow-2xl flex flex-col p-8 overflow-y-auto"
               style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            
            <div className="flex-grow flex flex-col justify-center">
              <h3 className="text-2xl font-bold mb-4 border-b border-indigo-400/30 pb-3">الإجابة:</h3>
              <p className="text-xl leading-relaxed font-medium text-indigo-50">
                {card.answer}
              </p>
              
              {card.bulletPoints && (
                <ul className="mt-4 space-y-2 list-disc list-inside">
                  {card.bulletPoints.map((point, idx) => (
                    <li key={idx} className="text-lg text-indigo-100 font-medium">{point}</li>
                  ))}
                </ul>
              )}
              
              {card.mnemonic && (
                <div className="mt-6 bg-indigo-700/50 p-4 rounded-xl border border-indigo-400/50">
                  <div className="flex items-center gap-2 mb-1 text-yellow-300">
                    <Zap className="w-5 h-5 fill-current" />
                    <span className="font-bold">رابط ذهني للحفظ (Mnemonic):</span>
                  </div>
                  <p className="text-lg font-bold text-white">{card.mnemonic}</p>
                </div>
              )}
            </div>
            
            <div className="mt-4 flex items-center justify-end pt-4 border-t border-indigo-500/50">
               <button 
                onClick={(e) => speakText(e, card.answer)}
                className={`p-3 rounded-full transition-all ${isPlaying ? 'bg-white/20 text-white scale-110' : 'bg-indigo-700 text-indigo-200 hover:bg-indigo-500 hover:text-white'}`}
                title="استمع للإجابة السليمة"
              >
                <Volume2 className="w-6 h-6" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Spaced Repetition Controls - Only show when flipped */}
      <motion.div 
        className="flex items-center justify-center gap-4 mt-2 h-16"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: isFlipped ? 1 : 0, y: isFlipped ? 0 : 10, pointerEvents: isFlipped ? 'auto' : 'none' }}
      >
        <button
          onClick={(e) => { e.stopPropagation(); onStatusUpdate('reviewing'); }}
          className="flex-1 max-w-[200px] flex items-center justify-center gap-2 bg-white border-2 border-orange-200 text-orange-600 font-bold py-4 px-6 rounded-xl shadow-sm hover:bg-orange-50 hover:border-orange-300 transition-all active:scale-95"
        >
          <RotateCcw className="w-5 h-5" />
          أحتاج مراجعتها
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onStatusUpdate('mastered'); }}
          className="flex-1 max-w-[200px] flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold py-4 px-6 rounded-xl shadow-md hover:bg-emerald-600 transition-all active:scale-95"
        >
          <Check className="w-5 h-5" />
          حفظتها بقوة
        </button>
      </motion.div>
    </div>
  );
}
