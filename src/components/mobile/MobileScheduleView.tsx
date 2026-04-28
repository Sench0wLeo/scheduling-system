import React, { useState, useEffect } from 'react';
import { format, addDays, startOfWeek } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getShifts, getSchedules } from '@/services/api';
import { Nurse, Shift, ScheduleCell } from '@/lib/data';

interface MobileScheduleViewProps {
  currentUser: Nurse;
}

export function MobileScheduleView({ currentUser }: MobileScheduleViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
  const [loading, setLoading] = useState(true);
  const [userSchedules, setUserSchedules] = useState<ScheduleCell[]>([]);
  const [shiftDefs, setShiftDefs] = useState<Shift[]>([]);

  // Generate week days
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        // 1. Fetch Basic Data
        const [shiftsData] = await Promise.all([
          getShifts()
        ]);
        setShiftDefs(shiftsData);

        if (currentUser) {
          // 2. Fetch Schedules for this week
          const start = format(weekDays[0], 'yyyy-MM-dd');
          const end = format(weekDays[6], 'yyyy-MM-dd');
          const schedulesData = await getSchedules(start, end);

          // Filter for current user
          const mySchedules = schedulesData.filter(s => s.nurseId === currentUser.id);
          setUserSchedules(mySchedules);
          
          if (mySchedules.length === 0) {
            console.log('No schedules found for user:', currentUser.id, 'Data:', schedulesData);
          }
        }
      } catch (error) {
        console.error("Failed to load schedule data", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentDate, currentUser]); // Reload when date changes

  // Helper to find shift details
  const getShiftForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const schedule = userSchedules.find(s => s.date === dateStr);
    if (!schedule) return null;
    
    // Find shift definition
    const shiftId = schedule.shiftId; 
    return shiftDefs.find(s => s.id === shiftId);
  };

  const currentDayShift = getShiftForDate(currentDate);

  if (!currentUser) return null;

  return (
    <div className="flex flex-col min-h-full">
      {/* Calendar Strip */}
      <div className="bg-white p-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">{format(currentDate, 'yyyy年M月')}</h2>
          <div className="flex gap-2 items-center">
             <div className="flex bg-slate-100 rounded-lg p-0.5 mr-2">
                <button 
                  onClick={() => setViewMode('day')}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all", viewMode === 'day' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500")}
                >
                  日
                </button>
                <button 
                  onClick={() => setViewMode('week')}
                  className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all", viewMode === 'week' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500")}
                >
                  周
                </button>
             </div>
            <button 
              onClick={() => setCurrentDate(addDays(currentDate, -7))}
              className="p-1 hover:bg-slate-100 rounded-full"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setCurrentDate(addDays(currentDate, 7))}
              className="p-1 hover:bg-slate-100 rounded-full"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="flex justify-between">
          {weekDays.map((day, i) => {
            const isSelected = format(day, 'yyyy-MM-dd') === format(currentDate, 'yyyy-MM-dd');
            const shift = getShiftForDate(day);
            const hasShift = !!shift;
            const isRest = shift && (shift.id === 'OFF' || shift.id === 'VAC');
            
            return (
              <button 
                key={i}
                onClick={() => { setCurrentDate(day); setViewMode('day'); }}
                className={cn(
                  "flex flex-col items-center justify-center w-10 h-14 rounded-full transition-colors relative",
                  isSelected ? "bg-indigo-600 text-white shadow-md" : "hover:bg-slate-50 text-slate-500"
                )}
              >
                <span className="text-xs font-medium mb-1">{format(day, 'EEE', { locale: zhCN })}</span>
                <span className={cn("text-sm font-bold", isSelected ? "text-white" : "text-slate-900")}>
                  {format(day, 'd')}
                </span>
                {hasShift && !isSelected && (
                   <span className={cn("absolute bottom-1 w-1.5 h-1.5 rounded-full", isRest ? "bg-emerald-500" : "bg-blue-500")}></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Schedule Detail */}
      <div className="flex-1 p-4 pb-20">
        {loading ? (
          <div className="flex justify-center py-10 text-slate-400">加载中...</div>
        ) : viewMode === 'week' ? (
          /* Week View List */
          <div className="space-y-3 animate-in slide-in-from-bottom-4 duration-300">
             {weekDays.map((day, i) => {
                 const shift = getShiftForDate(day);
                 const isRest = shift && (shift.id === 'OFF' || shift.id === 'VAC');
                 const isTodayDate = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                 
                 return (
                     <div key={i} className={cn(
                        "bg-white rounded-xl p-4 flex items-center justify-between shadow-sm border", 
                        isTodayDate ? "border-indigo-200 ring-1 ring-indigo-50" : "border-slate-100"
                     )}>
                         <div className="flex items-center gap-4">
                              <div className={cn("w-12 h-12 rounded-xl flex flex-col items-center justify-center font-bold text-sm", 
                                 isRest ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
                              )}>
                                 <span>{format(day, 'd')}</span>
                                 <span className="text-[10px] font-normal">{format(day, 'EEE', { locale: zhCN })}</span>
                              </div>
                              <div>
                                 <div className="font-bold text-slate-800">{shift ? shift.name : '未排班'}</div>
                                 <div className="text-xs text-slate-500 mt-0.5">
                                     {shift && !isRest ? `${shift.startTime} - ${shift.endTime}` : (shift?.id === 'OFF' ? '休息' : '休假')}
                                 </div>
                              </div>
                         </div>
                         {shift && !isRest && (
                             <div className={cn("px-2 py-1 rounded text-xs font-bold", shift.color)}>
                                 {shift.id}
                             </div>
                         )}
                     </div>
                 )
             })}
          </div>
        ) : currentDayShift ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-in fade-in duration-300">
             <div className="flex items-center justify-between mb-6">
                <div>
                   <div className="text-2xl font-bold text-slate-800 mb-1">{currentDayShift.name}</div>
                   <div className="text-slate-500 text-sm">{format(currentDate, 'yyyy年M月d日 EEEE', { locale: zhCN })}</div>
                </div>
                <div className={cn("px-4 py-1.5 rounded-full text-sm font-medium", currentDayShift.color)}>
                   {currentDayShift.startTime} - {currentDayShift.endTime}
                </div>
             </div>
             
             <div className="space-y-6">
                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                   </div>
                   <div>
                      <div className="text-sm font-medium text-slate-900 mb-1">工作时间</div>
                      <div className="text-sm text-slate-500">
                        {currentDayShift.startTime} - {currentDayShift.endTime} (8小时)
                      </div>
                   </div>
                </div>

                <div className="flex items-start gap-4">
                   <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                   </div>
                   <div>
                      <div className="text-sm font-medium text-slate-900 mb-1">工作地点</div>
                      <div className="text-sm text-slate-500">{currentUser.department} 护士站</div>
                   </div>
                </div>
             </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
             <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
               <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
               </svg>
             </div>
             <p>今日暂无排班</p>
          </div>
        )}
      </div>
    </div>
  );
}
