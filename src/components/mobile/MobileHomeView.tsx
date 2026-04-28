import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Calendar, Clock, ChevronRight } from 'lucide-react';
import { getShifts, getSchedules } from '@/services/api';
import { Nurse, Shift, ScheduleCell } from '@/lib/data';
import { format, addDays, isAfter, isToday, parseISO, isBefore, startOfDay, isSameDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface MobileHomeViewProps {
  currentUser: Nurse;
  onNavigate?: (tab: string) => void;
}

export function MobileHomeView({ currentUser, onNavigate }: MobileHomeViewProps) {
  const [nextShift, setNextShift] = useState<{ date: string, shift: Shift } | null>(null);
  const [loading, setLoading] = useState(true);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return '早上好';
    if (hour >= 12 && hour < 18) return '中午好';
    return '晚上好';
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [shiftsData] = await Promise.all([
          getShifts()
        ]);

        if (currentUser) {
          // Fetch schedules for next 7 days to find next shift
          const today = new Date();
          const start = format(today, 'yyyy-MM-dd');
          const end = format(addDays(today, 7), 'yyyy-MM-dd');
          
          const schedulesData = await getSchedules(start, end);
          
          // Filter my schedules
          const mySchedules = schedulesData
            .filter(s => s.nurseId === currentUser.id)
            .sort((a, b) => a.date.localeCompare(b.date));

          // Find first future shift (including today if not ended)
          const now = new Date();
          
          const futureSchedule = mySchedules.find(schedule => {
            const shiftDef = shiftsData.find(s => s.id === schedule.shiftId);
            // Skip OFF and VAC
            if (!shiftDef || ['OFF', 'VAC'].includes(shiftDef.id)) return false;
            
            const scheduleDate = parseISO(schedule.date);
            
            // If it's a past date, skip
            if (isBefore(scheduleDate, startOfDay(now))) return false;
            
            // If it's a future date (not today), keep it
            if (!isSameDay(scheduleDate, now)) return true;
            
            // If it's today, check if the shift has ended
            const startTimeStr = shiftDef.startTime;
            const endTimeStr = shiftDef.endTime;
            
            if (startTimeStr === '-' || endTimeStr === '-') return false;

            const [endH, endM] = endTimeStr.split(':').map(Number);
            const [startH] = startTimeStr.split(':').map(Number);
            
            let shiftEndDate = new Date(scheduleDate);
            shiftEndDate.setHours(endH, endM, 0, 0);
            
            // Handle overnight shifts (e.g. 16:00-00:00 or 22:00-06:00)
            // If end hour is less than start hour, or end hour is 0 (and start isn't 0), it ends the next day
            if (endH < startH || (endH === 0 && startH !== 0)) {
              shiftEndDate = addDays(shiftEndDate, 1);
            }
            
            // If now is before the shift end time, it's a valid next shift
            return isBefore(now, shiftEndDate);
          });

          if (futureSchedule) {
            const shiftDef = shiftsData.find(s => s.id === futureSchedule.shiftId);
            if (shiftDef) {
              setNextShift({
                date: futureSchedule.date,
                shift: shiftDef
              });
            }
          } else {
            setNextShift(null);
          }
        }
      } catch (error) {
        console.error("Failed to load home data", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentUser]);

  const todayStr = format(new Date(), 'yyyy年M月d日 EEEE', { locale: zhCN });

  return (
    <div className="p-4 space-y-4">
      {/* Welcome Section */}
      <div className="flex items-center justify-between mb-2">
        <div>
           <h2 className="text-xl font-bold text-slate-800">
             {loading ? '加载中...' : `${getGreeting()}, ${currentUser.name}`}
           </h2>
           <p className="text-sm text-slate-500">今天是 {todayStr}</p>
        </div>
        <div className="relative">
           <Bell className="w-6 h-6 text-slate-600" />
           <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        </div>
      </div>

      {/* Next Shift Card */}
      <Card className="p-4 bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-none shadow-lg rounded-2xl">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="text-indigo-100 text-sm font-medium mb-1">下一班次</div>
            <div className="text-2xl font-bold">
              {loading ? '...' : (nextShift ? nextShift.shift.name : '暂无排班')}
            </div>
          </div>
          {nextShift && (
            <div className="px-3 py-1 bg-white/20 rounded-full text-xs backdrop-blur-sm">
              {isToday(parseISO(nextShift.date)) ? '今日' : format(parseISO(nextShift.date), 'M月d日')}
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-indigo-50">
           <div className="flex items-center gap-1.5">
             <Clock className="w-4 h-4" />
             {nextShift ? `${nextShift.shift.startTime} - ${nextShift.shift.endTime}` : '--:--'}
           </div>
           <div className="flex items-center gap-1.5">
             <Calendar className="w-4 h-4" />
             ICU 病房
           </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-2 py-2">
         {[
           { label: '换班申请', icon: '🔄', color: 'bg-blue-50 text-blue-600', action: () => {} },
           { label: '请假申请', icon: '🏖️', color: 'bg-orange-50 text-orange-600', action: () => {} },
           { label: '排班表', icon: '📅', color: 'bg-green-50 text-green-600', action: () => onNavigate?.('schedule') },
         ].map((action, i) => (
           <button 
             key={i} 
             onClick={action.action}
             className="flex flex-col items-center gap-2 hover:opacity-80 transition-opacity"
           >
             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm ${action.color}`}>
               {action.icon}
             </div>
             <span className="text-xs text-slate-600 font-medium">{action.label}</span>
           </button>
         ))}
      </div>

      {/* Notices */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
           <h3 className="font-bold text-slate-800">通知公告</h3>
           <span className="text-xs text-slate-400 flex items-center">全部 <ChevronRight className="w-3 h-3" /></span>
        </div>
        <Card className="p-3 border-none shadow-sm bg-white rounded-xl flex gap-3">
           <div className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center shrink-0">
             <Bell className="w-5 h-5" />
           </div>
           <div>
             <div className="text-sm font-bold text-slate-800">春节排班调整通知</div>
             <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">请各位同事在1月30日前提交春节期间的...</p>
           </div>
        </Card>
        <Card className="p-3 border-none shadow-sm bg-white rounded-xl flex gap-3">
           <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
             <Bell className="w-5 h-5" />
           </div>
           <div>
             <div className="text-sm font-bold text-slate-800">新系统上线培训</div>
             <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">本周五下午3点将在会议室举行...</p>
           </div>
        </Card>
      </div>
    </div>
  );
}
