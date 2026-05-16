import { useState } from 'react';
import { motion } from 'framer-motion';
import { Gavel, Trophy } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';

export default function VerdictsPage() {
  const { t, isRTL } = useI18n();

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-4", isRTL && "flex-row-reverse")}>
        <h1 className="font-heading text-2xl font-bold text-white">{t('nav.verdicts')}</h1>
      </motion.div>
      <div className="text-center py-12 bg-[#252540] rounded-xl border border-[#2D2D4A]">
        <Gavel className="w-12 h-12 text-[#475569] mx-auto mb-3" />
        <p className="text-lg font-heading text-white">No verdicts</p>
        <p className="text-sm text-[#94A3B8]">Navigate to a case to record verdicts</p>
      </div>
    </div>
  );
}
