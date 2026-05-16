import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, FolderOpen, Cpu, Palette, Copy, Check, Save } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type TabId = 'paths' | 'ai' | 'appearance';

const tabs = [
  { id: 'paths' as TabId, labelKey: 'settings.paths', icon: FolderOpen },
  { id: 'ai' as TabId, labelKey: 'settings.ai', icon: Cpu },
  { id: 'appearance' as TabId, labelKey: 'settings.appearance', icon: Palette },
];

export default function SettingsPage() {
  const { t, lang, setLang, isRTL } = useI18n();
  const [activeTab, setActiveTab] = useState<TabId>('paths');

  const paths = [
    { key: 'snd_casedesk_path', label: 'SND CaseDesk', value: 'C:\\SND_CaseDesk' },
    { key: 'snd_legalai_path', label: 'LegalAI', value: 'C:\\LegalAI' },
    { key: 'snd_fresh_path', label: 'SND Fresh', value: 'C:\\SND_Fresh' },
    { key: 'uploads_path', label: 'Uploads', value: 'C:\\SND_CaseDesk\\uploads' },
    { key: 'audio_path', label: 'Audio', value: 'C:\\SND_CaseDesk\\audio' },
    { key: 'indexes_path', label: 'Indexes', value: 'C:\\SND_CaseDesk\\indexes' },
  ];

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={cn("flex items-center gap-3", isRTL && "flex-row-reverse")}>
        <div className="p-2 rounded-lg bg-[#E85D4A]/10">
          <Settings className="w-6 h-6 text-[#E85D4A]" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">{t('nav.settings')}</h1>
          <p className="text-sm text-[#94A3B8]">Configure SND CaseDesk</p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="border-b border-[#2D2D4A]">
        <div className={cn("flex gap-1", isRTL && "flex-row-reverse")}>
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={cn('flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors relative',
                  isActive ? 'text-[#E85D4A]' : 'text-[#94A3B8] hover:text-white')}>
                <Icon className="w-4 h-4" />
                <span>{t(tab.labelKey)}</span>
                {isActive && <motion.div layoutId="settings-tab" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#E85D4A]" />}
              </button>
            );
          })}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="max-w-3xl">
        {activeTab === 'paths' && (
          <div className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-white mb-4">Folder Paths</h2>
            {paths.map(p => (
              <div key={p.key}>
                <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">{p.label}</label>
                <div className={cn("flex gap-2", isRTL && "flex-row-reverse")}>
                  <input type="text" value={p.value} readOnly
                    className="flex-1 px-4 py-2.5 bg-[#1A1A2E] border border-[#2D2D4A] rounded-lg text-sm text-white font-mono" />
                  <button onClick={() => navigator.clipboard.writeText(p.value)}
                    className="px-3 py-2.5 bg-[#2D2D4A] hover:bg-[#3D3D5A] rounded-lg text-[#94A3B8] transition-colors shrink-0">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {activeTab === 'ai' && (
          <div className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-white mb-4">AI Configuration</h2>
            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Local LLM URL</label>
              <input type="text" defaultValue="http://localhost:11434"
                className="w-full px-4 py-2.5 bg-[#1A1A2E] border border-[#2D2D4A] rounded-lg text-sm text-white font-mono" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">DeepSeek API Key</label>
              <input type="password" placeholder="Optional"
                className="w-full px-4 py-2.5 bg-[#1A1A2E] border border-[#2D2D4A] rounded-lg text-sm text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Model</label>
              <input type="text" defaultValue="deepseek-chat"
                className="w-full px-4 py-2.5 bg-[#1A1A2E] border border-[#2D2D4A] rounded-lg text-sm text-white font-mono" />
            </div>
            <div className="flex items-center gap-3 p-4 bg-[#1A1A2E] rounded-lg border border-[#2D2D4A]">
              <Cpu className="w-5 h-5 text-[#94A3B8]" />
              <div>
                <p className="text-sm text-white">Connection Status</p>
                <p className="text-xs text-[#F59E0B]">Not connected - AI responses are placeholder only</p>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'appearance' && (
          <div className="bg-[#252540] rounded-xl border border-[#2D2D4A] p-6 space-y-6">
            <h2 className="font-heading text-lg font-semibold text-white mb-4">Appearance</h2>
            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-1.5">Language</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'en', label: 'English', flag: '🇬🇧' },
                  { value: 'ar', label: 'العربية', flag: '🇸🇦' },
                ].map(opt => (
                  <button key={opt.value} onClick={() => setLang(opt.value as 'ar' | 'en')}
                    className={cn('p-4 rounded-lg border text-left transition-colors flex items-center gap-3',
                      lang === opt.value ? 'border-[#E85D4A] bg-[#E85D4A]/5' : 'border-[#2D2D4A] hover:border-[#3D3D5A]')}>
                    <span className="text-2xl">{opt.flag}</span>
                    <p className="text-sm font-medium text-white">{opt.label}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
