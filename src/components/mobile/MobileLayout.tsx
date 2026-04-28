import React, { useState } from 'react';
import { Calendar, User, Home, List, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MobileScheduleView } from './MobileScheduleView';
import { MobileProfileView } from './MobileProfileView';
import { MobileHomeView } from './MobileHomeView';
import { MobileLoginView } from './MobileLoginView';
import { Nurse } from '@/lib/data';

export function MobileLayout() {
  const [activeTab, setActiveTab] = useState('home');
  const [currentUser, setCurrentUser] = useState<Nurse | null>(null);

  // If not logged in, show login screen
  if (!currentUser) {
    return <MobileLoginView onLogin={(user) => { setCurrentUser(user); setActiveTab('home'); }} />;
  }

  return (
    <div className="flex flex-col h-screen bg-[#F5F5F5] font-sans text-slate-900 overflow-hidden">
      {/* Main Content Area */}
      <main className="flex-1 h-0 overflow-y-auto overflow-x-hidden pb-24 scrollbar-hide relative z-0 overscroll-y-contain">
         {activeTab === 'home' && <MobileHomeView currentUser={currentUser} onNavigate={setActiveTab} />}
         {activeTab === 'schedule' && <MobileScheduleView currentUser={currentUser} />}
         {activeTab === 'profile' && <MobileProfileView currentUser={currentUser} onLogout={() => setCurrentUser(null)} />}
      </main>

      {/* Bottom Tab Navigation */}
      <div className="h-[calc(3.5rem+env(safe-area-inset-bottom))] bg-white border-t border-slate-200 fixed bottom-0 left-0 right-0 flex items-start justify-around pt-2 pb-safe z-30">
        <button 
          onClick={() => setActiveTab('home')}
          className={cn("flex flex-col items-center gap-1 w-16", activeTab === 'home' ? "text-[#07C160]" : "text-slate-400")}
        >
          <Home className="w-6 h-6" />
          <span className="text-[10px] font-medium">首页</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('schedule')}
          className={cn("flex flex-col items-center gap-1 w-16", activeTab === 'schedule' ? "text-[#07C160]" : "text-slate-400")}
        >
          <Calendar className="w-6 h-6" />
          <span className="text-[10px] font-medium">排班</span>
        </button>

        <button 
          onClick={() => setActiveTab('profile')}
          className={cn("flex flex-col items-center gap-1 w-16", activeTab === 'profile' ? "text-[#07C160]" : "text-slate-400")}
        >
          <User className="w-6 h-6" />
          <span className="text-[10px] font-medium">我的</span>
        </button>
      </div>
    </div>
  );
}
