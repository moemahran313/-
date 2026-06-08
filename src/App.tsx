import React, { useState } from 'react';
import StudyDeck from './components/StudyDeck';
import QuizView from './components/QuizView';
import LecturesView from './components/LecturesView';
import SpeedReviewView from './components/SpeedReviewView';
import { Layers, Target, BookOpen, Zap } from 'lucide-react';
import { AppView } from './types';

export default function App() {
  const [view, setView] = useState<AppView>('flashcards');

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased text-slate-900 flex flex-col items-center" dir="rtl">
      
      {/* Navigation */}
      <nav className="w-full bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm relative">
        <div className="max-w-[1450px] mx-auto px-4 py-3 flex flex-col xl:flex-row items-center justify-between gap-4 xl:gap-6">
          
          {/* Logo & Author */}
          <div className="flex flex-col items-center xl:items-start w-full xl:w-auto shrink-0">
            <div className="font-black text-xl md:text-2xl text-indigo-900 flex items-center gap-3">
              <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-md">
                <Layers className="w-6 h-6" />
              </div>
              أداة مراجعة التاريخ الهندسي
            </div>
            <a 
              href="https://www.facebook.com/mhdmahran/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="mt-1.5 xl:mr-12 text-slate-500 hover:text-indigo-600 transition-colors flex items-center gap-2"
              dir="ltr"
            >
              <span className="text-slate-400 text-[11px] font-bold uppercase tracking-widest bg-slate-100 px-1.5 py-0.5 rounded">By</span>
              <span className="text-[15px] font-black tracking-tight text-slate-700">Muhammad Mahran</span>
              <span className="text-[15px] font-bold text-slate-400">|</span>
              <span className="text-[15px] font-bold text-slate-600 font-arabic" dir="rtl">محمد مهران</span>
            </a>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-200">
            <button 
              onClick={() => setView('flashcards')}
              className={`flex items-center gap-2 font-bold px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl transition-all ${view === 'flashcards' ? 'bg-indigo-600 text-white shadow-md scale-[1.02]' : 'text-slate-600 hover:text-indigo-700 hover:bg-slate-100'}`}
            >
              <Layers className="w-5 h-5" />
              <span className="hidden sm:inline">البطاقات الذكية</span>
            </button>
            
            <button 
              onClick={() => setView('quiz')}
              className={`flex items-center gap-2 font-bold px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl transition-all ${view === 'quiz' ? 'bg-indigo-600 text-white shadow-md scale-[1.02]' : 'text-slate-600 hover:text-indigo-700 hover:bg-slate-100'}`}
            >
              <Target className="w-5 h-5" />
              <span className="hidden sm:inline">اختبار التقييم</span>
            </button>

            <button 
              onClick={() => setView('speed-review')}
              className={`flex items-center gap-2 font-bold px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl transition-all ${view === 'speed-review' ? 'bg-amber-500 text-white shadow-md scale-[1.02]' : 'text-slate-600 hover:text-amber-600 hover:bg-amber-50'}`}
            >
              <Zap className="w-5 h-5" />
              <span className="hidden sm:inline">تحدي السرعة</span>
              {view !== 'speed-review' && <span className="sm:hidden">سرعة</span>}
            </button>

            <button 
              onClick={() => setView('lectures')}
              className={`flex items-center gap-2 font-bold px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl transition-all ${view === 'lectures' ? 'bg-indigo-600 text-white shadow-md scale-[1.02]' : 'text-slate-600 hover:text-indigo-700 hover:bg-slate-100'}`}
            >
              <BookOpen className="w-5 h-5" />
              <span className="hidden sm:inline">المحاضرات</span>
            </button>
          </div>

          {/* Discord CTA */}
          <div className="flex w-full xl:w-auto shrink-0 justify-center xl:justify-end mt-1 xl:mt-0 lg:flex hidden">
            <a 
              href="https://discord.com/invite/kyfDh68RCh" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group flex items-center gap-3 bg-[#1E1F22] hover:bg-[#2B2D31] text-white px-5 py-3 rounded-2xl text-[15px] font-bold transition-all shadow-md hover:shadow-lg border border-[#313338]"
              dir="rtl"
            >
              <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-[#5865F2] fill-current group-hover:scale-110 transition-transform">
                <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>
              </svg>
              <span>انضم لسيرفر الديسكورد الخاص بالكلية</span>
            </a>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="w-full flex-grow">
        {view === 'flashcards' && <StudyDeck />}
        {view === 'quiz' && <QuizView />}
        {view === 'speed-review' && <SpeedReviewView />}
        {view === 'lectures' && <LecturesView />}
      </main>
      
    </div>
  );
}
