import React, { useState, useEffect } from 'react';
import { User, Settings, ChevronRight, LogOut, HelpCircle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Nurse, ScheduleCell } from '@/lib/data';
import { getSchedules } from '@/services/api';
import { format, startOfMonth, endOfMonth, isBefore, parseISO } from 'date-fns';

interface MobileProfileViewProps {
  currentUser: Nurse;
  onLogout: () => void;
}

export function MobileProfileView({ currentUser, onLogout }: MobileProfileViewProps) {
  const [stats, setStats] = useState({
    monthlyHours: 0,
    remainingLeave: 5, // Mock data
    abnormalAttendance: 0 // Mock data
  });

  useEffect(() => {
    const fetchStats = async () => {
      if (!currentUser) return;

      const today = new Date();
      const start = format(startOfMonth(today), 'yyyy-MM-dd');
      const end = format(endOfMonth(today), 'yyyy-MM-dd');

      try {
        const schedules = await getSchedules(start, end);
        const mySchedules = schedules.filter(s => s.nurseId === currentUser.id);

        // Calculate hours and remaining OFF days
        let hours = 0;
        let remainingOffDays = 0;
        const todayStr = format(today, 'yyyy-MM-dd');

        mySchedules.forEach(s => {
           // Skip OFF and VAC
           if (s.shiftId !== 'OFF' && s.shiftId !== 'VAC') {
             hours += 8;
           }
           
           // Calculate remaining OFF days (from today onwards)
           if (s.shiftId === 'OFF' && s.date >= todayStr) {
             remainingOffDays++;
           }
        });

        setStats(prev => ({
          ...prev,
          monthlyHours: hours,
          remainingLeave: remainingOffDays
        }));
      } catch (error) {
        console.error("Failed to fetch profile stats", error);
      }
    };

    fetchStats();
  }, [currentUser]);

  return (
    <div>
      {/* Header */}
      <div className="bg-indigo-600 pt-8 pb-16 px-6 text-white relative">
         <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 border-2 border-white/30 flex items-center justify-center overflow-hidden backdrop-blur-sm">
               {currentUser.avatar ? (
                 <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
               ) : (
                 <span className="text-2xl font-bold">{currentUser.name.charAt(0)}</span>
               )}
            </div>
            <div>
               <h2 className="text-xl font-bold">{currentUser.name}</h2>
               <p className="text-indigo-100 text-sm opacity-90">{currentUser.department} · {currentUser.level}</p>
            </div>
         </div>
         
         {/* Stats Card */}
         <div className="absolute left-4 right-4 -bottom-10 bg-white rounded-xl shadow-lg p-4 flex justify-between text-center">
            <div>
               <div className="text-xl font-bold text-slate-800">{stats.monthlyHours}</div>
               <div className="text-xs text-slate-500">本月工时</div>
            </div>
            <div>
               <div className="text-xl font-bold text-slate-800">{stats.remainingLeave}</div>
               <div className="text-xs text-slate-500">剩余假期</div>
            </div>
            <div>
               <div className="text-xl font-bold text-slate-800">{stats.abnormalAttendance}</div>
               <div className="text-xs text-slate-500">异常考勤</div>
            </div>
         </div>
      </div>

      <div className="mt-14 px-4 space-y-4 pb-8">
         {/* Menu Group 1 */}
         <div className="bg-white rounded-xl overflow-hidden shadow-sm">
            {[
              { icon: User, label: '个人信息' },
              { icon: Shield, label: '账号安全' },
              { icon: Settings, label: '偏好设置' },
            ].map((item, i) => (
              <button key={i} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 border-b border-slate-50 last:border-none">
                 <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5 text-slate-500" />
                    <span className="text-sm font-medium text-slate-700">{item.label}</span>
                 </div>
                 <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            ))}
         </div>

         {/* Menu Group 2 */}
         <div className="bg-white rounded-xl overflow-hidden shadow-sm">
            <button className="w-full flex items-center justify-between p-4 hover:bg-slate-50 border-b border-slate-50 last:border-none">
                 <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-slate-500" />
                    <span className="text-sm font-medium text-slate-700">帮助与反馈</span>
                 </div>
                 <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
            <button 
              onClick={onLogout}
              className="w-full flex items-center justify-between p-4 hover:bg-slate-50 border-b border-slate-50 last:border-none"
            >
                 <div className="flex items-center gap-3">
                    <LogOut className="w-5 h-5 text-red-500" />
                    <span className="text-sm font-medium text-red-500">退出登录</span>
                 </div>
                 <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
         </div>
         
         <div className="text-center text-xs text-slate-300 mt-4">
            Version 1.0.0
         </div>
      </div>
    </div>
  );
}
