
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/views/DashboardView';
import { ScheduleView } from './components/views/ScheduleView';
import { StaffView } from './components/views/StaffView';
import { ShiftView } from './components/views/ShiftView';
import { ReportsView } from './components/views/ReportsView';
import { MobileLayout } from './components/mobile/MobileLayout';
import { Toaster } from 'sonner';
import { Bell, Search, Smartphone } from 'lucide-react';
import { useIsMobile } from './components/ui/use-mobile';
import { Button } from './components/ui/button';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const isMobileDevice = useIsMobile();
  const [forceMobile, setForceMobile] = useState(false);

  // Sync isMobileDevice with forceMobile initially or when it changes
  useEffect(() => {
    if (isMobileDevice !== undefined) {
      // If real mobile device detected, force mobile mode
      // But we don't want to override manual toggle if user is on desktop testing
      if (isMobileDevice) setForceMobile(true);
    }
  }, [isMobileDevice]);

  if (forceMobile) {
    return (
      <>
        <MobileLayout />
        {!isMobileDevice && (
           <Button 
             variant="outline" 
             size="sm" 
             className="fixed top-4 right-4 z-50 bg-white/80 backdrop-blur text-xs"
             onClick={() => setForceMobile(false)}
           >
             退出预览
           </Button>
        )}
        <Toaster position="top-center" />
      </>
    );
  }

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative bg-[#F8FAFC]">
        {/* Glassmorphism Header */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-8 shrink-0 z-30 sticky top-0">
          <div className="flex items-center gap-4">
             <div>
               <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                 {activeTab === 'dashboard' && '工作台'}
                 {activeTab === 'schedule' && '智能排班'}
                 {activeTab === 'staff' && '人员管理'}
                 {activeTab === 'shifts' && '班次设置'}
                 {activeTab === 'reports' && '统计分析'}
               </h2>
               <p className="text-xs text-slate-500 font-medium mt-0.5">Hospital Nursing Management System</p>
             </div>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="全局搜索..." 
                  className="pl-9 pr-4 py-2 bg-slate-100/50 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all placeholder:text-slate-400 text-slate-600"
                />
             </div>

             <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-slate-400 hover:text-slate-600"
                  onClick={() => setForceMobile(true)}
                  title="预览小程序界面"
                >
                  <Smartphone className="w-5 h-5" />
                </Button>

                <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                   <Bell className="w-5 h-5" />
                   <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 border-2 border-white rounded-full"></span>
                </button>
                
                <div className="h-8 w-[1px] bg-slate-200 mx-1"></div>

                <button className="flex items-center gap-3 hover:bg-slate-100 p-1.5 pr-3 rounded-full transition-all border border-transparent hover:border-slate-200">
                   <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-600 flex items-center justify-center text-sm font-bold shadow-sm border border-white">
                     A
                   </div>
                   <div className="text-left hidden sm:block">
                      <p className="text-sm font-semibold text-slate-700 leading-none">管理员</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Admin Access</p>
                   </div>
                </button>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-[1600px] mx-auto">
            {activeTab === 'dashboard' && <DashboardView onChangeTab={setActiveTab} />}
            {activeTab === 'schedule' && <ScheduleView />}
            {activeTab === 'staff' && <StaffView />}
            {activeTab === 'shifts' && <ShiftView />}
            {activeTab === 'reports' && <ReportsView />}
          </div>
        </div>
      </main>
      <Toaster position="top-right" toastOptions={{ className: 'font-sans' }} />
    </div>
  );
}
