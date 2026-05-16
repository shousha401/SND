import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, Search, Download } from 'lucide-react';
import { getAuditLogs } from '@/api/client';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';

export default function AuditLogsPage() {
  const { t, isRTL } = useI18n();
  const [logs, setLogs] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    getAuditLogs().then(setLogs).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-4", isRTL && "flex-row-reverse")}>
        <div className={cn("flex items-center gap-3", isRTL && "flex-row-reverse")}>
          <div className="p-2 rounded-lg bg-[#E85D4A]/10">
            <ClipboardList className="w-6 h-6 text-[#E85D4A]" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-white">{t('nav.audit')}</h1>
            <p className="text-sm text-[#94A3B8]">{logs.length} entries</p>
          </div>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-[#252540] rounded-xl border border-[#2D2D4A] overflow-hidden">
        {logs.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="w-12 h-12 text-[#475569] mx-auto mb-3" />
            <p className="text-lg font-heading text-white">No audit logs</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2D2D4A]">
                  {['Time', 'Action', 'Description'].map(h => (
                    <th key={h} className={cn("px-4 py-3 text-xs font-medium text-[#94A3B8] uppercase", isRTL && "text-right")}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map(l => (
                  <tr key={String(l.id)} className="border-b border-[#2D2D4A]/50 hover:bg-[#2D2D4A]/30 transition-colors">
                    <td className="px-4 py-3 text-xs text-[#94A3B8] whitespace-nowrap">{String(l.timestamp || '').split('T')[0]}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-[#3B82F6]/15 text-[#3B82F6]">{String(l.action_type || '')}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-white">{String(l.description || '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}
