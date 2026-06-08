import React, { useState } from 'react';
import { lecturesData } from '../lecturesData';
import { BookOpen, Target, AlertCircle, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function LecturesView() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-10 px-4 flex flex-col gap-8">
      
      <header className="mb-4 text-center">
        <div className="inline-flex p-3 bg-indigo-100 text-indigo-700 rounded-full mb-4 ring-4 ring-white shadow-sm">
          <BookOpen className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black text-slate-800 mb-2">المحاضرات وملخصات الامتحانات</h1>
        <p className="text-slate-500 font-medium">تم تحليل المحاضرات واسئلة الامتحانات المتكررة لاستخراج الخلاصة لك</p>
      </header>

      <div className="space-y-4">
        {lecturesData.map((lec, idx) => {
          const isExpanded = expandedId === lec.id;
          return (
            <motion.div 
              key={lec.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`bg-white rounded-2xl border transition-all duration-300 ${isExpanded ? 'border-indigo-300 shadow-xl' : 'border-slate-200 shadow-sm hover:border-indigo-200 hover:shadow-md'}`}
            >
              <button 
                onClick={() => toggleExpand(lec.id)}
                className="w-full text-right p-6 flex items-center justify-between focus:outline-none"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black transition-colors ${isExpanded ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {idx + 1}
                  </div>
                  <h2 className={`font-bold text-xl transition-colors ${isExpanded ? 'text-indigo-800' : 'text-slate-700'}`}>
                    {lec.title}
                  </h2>
                </div>
                <div className="text-slate-400 bg-slate-50 p-2 rounded-full">
                  {isExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                </div>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6 pt-0 border-t border-slate-100 flex flex-col gap-8 mt-4">
                      
                      {/* Summary */}
                      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-600 font-medium leading-relaxed text-lg">
                        {lec.summary}
                      </div>

                      {/* Key Points */}
                      <div>
                        <h3 className="flex items-center gap-2 font-black text-slate-800 text-xl mb-4 border-b-2 border-indigo-100 pb-2 w-max">
                          <Target className="w-6 h-6 text-indigo-500" />
                          النقاط الأساسية
                        </h3>
                        <ul className="space-y-3">
                          {lec.keyPoints.map((kp, i) => (
                            <li key={i} className="flex gap-3 text-slate-700 font-medium text-lg leading-relaxed">
                              <span className="text-indigo-400 mt-1">•</span>
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Exam Focus - specifically extracted from exam papers */}
                        <div className="bg-red-50 border border-red-100 p-5 rounded-2xl">
                          <h3 className="flex items-center gap-2 font-black text-red-700 text-lg mb-4 border-b border-red-200/50 pb-2">
                            <AlertCircle className="w-6 h-6" />
                            أسئلة امتحانات متكررة
                          </h3>
                          <div className="space-y-4">
                            {lec.examFocus.map((ef, i) => (
                              <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-red-100">
                                <p className="font-bold text-slate-800 mb-2">{ef.question}</p>
                                <p className="text-slate-600 font-medium text-sm pr-2 border-r-2 border-red-400">{ef.answer}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Mnemonics */}
                        <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl">
                          <h3 className="flex items-center gap-2 font-black text-emerald-700 text-lg mb-4 border-b border-emerald-200/50 pb-2">
                            <Sparkles className="w-6 h-6" />
                            شفرات وروابط ذهنية
                          </h3>
                          <div className="space-y-4">
                            {lec.mnemonics.map((mn, i) => (
                              <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-emerald-100 flex flex-col gap-2">
                                <div className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded w-fit">
                                  {mn.term}
                                </div>
                                <div className="font-bold text-slate-700 text-lg leading-snug">
                                  {mn.mnemonic}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
      
    </div>
  );
}
