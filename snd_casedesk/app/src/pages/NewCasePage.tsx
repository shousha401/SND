import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save } from 'lucide-react';
import { createCase } from '@/api/client';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const practiceAreas = ['مدني','جنائي','أسرة','إيجارات','عمال','تجاري','إداري','إصلاح زراعي','ملكية / عقارات','أخرى'];
const stages = ['الإيداع','التحقيق','ما قبل المحاكمة','المحاكمة','الاستئناف','التنفيذ','مغلقة'];
const confLevels = [
  { value: 'public_internal', label: 'داخلي عام' },
  { value: 'private_case', label: 'خاص بالقضية' },
  { value: 'restricted', label: 'مقيّد' },
  { value: 'do_not_index', label: 'لا تفهرس' },
];

export default function NewCasePage() {
  const navigate = useNavigate();
  const { t, isRTL } = useI18n();
  const [form, setForm] = useState<Record<string, string>>({ practice_area: 'أخرى', case_stage: 'الإيداع', confidentiality_level: 'private_case' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field: string, value: string) => setForm(p => ({ ...p, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.client_name || !form.case_number) {
      toast.error('Please fill in required fields');
      return;
    }
    setSubmitting(true);
    try {
      const newCase = await createCase({
        case_number: form.case_number,
        case_year: parseInt(form.case_year || '2026'),
        title: form.title,
        client_name: form.client_name,
        opponent_name: form.opponent_name || '',
        court: form.court || '',
        city: form.city || '',
        practice_area: form.practice_area,
        case_stage: form.case_stage,
        assigned_lawyer: form.assigned_lawyer || '',
        facts_summary: form.facts_summary || '',
        legal_issue: form.legal_issue || '',
        current_status: form.current_status || '',
        next_hearing_date: form.next_hearing_date || null,
        internal_notes: form.internal_notes || '',
        confidentiality_level: form.confidentiality_level,
      });
      toast.success('Case created');
      navigate(`/cases/${newCase.id}`);
    } catch (err) {
      toast.error('Failed to create case');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'w-full px-4 py-2.5 bg-[#1A1A2E] border border-[#2D2D4A] rounded-lg text-sm text-white placeholder:text-[#475569] outline-none focus:border-[#E85D4A] transition-colors';
  const labelClass = 'block text-sm font-medium text-[#94A3B8] mb-1.5';
  const field = (label: string, name: string, type = 'text', placeholder = '') => (
    <div>
      <label className={labelClass}>{label}</label>
      <input type={type} placeholder={placeholder} value={form[name] || ''} onChange={e => handleChange(name, e.target.value)} className={inputClass} />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={cn("flex items-center gap-4 mb-6", isRTL && "flex-row-reverse")}>
        <button onClick={() => navigate('/cases')} className="p-2 rounded-lg hover:bg-[#2D2D4A] text-[#94A3B8] transition-colors">
          <ArrowLeft className={cn("w-5 h-5", isRTL && "rotate-180")} />
        </button>
        <h1 className="font-heading text-2xl font-bold text-white">{t('cases.new')}</h1>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6">
          <h2 className="font-heading text-lg font-semibold text-white mb-4">{t('nav.cases')} - {t('field.title')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {field(t('field.case_number'), 'case_number', 'text', 'CLD-2026-0001')}
            {field(t('field.case_year'), 'case_year', 'number')}
            {field(t('field.title'), 'title', 'text', 'Case title')}
            {field(t('field.client'), 'client_name', 'text', 'Client name')}
            {field(t('field.opponent'), 'opponent_name', 'text', 'Opponent name')}
            {field(t('field.court'), 'court', 'text', 'Court name')}
            {field(t('field.city'), 'city', 'text', 'City')}
            <div>
              <label className={labelClass}>{t('field.practice_area')}</label>
              <select value={form.practice_area} onChange={e => handleChange('practice_area', e.target.value)} className={inputClass}>
                {practiceAreas.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>{t('field.stage')}</label>
              <select value={form.case_stage} onChange={e => handleChange('case_stage', e.target.value)} className={inputClass}>
                {stages.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {field(t('field.lawyer'), 'assigned_lawyer', 'text', 'Lawyer name')}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6">
          <h2 className="font-heading text-lg font-semibold text-white mb-4">{t('field.facts')}</h2>
          <div className="space-y-4">
            <div><label className={labelClass}>{t('field.facts')}</label><textarea rows={4} value={form.facts_summary || ''} onChange={e => handleChange('facts_summary', e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>{t('field.legal_issue')}</label><textarea rows={3} value={form.legal_issue || ''} onChange={e => handleChange('legal_issue', e.target.value)} className={inputClass} /></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {field(t('field.status'), 'current_status', 'text', 'Current case status')}
              {field(t('field.next_hearing'), 'next_hearing_date', 'date')}
            </div>
            <div><label className={labelClass}>{t('field.internal_notes')}</label><textarea rows={3} value={form.internal_notes || ''} onChange={e => handleChange('internal_notes', e.target.value)} className={inputClass} /></div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6">
          <h2 className="font-heading text-lg font-semibold text-white mb-4">{t('field.confidentiality')}</h2>
          <div>
            <label className={labelClass}>{t('field.confidentiality')}</label>
            <select value={form.confidentiality_level} onChange={e => handleChange('confidentiality_level', e.target.value)} className={inputClass}>
              {confLevels.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
            {form.confidentiality_level === 'do_not_index' && (
              <p className="mt-2 text-xs text-[#F59E0B]">Warning: This case will never be sent to AI or indexed.</p>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className={cn("flex justify-end gap-3 pb-8", isRTL && "flex-row-reverse")}>
          <button type="button" onClick={() => navigate('/cases')} className="px-6 py-2.5 rounded-lg text-sm font-medium text-[#94A3B8] hover:bg-[#2D2D4A] transition-colors">{t('btn.cancel')}</button>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#E85D4A] hover:bg-[#D44D3A] text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
            <Save className="w-4 h-4" /> {submitting ? 'Saving...' : t('btn.save')}
          </button>
        </motion.div>
      </form>
    </div>
  );
}
