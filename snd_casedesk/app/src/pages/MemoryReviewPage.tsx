import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Search, Brain } from 'lucide-react';
import { getMemoryItems } from '@/api/client';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';

export default function MemoryReviewPage() {
  const { t, isRTL } = useI18n();
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    getMemoryItems().then(setItems).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={cn("flex items-center gap-3", isRTL && "flex-row-reverse")}>
        <div className="p-2 rounded-lg bg-[#E85D4A]/10">
          <ShieldCheck className="w-6 h-6 text-[#E85D4A]" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">{t('nav.memory')}</h1>
          <p className="text-sm text-[#94A3B8]">Approve content for Firm Memory index</p>
        </div>
      </motion.div>
      {items.length === 0 ? (
        <div className="text-center py-12 bg-[#252540] rounded-xl border border-[#2D2D4A]">
          <Brain className="w-12 h-12 text-[#475569] mx-auto mb-3" />
          <p className="text-lg font-heading text-white">No pending memory items</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {items.map(item => (
            <div key={String(item.id)} className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-5">
              <p className="text-sm text-white">{String(item.preview_text || '')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
