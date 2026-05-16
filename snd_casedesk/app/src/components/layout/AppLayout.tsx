import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { Toaster } from '@/components/ui/sonner';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white flex">
      {/* Desktop Sidebar */}
      <div className={`hidden lg:block transition-all duration-300 ${sidebarOpen ? 'w-[260px]' : 'w-[72px]'}`}>
        <Sidebar collapsed={!sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-[260px]">
            <Sidebar collapsed={false} onToggle={() => setMobileSidebarOpen(false)} isMobile />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader 
          onMenuClick={() => setMobileSidebarOpen(true)} 
          sidebarOpen={sidebarOpen}
        />
        <main className="flex-1 p-4 lg:p-8 overflow-auto scrollbar-thin">
          <div className="max-w-[1400px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: '#252540',
            border: '1px solid #2D2D4A',
            color: '#fff',
          },
        }}
      />
    </div>
  );
}
