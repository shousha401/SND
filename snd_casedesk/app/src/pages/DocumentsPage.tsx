import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Search, Upload, Download, Eye } from 'lucide-react';
import { getCaseDocuments, getDocumentDownloadUrl } from '@/api/client';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';

export default function DocumentsPage() {
  const navigate = useNavigate();
  const { t, isRTL } = useI18n();
  const [search, setSearch] = useState('');
  const [docs, setDocs] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-4", isRTL && "flex-row-reverse")}>
        <h1 className="font-heading text-2xl font-bold text-white">{t('nav.documents')}</h1>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className={cn("relative", isRTL && "text-right")}>
          <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]", isRTL ? "right-3" : "left-3")} />
          <input type="text" placeholder={t('cases.search')} value={search} onChange={e => setSearch(e.target.value)}
            className={cn("w-full bg-[#252540] border border-[#2D2D4A] rounded-lg text-sm text-white placeholder:text-[#94A3B8] outline-none focus:border-[#E85D4A] py-2.5", isRTL ? "pr-10 pl-4" : "pl-10 pr-4")} />
        </div>
      </motion.div>
      <div className="text-center py-12 bg-[#252540] rounded-xl border border-[#2D2D4A]">
        <FileText className="w-12 h-12 text-[#475569] mx-auto mb-3" />
        <p className="text-lg font-heading text-white">No documents</p>
        <p className="text-sm text-[#94A3B8]">Navigate to a case to upload documents</p>
      </div>
    </div>
  );
}
