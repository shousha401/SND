import { Search, Bell, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';

interface TopHeaderProps {
  onMenuClick: () => void;
  sidebarOpen: boolean;
}

function getPageTitle(path: string, t: (k: string) => string): string {
  if (path === '/') return t('nav.dashboard');
  if (path === '/cases') return t('nav.cases');
  if (path === '/cases/new') return t('cases.new');
  if (path.startsWith('/cases/')) return t('nav.cases');
  if (path === '/documents') return t('nav.documents');
  if (path === '/audio') return t('nav.audio');
  if (path === '/verdicts') return t('nav.verdicts');
  if (path === '/ask-snd') return t('nav.ask');
  if (path === '/memory-review') return t('nav.memory');
  if (path === '/audit-logs') return t('nav.audit');
  if (path === '/settings') return t('nav.settings');
  return 'SND | سند';
}

export function TopHeader({ onMenuClick }: TopHeaderProps) {
  const location = useLocation();
  const { t, toggleLang, lang, isRTL } = useI18n();
  const title = getPageTitle(location.pathname, t);

  return (
    <header className="h-16 bg-[#252540] border-b border-[#2D2D4A] flex items-center px-4 lg:px-6 shrink-0">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-[#2D2D4A] text-[#94A3B8]"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-heading text-xl font-bold text-white truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-2 lg:gap-3 shrink-0">
        {/* Search */}
        <div className={cn(
          "hidden md:flex items-center bg-[#2D2D4A] rounded-lg px-3 py-2 gap-2 w-64",
          isRTL && "flex-row-reverse"
        )}>
          <Search className="w-4 h-4 text-[#94A3B8] shrink-0" />
          <input
            type="text"
            placeholder={t('cases.search')}
            className="bg-transparent text-sm text-white placeholder:text-[#94A3B8] outline-none w-full"
          />
        </div>

        {/* Language Toggle */}
        <button
          onClick={toggleLang}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-[#2D2D4A] text-[#94A3B8] hover:text-white transition-colors text-sm font-medium border border-[#2D2D4A]"
          title="Switch language / تبديل اللغة"
        >
          <span className="text-base">{lang === 'ar' ? '🇸🇦' : '🇬🇧'}</span>
          <span className="hidden sm:inline">{lang === 'ar' ? 'English' : 'العربية'}</span>
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-[#2D2D4A] text-[#94A3B8] transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#E85D4A] rounded-full" />
        </button>

        {/* User Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-coral flex items-center justify-center text-sm font-bold text-white cursor-pointer">
          SL
        </div>
      </div>
    </header>
  );
}
