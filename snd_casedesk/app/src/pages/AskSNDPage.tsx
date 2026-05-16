import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2, Check, BookOpen, Brain, Database, FileSearch } from 'lucide-react';
import { getAllQuestions } from '@/api/client';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function AskSNDPage() {
  const { t, isRTL } = useI18n();
  const [questions, setQuestions] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    getAllQuestions().then(setQuestions).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="font-heading text-3xl font-bold text-white mb-2">{t('nav.ask')}</h1>
        <p className="text-[#94A3B8]">Your intelligent legal research assistant</p>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="max-w-3xl mx-auto bg-[#252540] rounded-xl border border-[#2D2D4A] p-6">
        <textarea rows={5} placeholder="Ask SND a legal question..."
          className="w-full px-4 py-3 bg-[#1A1A2E] border border-[#2D2D4A] rounded-lg text-sm text-white placeholder:text-[#475569] outline-none focus:border-[#E85D4A] transition-colors resize-none" />
        <div className="flex justify-end mt-4">
          <button className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-coral hover:opacity-90 text-white rounded-lg font-medium transition-opacity">
            <Sparkles className="w-5 h-5" /> Ask SND
          </button>
        </div>
      </motion.div>
      {questions.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="max-w-3xl mx-auto space-y-4">
          <h2 className="font-heading text-lg font-semibold text-white">Recent Questions</h2>
          {questions.map(q => (
            <div key={String(q.id)} className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-5">
              <p className="text-sm text-white">{String(q.question || '')}</p>
              <p className="text-xs text-[#94A3B8] mt-2">{String(q.answer || '').slice(0, 200)}...</p>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
