import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase, FileText, Mic, ShieldCheck, Plus, Upload, Radio,
  Sparkles, TrendingUp, TrendingDown, Clock, ArrowRight
} from 'lucide-react';
import { getStats } from '@/api/client';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3 }
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { t, isRTL } = useI18n();
  const [stats, setStats] = useState({
    total_cases: 0, open_cases: 0, closed_cases: 0,
    documents: 0, audio_notes: 0, pending_memory: 0,
    total_logs: 0, recent_logs: [] as Array<{
      timestamp: string; action_type: string;
      entity_type: string; description: string; user_name: string;
    }>,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats().then(s => { setStats(s); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const statCards = [
    { label: t('dashboard.total_cases'), value: stats.total_cases, icon: Briefcase, change: null },
    { label: t('dashboard.open_cases'), value: stats.open_cases, icon: Briefcase, change: null },
    { label: t('dashboard.documents'), value: stats.documents, icon: FileText, change: null },
    { label: t('dashboard.pending_memory'), value: stats.pending_memory, icon: ShieldCheck, change: null },
  ];

  const quickActions = [
    { label: t('dashboard.new_case'), icon: Plus, action: () => navigate('/cases/new'), color: 'bg-[#E85D4A] hover:bg-[#D44D3A]' },
    { label: t('dashboard.upload_doc'), icon: Upload, action: () => navigate('/cases'), color: 'bg-[#C8A45C] hover:bg-[#B8944C]' },
    { label: t('dashboard.record_audio'), icon: Radio, action: () => navigate('/audio'), color: 'bg-[#3B82F6] hover:bg-[#2B72E6]' },
    { label: t('dashboard.ask_snd'), icon: Sparkles, action: () => navigate('/ask-snd'), color: 'bg-[#22C55E] hover:bg-[#12B54E]' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#E85D4A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            {...fadeInUp}
            transition={{ ...fadeInUp.transition, delay: i * 0.1 }}
            className="bg-[#252540] rounded-xl p-5 border border-[#2D2D4A] hover:border-[#E85D4A]/30 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-lg bg-[#E85D4A]/10">
                <stat.icon className="w-5 h-5 text-[#E85D4A]" />
              </div>
            </div>
            <div className="mt-4">
              <p className="font-heading text-3xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-[#94A3B8] mt-1">{stat.label}</p>
            </div>
            <div className="mt-4 h-[2px] bg-[#E85D4A]/20 rounded-full" />
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Left Column */}
        <div className="xl:col-span-3 space-y-6">
          {/* Recent Cases */}
          <motion.div
            {...fadeInUp}
            transition={{ ...fadeInUp.transition, delay: 0.4 }}
            className="bg-[#252540] rounded-xl border border-[#2D2D4A] overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#2D2D4A] flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-white">{t('dashboard.recent_cases')}</h2>
              <button onClick={() => navigate('/cases')} className="text-sm text-[#E85D4A] hover:text-[#C8A45C] flex items-center gap-1 transition-colors">
                {t('btn.view_all')} <ArrowRight className={cn("w-4 h-4", isRTL && "rotate-180")} />
              </button>
            </div>
            <div className="text-center py-12">
              <Briefcase className="w-12 h-12 text-[#475569] mx-auto mb-3" />
              <p className="text-lg font-heading text-white mb-1">{t('cases.no_cases')}</p>
              <p className="text-sm text-[#94A3B8] mb-4">{t('cases.create_first')}</p>
              <button onClick={() => navigate('/cases/new')} className="inline-flex items-center gap-2 px-4 py-2 bg-[#E85D4A] hover:bg-[#D44D3A] text-white rounded-lg text-sm font-medium transition-colors">
                <Plus className="w-4 h-4" /> {t('cases.new')}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="xl:col-span-2 space-y-6">
          {/* Quick Actions */}
          <motion.div
            {...fadeInUp}
            transition={{ ...fadeInUp.transition, delay: 0.6 }}
            className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-5"
          >
            <h2 className="font-heading text-lg font-semibold text-white mb-4">{t('dashboard.quick_actions')}</h2>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  onClick={action.action}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 rounded-xl text-white transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]',
                    action.color
                  )}
                >
                  <action.icon className="w-6 h-6" />
                  <span className="text-sm font-medium">{action.label}</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Activity Timeline */}
          <motion.div
            {...fadeInUp}
            transition={{ ...fadeInUp.transition, delay: 0.7 }}
            className="bg-[#252540] rounded-xl border border-[#2D2D4A] overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#2D2D4A]">
              <h2 className="font-heading text-lg font-semibold text-white">{t('dashboard.activity')}</h2>
            </div>
            <div className="p-5">
              {stats.recent_logs.length === 0 ? (
                <p className="text-center text-sm text-[#94A3B8] py-4">No activity yet</p>
              ) : (
                <div className="relative space-y-4">
                  <div className={cn("absolute top-2 bottom-2 w-[2px] bg-[#2D2D4A]", isRTL ? "right-[15px]" : "left-[15px]")} />
                  {stats.recent_logs.map((log) => (
                    <div key={log.timestamp + log.action_type} className={cn("relative flex items-start gap-4", isRTL && "flex-row-reverse")}>
                      <div className="w-8 h-8 rounded-full bg-[#E85D4A]/10 border border-[#E85D4A]/30 flex items-center justify-center shrink-0 relative z-10">
                        <div className="w-2 h-2 rounded-full bg-[#E85D4A]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-white">{log.description}</p>
                        <div className={cn("flex items-center gap-2 mt-1", isRTL && "flex-row-reverse")}>
                          <span className="text-xs text-[#94A3B8]">{log.user_name}</span>
                          <span className="text-xs text-[#475569]">|</span>
                          <span className="text-xs text-[#94A3B8] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {log.timestamp?.split('T')[0] || ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
