
import React from 'react';
import { 
  LayoutDashboard, 
  CalendarDays, 
  Users, 
  Settings, 
  BarChart3, 
  LogOut,
  Clock,
  Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: '工作台', icon: LayoutDashboard },
    { id: 'schedule', label: '智能排班', icon: CalendarDays },
    { id: 'staff', label: '人员管理', icon: Users },
    { id: 'shifts', label: '班次设置', icon: Clock },
    { id: 'reports', label: '统计分析', icon: BarChart3 },
  ];

  return (
    <div className="h-screen w-[260px] bg-[#0F172A] text-slate-300 flex flex-col shadow-2xl z-20 flex-shrink-0">
      {/* Logo Section */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Activity className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white tracking-tight">CareSchedule</h1>
            <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Pro</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-8 px-4 space-y-1.5 overflow-y-auto">
        <div className="text-xs font-semibold text-slate-500 px-4 mb-4 uppercase tracking-widest">Menu</div>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden",
              activeTab === item.id 
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20" 
                : "hover:bg-slate-800/50 hover:text-white"
            )}
          >
            {/* Active Indicator Glow */}
            {activeTab === item.id && (
               <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-400/50 blur-sm"></div>
            )}
            
            <item.icon className={cn(
              "w-5 h-5 transition-colors",
              activeTab === item.id ? "text-indigo-100" : "text-slate-500 group-hover:text-slate-300"
            )} />
            <span className="relative z-10">{item.label}</span>
          </button>
        ))}
      </div>

      {/* User Profile / Footer */}
      <div className="p-4 border-t border-slate-800/50 bg-slate-900/50">
        <button className="flex items-center gap-3 text-slate-400 hover:text-white text-sm font-medium px-4 py-3 w-full rounded-xl hover:bg-slate-800 transition-colors group">
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center group-hover:bg-slate-700 transition-colors">
             <LogOut className="w-4 h-4" />
          </div>
          <div className="flex-1 text-left">
            <div className="text-xs font-medium">退出登录</div>
            <div className="text-[10px] text-slate-600">Secure logout</div>
          </div>
        </button>
      </div>
    </div>
  );
}
