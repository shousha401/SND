import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Eye, FileText, StickyNote, Mic, Gavel, Clock,
  Sparkles, ShieldCheck, Edit, Trash2, Upload, Plus,
  Square, Check, ChevronRight, Lock, CheckCircle, XCircle, Shield, Loader2
} from 'lucide-react';
import { getCase, getCaseDocuments, getCaseNotes, getCaseAudio, getCaseVerdicts, getCaseQuestions, getCaseTimeline, deleteCase } from '@/api/client';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const tabs = [
  { id: 'overview', labelKey: 'tab.overview', icon: Eye },
  { id: 'documents', labelKey: 'tab.documents', icon: FileText },
  { id: 'notes', labelKey: 'tab.notes', icon: StickyNote },
  { id: 'audio', labelKey: 'tab.audio', icon: Mic },
  { id: 'verdicts', labelKey: 'tab.verdicts', icon: Gavel },
  { id: 'timeline', labelKey: 'tab.timeline', icon: Clock },
  { id: 'ask-snd', labelKey: 'tab.ask_snd', icon: Sparkles },
  { id: 'memory-review', labelKey: 'tab.memory', icon: ShieldCheck },
];

export default function CaseDetailPage() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const { t, isRTL } = useI18n();
  const [activeTab, setActiveTab] = useState('overview');
  const [caseData, setCaseData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!caseId) return;
    setLoading(true);
    getCase(Number(caseId))
      .then(setCaseData)
      .catch(() => toast.error('Failed to load case'))
      .finally(() => setLoading(false));
  }, [caseId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#E85D4A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="text-center py-20">
        <p className="text-lg text-[#94A3B8]">Case not found</p>
        <button onClick={() => navigate('/cases')} className="mt-4 text-[#E85D4A] hover:underline">Back to Cases</button>
      </div>
    );
  }

  const c = caseData;
  const statusColor = c.status === 'open' ? 'bg-[#E85D4A]/15 text-[#E85D4A]' :
    c.status === 'closed' ? 'bg-[#22C55E]/15 text-[#22C55E]' : 'bg-[#F59E0B]/15 text-[#F59E0B]';

  const fieldCards = [
    { label: t('field.case_number'), value: String(c.case_number || '') },
    { label: t('field.case_year'), value: String(c.case_year || '') },
    { label: t('field.title'), value: String(c.title || '') },
    { label: t('field.client'), value: String(c.client_name || '') },
    { label: t('field.opponent'), value: String(c.opponent_name || '') },
    { label: t('field.court'), value: String(c.court || '') },
    { label: t('field.city'), value: String(c.city || '') },
    { label: t('field.practice_area'), value: String(c.practice_area || '') },
    { label: t('field.stage'), value: String(c.case_stage || '') },
    { label: t('field.lawyer'), value: String(c.assigned_lawyer || '') },
    { label: t('field.next_hearing'), value: String(c.next_hearing_date || 'Not scheduled') },
    { label: t('field.confidentiality'), value: String(c.confidentiality_level || '') },
  ];

  return (
    <div className="space-y-4">
      {/* Case Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className={cn("flex items-start gap-4", isRTL && "flex-row-reverse")}>
          <button onClick={() => navigate('/cases')} className="p-2 rounded-lg hover:bg-[#2D2D4A] text-[#94A3B8] transition-colors mt-1">
            <ArrowLeft className={cn("w-5 h-5", isRTL && "rotate-180")} />
          </button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-heading text-xl lg:text-2xl font-bold text-white">{String(c.title || '')}</h1>
              <span className={cn('inline-flex px-2.5 py-1 rounded-full text-xs font-medium', statusColor)}>
                {t(`status.${String(c.status || 'open')}`)}
              </span>
            </div>
            <p className="text-sm text-[#94A3B8] mt-1">{String(c.case_number || '')} | {String(c.court || '')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg hover:bg-[#2D2D4A] text-[#94A3B8] hover:text-[#C8A45C] transition-colors"><Edit className="w-4 h-4" /></button>
          <button onClick={() => { deleteCase(Number(caseId)).then(() => { navigate('/cases'); toast.success('Deleted'); }); }}
            className="p-2 rounded-lg hover:bg-[#2D2D4A] text-[#94A3B8] hover:text-[#EF4444] transition-colors"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="border-b border-[#2D2D4A] overflow-x-auto scrollbar-thin">
        <div className={cn("flex gap-1 min-w-max", isRTL && "flex-row-reverse")}>
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={cn('flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors relative whitespace-nowrap',
                  isActive ? 'text-[#E85D4A]' : 'text-[#94A3B8] hover:text-white')}>
                <Icon className="w-4 h-4" />
                <span>{t(tab.labelKey)}</span>
                {isActive && (
                  <motion.div layoutId="case-tab-indicator" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#E85D4A]"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {fieldCards.map(f => (
                  <div key={f.label} className="bg-[#252540] rounded-lg border border-[#2D2D4A] p-4">
                    <p className="text-xs text-[#94A3B8] mb-1">{f.label}</p>
                    <p className="text-sm text-white font-medium">{f.value}</p>
                  </div>
                ))}
              </div>
              {c.facts_summary && (
                <div className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6">
                  <h3 className="font-heading text-lg font-semibold text-white mb-3">{t('field.facts')}</h3>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{String(c.facts_summary)}</p>
                </div>
              )}
              {c.legal_issue && (
                <div className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6">
                  <h3 className="font-heading text-lg font-semibold text-white mb-3">{t('field.legal_issue')}</h3>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{String(c.legal_issue)}</p>
                </div>
              )}
              {c.internal_notes && (
                <div className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6">
                  <div className={cn("flex items-center gap-2 mb-3", isRTL && "flex-row-reverse")}>
                    <Lock className="w-4 h-4 text-[#F59E0B]" />
                    <h3 className="font-heading text-lg font-semibold text-white">{t('field.internal_notes')}</h3>
                  </div>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{String(c.internal_notes)}</p>
                </div>
              )}
            </div>
          )}
          {activeTab !== 'overview' && (
            <div className="text-center py-12 bg-[#252540] rounded-xl border border-[#2D2D4A]">
              <p className="text-lg font-heading text-white mb-2">{t(tab.labelKey)}</p>
              <p className="text-sm text-[#94A3B8]">Coming soon - full implementation in progress</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
