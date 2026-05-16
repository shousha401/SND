import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Briefcase, FileText, Mic, Gavel,
  Sparkles, ShieldCheck, ClipboardList, Settings, Scale, X
} from 'lucide-react';
import { useI18n } from '@/hooks/useI18n';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  isMobile?: boolean;
}

const navItems = [
  { icon: LayoutDashboard, labelKey: 'nav.dashboard', path: '/' },
  { icon: Briefcase, labelKey: 'nav.cases', path: '/cases' },
  { icon: FileText, labelKey: 'nav.documents', path: '/documents' },
  { icon: Mic, labelKey: 'nav.audio', path: '/audio' },
  { icon: Gavel, labelKey: 'nav.verdicts', path: '/verdicts' },
  { icon: Sparkles, labelKey: 'nav.ask', path: '/ask-snd' },
  { icon: ShieldCheck, labelKey: 'nav.memory', path: '/memory-review' },
  { icon: ClipboardList, labelKey: 'nav.audit', path: '/audit-logs' },
  { icon: Settings, labelKey: 'nav.settings', path: '/settings' },
];

export function Sidebar({ collapsed, onToggle, isMobile }: SidebarProps) {
  const location = useLocation();
  const { t, isRTL } = useI18n();

  return (
    <div className="h-full bg-[#252540] border-r border-[#2D2D4A] flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-[#2D2D4A]">
        <Link to="/" className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-coral flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="overflow-hidden"
            >
              <span className="font-heading text-base font-bold text-white tracking-tight block leading-tight">
                SND | <span className="text-[#C8A45C]">سند</span>
              </span>
              <span className="text-[10px] text-[#94A3B8] block">{t('app.subtitle')}</span>
            </motion.div>
          )}
        </Link>
        {isMobile && (
          <button onClick={onToggle} className="p-1.5 rounded-md hover:bg-[#2D2D4A] text-[#94A3B8]">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path));
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => isMobile && onToggle()}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative',
                isActive 
                  ? 'bg-[#E85D4A]/10 text-white' 
                  : 'text-[#94A3B8] hover:bg-[#2D2D4A] hover:text-white'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-indicator"
                  className={cn(
                    'absolute top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#E85D4A] rounded-full',
                    isRTL ? 'right-0 rounded-l-full' : 'left-0 rounded-r-full'
                  )}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className={cn(
                'w-5 h-5 shrink-0',
                isActive ? 'text-[#E85D4A]' : 'group-hover:text-white'
              )} />
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm font-medium truncate"
                >
                  {t(item.labelKey)}
                </motion.span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-3 border-t border-[#2D2D4A]">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-[#2D2D4A]/50">
          <div className="w-9 h-9 rounded-full bg-gradient-coral flex items-center justify-center shrink-0 text-sm font-bold text-white">
            SL
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="min-w-0 overflow-hidden"
            >
              <p className="text-sm font-medium text-white truncate">Senior Lawyer</p>
              <p className="text-xs text-[#94A3B8] truncate">senior@snd.law</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
