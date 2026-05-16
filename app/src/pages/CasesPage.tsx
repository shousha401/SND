import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search, X, Eye, Trash2, Briefcase } from 'lucide-react';
import { getCases, deleteCase } from '@/api/client';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  'open': 'bg-[#E85D4A]/15 text-[#E85D4A]',
  'closed': 'bg-[#22C55E]/15 text-[#22C55E]',
  'on_hold': 'bg-[#F59E0B]/15 text-[#F59E0B]',
};

const practiceAreaOptions = [
  'مدني', 'جنائي', 'أسرة', 'إيجارات', 'عمال',
  'تجاري', 'إداري', 'إصلاح زراعي', 'ملكية / عقارات', 'أخرى'
];

export default function CasesPage() {
  const navigate = useNavigate();
  const { t, isRTL } = useI18n();
  const [cases, setCases] = useState<Array<Record<string, unknown>>>([]);
  const [search, setSearch] = useState('');
  const [areaFilter, setAreaFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCases = () => {
    setLoading(true);
    getCases({
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(areaFilter ? { practice_area: areaFilter } : {}),
      ...(search ? { search } : {}),
    })
      .then(setCases)
      .catch(() => toast.error('Failed to load cases'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCases();
  }, [statusFilter, areaFilter]);

  useEffect(() => {
    const timer = setTimeout(loadCases, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = (id: number) => {
    deleteCase(id)
      .then(() => { loadCases(); toast.success('Case deleted'); setDeleteConfirm(null); })
      .catch(() => toast.error('Failed to delete case'));
  };

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-bold text-white">{t('nav.cases')}</h1>
        <button onClick={() => navigate('/cases/new')} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#E85D4A] hover:bg-[#D44D3A] text-white rounded-lg text-sm font-medium transition-colors w-fit">
          <Plus className="w-4 h-4" /> {t('cases.new')}
        </button>
      </motion.div>

      {/* Search & Filters */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className={cn("relative flex-1", isRTL && "text-right")}>
            <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]", isRTL ? "right-3" : "left-3")} />
            <input
              type="text"
              placeholder={t('cases.search')}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className={cn(
                "w-full bg-[#252540] border border-[#2D2D4A] rounded-lg text-sm text-white placeholder:text-[#94A3B8] outline-none focus:border-[#E85D4A] transition-colors",
                isRTL ? "pr-10 pl-4 py-2.5" : "pl-10 pr-4 py-2.5"
              )}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
              showFilters ? 'bg-[#E85D4A]/10 text-[#E85D4A] border border-[#E85D4A]/30' : 'bg-[#252540] border border-[#2D2D4A] text-[#94A3B8] hover:text-white'
            )}
          >
            {t('cases.filter_area')}
            {(areaFilter || statusFilter) && (
              <span className="w-5 h-5 rounded-full bg-[#E85D4A] text-white text-xs flex items-center justify-center">
                {(areaFilter ? 1 : 0) + (statusFilter ? 1 : 0)}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-wrap gap-3 p-4 bg-[#252540] border border-[#2D2D4A] rounded-lg"
          >
            <div>
              <label className="text-xs text-[#94A3B8] mb-1.5 block">{t('cases.filter_area')}</label>
              <select value={areaFilter} onChange={e => setAreaFilter(e.target.value)}
                className="px-3 py-2 bg-[#1A1A2E] border border-[#2D2D4A] rounded-lg text-sm text-white outline-none focus:border-[#E85D4A]">
                <option value="">{t('cases.all_areas')}</option>
                {practiceAreaOptions.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] mb-1.5 block">{t('cases.filter_status')}</label>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-[#1A1A2E] border border-[#2D2D4A] rounded-lg text-sm text-white outline-none focus:border-[#E85D4A]">
                <option value="">{t('cases.all_statuses')}</option>
                <option value="open">{t('status.open')}</option>
                <option value="closed">{t('status.closed')}</option>
                <option value="on_hold">{t('status.on_hold')}</option>
              </select>
            </div>
            {(areaFilter || statusFilter) && (
              <button onClick={() => { setAreaFilter(''); setStatusFilter(''); }}
                className="self-end inline-flex items-center gap-1 px-3 py-2 text-sm text-[#94A3B8] hover:text-[#E85D4A] transition-colors">
                <X className="w-4 h-4" /> Clear
              </button>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Cases Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-[#252540] rounded-xl border border-[#2D2D4A] overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-[#E85D4A] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2D2D4A]">
                  {['case_number', 'title', 'client', 'area', 'status', 'lawyer', 'actions'].map(h => (
                    <th key={h} className={cn("px-4 py-3 text-xs font-medium text-[#94A3B8] uppercase", isRTL && "text-right")}>
                      {t(`field.${h}`) || h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cases.map((c: Record<string, unknown>) => (
                  <tr key={String(c.id)} className="border-b border-[#2D2D4A]/50 hover:bg-[#2D2D4A]/30 transition-colors group">
                    <td className="px-4 py-3 text-sm text-[#94A3B8]">{String(c.case_number || '')}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-white truncate max-w-[200px]">{String(c.title || '')}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#94A3B8]">{String(c.client_name || '')}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[#C8A45C] bg-[#C8A45C]/10 px-2 py-1 rounded-full">{String(c.practice_area || '')}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex px-2.5 py-1 rounded-full text-xs font-medium', statusColors[String(c.status) || 'open'])}>
                        {t(`status.${String(c.status || 'open')}`)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#94A3B8]">{String(c.assigned_lawyer || '')}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => navigate(`/cases/${c.id}`)}
                          className="p-1.5 rounded-md hover:bg-[#2D2D4A] text-[#94A3B8] hover:text-[#3B82F6] transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteConfirm(Number(c.id))}
                          className="p-1.5 rounded-md hover:bg-[#2D2D4A] text-[#94A3B8] hover:text-[#EF4444] transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && cases.length === 0 && (
          <div className="text-center py-12">
            <Briefcase className="w-12 h-12 text-[#475569] mx-auto mb-3" />
            <p className="text-lg font-heading text-white mb-1">{t('cases.no_cases')}</p>
            <p className="text-sm text-[#94A3B8] mb-4">{t('cases.create_first')}</p>
            <button onClick={() => navigate('/cases/new')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#E85D4A] hover:bg-[#D44D3A] text-white rounded-lg text-sm font-medium transition-colors">
              <Plus className="w-4 h-4" /> {t('cases.new')}
            </button>
          </div>
        )}
      </motion.div>

      {/* Delete Confirmation */}
      {deleteConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6 max-w-sm w-full mx-4">
            <h3 className="font-heading text-lg font-semibold text-white mb-2">{t('btn.delete')} Case</h3>
            <p className="text-sm text-[#94A3B8] mb-4">Are you sure? This cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-lg text-sm text-[#94A3B8] hover:bg-[#2D2D4A] transition-colors">{t('btn.cancel')}</button>
              <button onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 rounded-lg text-sm bg-[#EF4444] hover:bg-[#DC2626] text-white transition-colors">{t('btn.delete')}</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
