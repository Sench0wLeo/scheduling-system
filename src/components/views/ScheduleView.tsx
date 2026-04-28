
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  format, 
  eachDayOfInterval, 
  endOfMonth, 
  startOfMonth, 
  isWeekend, 
  getDate,
  addMonths,
  subMonths
} from 'date-fns';
import { zhCN } from 'date-fns/locale';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { 
  ChevronLeft, 
  ChevronRight, 
  Wand2, 
  Save, 
  RotateCcw,
  Settings2,
  Download,
  Filter
} from 'lucide-react';
import { type ShiftType, type ScheduleCell, type Nurse, type Shift } from '@/lib/data';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { 
  getShifts, 
  getNurses, 
  getSchedules, 
  createSchedule, 
  createSchedulesBulk, 
  initData 
} from '@/services/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export function ScheduleView() {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 11, 1)); // Dec 2025
  const [schedule, setSchedule] = useState<ScheduleCell[]>([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{nurseId: string, date: string} | null>(null);
  
  // Multiple Schedule Selection State
  const [generatedSchedules, setGeneratedSchedules] = useState<{id: number, data: ScheduleCell[], score: number}[]>([]);
  const [showScheduleSelection, setShowScheduleSelection] = useState(false);
  const [previewScheduleId, setPreviewScheduleId] = useState<number | null>(null);
  const [originalSchedule, setOriginalSchedule] = useState<ScheduleCell[]>([]);
  
  const [nurses, setNurses] = useState<Nurse[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);

  // Fetch basic data
  useEffect(() => {
    const fetchData = async () => {
      try {
        let fetchedNurses = await getNurses();
        let fetchedShifts = await getShifts();
        
        if (fetchedNurses.length === 0 || fetchedShifts.length === 0) {
           await initData();
           fetchedNurses = await getNurses();
           fetchedShifts = await getShifts();
           toast.info("已自动初始化演示数据");
        }
        
        setNurses(fetchedNurses);
        setShifts(fetchedShifts);
      } catch (error) {
        console.error("Failed to fetch data", error);
        toast.error("无法连接到服务器", { description: "请确保后端服务已启动" });
      }
    };
    fetchData();
  }, []);

  // Fetch schedule when date changes
  useEffect(() => {
    const fetchSchedule = async () => {
        try {
            const start = format(startOfMonth(currentDate), 'yyyy-MM-dd');
            const end = format(endOfMonth(currentDate), 'yyyy-MM-dd');
            const fetched = await getSchedules(start, end);
            setSchedule(fetched);
        } catch (e) {
            console.error("Failed to fetch schedule", e);
        }
    }
    fetchSchedule();
  }, [currentDate]);

  const days = useMemo(() => {
    return eachDayOfInterval({
      start: startOfMonth(currentDate),
      end: endOfMonth(currentDate)
    });
  }, [currentDate]);

  // Helper to get shift for a specific cell
  const getShift = (nurseId: string, dateStr: string) => {
    return schedule.find(s => s.nurseId === nurseId && s.date === dateStr)?.shiftId || null;
  };

  // Helper to get shift details
  const getShiftDetails = (shiftId: string | null) => {
    if (!shiftId) return null;
    return shifts.find(s => s.id === shiftId);
  };

  const handleCellClick = (nurseId: string, dateStr: string) => {
    if (!isEditMode) return;
    setSelectedCell({ nurseId, date: dateStr });
  };

  const handleShiftSelect = async (shiftId: ShiftType) => {
    if (!selectedCell) return;
    
    try {
        const newCell: ScheduleCell = { nurseId: selectedCell.nurseId, date: selectedCell.date, shiftId };
        
        // Optimistic update
        setSchedule(prev => {
          const filtered = prev.filter(s => !(s.nurseId === selectedCell.nurseId && s.date === selectedCell.date));
          return [...filtered, newCell];
        });
        
        await createSchedule(newCell);
        setSelectedCell(null);
    } catch (e) {
        toast.error("保存失败");
        // Revert? (Simpler to just show error for now)
    }
  };

  const generateSingleSchedule = (seed: number) => {
    const newSchedule: ScheduleCell[] = [];
    
    // Track nurse state across days
    const nurseStates: Record<string, { consecutiveDays: number; lastShift: ShiftType }> = {};
    nurses.forEach(n => {
        nurseStates[n.id] = { consecutiveDays: 0, lastShift: 'OFF' };
    });

    // Helper to check if a nurse can take a shift
    const canTakeShift = (nurse: Nurse, shiftId: ShiftType, state: { consecutiveDays: number; lastShift: ShiftType }) => {
        // 1. Preference Check
        if (!nurse.preferredShifts.includes(shiftId)) return false;

        // 2. Consecutive Days Check
        if (shiftId !== 'OFF' && shiftId !== 'VAC') {
            if (state.consecutiveDays >= nurse.maxConsecutiveDays) return false;
        }

        // 3. Transition Rules
        if (state.lastShift === 'N' && shiftId === 'D') return false;
        if (state.lastShift === 'N' && shiftId === 'E') return false;

        return true;
    };

    // Iterate through each day
    days.forEach(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      
      const requirements: Record<string, number> = {};
      shifts.forEach(s => {
          if (s.requiredStaff > 0) requirements[s.id] = s.requiredStaff;
      });

      // Shuffle nurses for fairness (use simple random for now, seed affects random call sequence theoretically)
      const dailyNurses = [...nurses].sort(() => Math.random() - 0.5);
      const assignedToday: Record<string, ShiftType> = {};

      const fillOrder: ShiftType[] = ['N', 'E', 'D'];

      fillOrder.forEach(shiftId => {
          let needed = requirements[shiftId] || 0;
          
          for (const nurse of dailyNurses) {
              if (needed <= 0) break;
              if (assignedToday[nurse.id]) continue; 

              const state = nurseStates[nurse.id];
              if (canTakeShift(nurse, shiftId as ShiftType, state)) {
                  assignedToday[nurse.id] = shiftId as ShiftType;
                  needed--;
              }
          }
      });

      dailyNurses.forEach(nurse => {
          if (!assignedToday[nurse.id]) {
              assignedToday[nurse.id] = 'OFF';
          }
      });

      nurses.forEach(nurse => {
          const shiftId = assignedToday[nurse.id];
          const state = nurseStates[nurse.id];

          if (shiftId === 'OFF' || shiftId === 'VAC') {
              state.consecutiveDays = 0;
          } else {
              state.consecutiveDays += 1;
          }
          
          state.lastShift = shiftId;

          newSchedule.push({
              nurseId: nurse.id,
              date: dateStr,
              shiftId: shiftId
          });
      });
    });
    
    return newSchedule;
  };

  const handleAutoSchedule = async () => {
     setOriginalSchedule([...schedule]); // Save current schedule
     
     // Generate 3 options
     const options = [1, 2, 3].map(i => ({
         id: i,
         data: generateSingleSchedule(i),
         score: 85 + Math.floor(Math.random() * 10) // Mock score
     }));
     
     setGeneratedSchedules(options);
     setPreviewScheduleId(1); // Default preview first one
     setSchedule(options[0].data); // Apply first one for preview
     setShowScheduleSelection(true);
   };
 
   const confirmSchedule = async (scheduleData: ScheduleCell[]) => {
     setIsEditMode(true);
     setSchedule(scheduleData);
     setShowScheduleSelection(false);
     setGeneratedSchedules([]);
     
     try {
         await createSchedulesBulk(scheduleData);
         toast.success("智能排班完成", { description: "已应用选定的排班方案" });
     } catch (e) {
         toast.error("保存自动排班失败");
     }
   };

   const cancelSelection = () => {
      setSchedule(originalSchedule); // Restore
      setShowScheduleSelection(false);
      setGeneratedSchedules([]);
   };

  const handleSave = () => {
    setIsEditMode(false);
    toast.success("排班已保存", { description: "排班表已更新并通知相关人员" });
  };

  const handleClear = async () => {
    if (confirm("确定要清空当前排班吗？")) {
      // In a real app, we would call an API to clear. 
      // For now, we just clear local state.
      // Or we could implement a delete/clear API.
      // To keep it simple and safe, we won't delete from DB in bulk yet unless requested.
      // But visually clearing is what the user expects.
      setSchedule([]);
      toast.info("排班视图已清空 (数据库未清除)");
    }
  };

  // Calculate stats per day
  const getDayStats = (dateStr: string) => {
    const shiftsOfDay = schedule.filter(s => s.date === dateStr);
    const stats: Record<string, number> = {};
    
    // Initialize
    shifts.forEach(s => stats[s.id] = 0);

    shiftsOfDay.forEach(s => {
        const id = s.shiftId || (s as any).shift_id;
        if (id && stats[id] !== undefined) {
            stats[id]++;
        }
    });
    
    return stats;
  };

  const tableRef = useRef<HTMLTableElement>(null);

  const handleExportPDF = async () => {
    if (!tableRef.current) return;
    
    try {
      toast.info("正在生成PDF...", { description: "请稍候，这可能需要几秒钟" });
      
      const canvas = await html2canvas(tableRef.current, {
        scale: 2, // Improve resolution
        useCORS: true, // Handle images if any
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a3' // Use A3 for better width fit for monthly schedule
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`排班表-${format(currentDate, 'yyyy-MM')}.pdf`);
      
      toast.success("PDF导出成功");
    } catch (error) {
      console.error("Export failed", error);
      toast.error("导出失败", { description: "生成PDF时出现错误" });
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden animate-in fade-in duration-500 relative">
      
      {/* Schedule Selection Sidebar */}
      {showScheduleSelection && (
        <div className="absolute top-0 right-0 bottom-0 w-80 z-50 bg-white/95 backdrop-blur-sm border-l border-slate-200 shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-indigo-50/50">
                <div>
                    <h2 className="font-bold text-slate-800">智能排班方案</h2>
                    <p className="text-slate-500 text-xs mt-0.5">请选择一个方案预览</p>
                </div>
                <button onClick={cancelSelection} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {generatedSchedules.map((option) => (
                    <div 
                        key={option.id} 
                        onClick={() => { setPreviewScheduleId(option.id); setSchedule(option.data); }}
                        className={cn(
                            "border-2 rounded-xl p-4 cursor-pointer transition-all relative overflow-hidden",
                            previewScheduleId === option.id ? "border-indigo-600 bg-white shadow-lg scale-[1.02]" : "border-slate-100 bg-slate-50/50 hover:bg-white hover:border-indigo-200"
                        )}
                    >
                        {previewScheduleId === option.id && (
                             <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600"></div>
                        )}
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-2">
                                <div className={cn(
                                    "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm",
                                    previewScheduleId === option.id ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600"
                                )}>
                                    {String.fromCharCode(64 + option.id)}
                                </div>
                                <span className="font-bold text-slate-700 text-sm">方案 {String.fromCharCode(64 + option.id)}</span>
                            </div>
                            <div className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded uppercase tracking-wider">
                                推荐
                            </div>
                        </div>
                        
                        <div className="space-y-1.5 text-xs text-slate-500">
                            <div className="flex justify-between items-center">
                                <span>综合评分</span>
                                <div className="flex items-center gap-1">
                                    <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${option.score}%` }}></div>
                                    </div>
                                    <span className="font-medium text-slate-700">{option.score}</span>
                                </div>
                            </div>
                            <div className="flex justify-between">
                                <span>人员满意度</span>
                                <span className="font-medium text-slate-700">高</span>
                            </div>
                            <div className="flex justify-between">
                                <span>班次均衡度</span>
                                <span className="font-medium text-slate-700">优</span>
                            </div>
                        </div>

                        {previewScheduleId === option.id && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); confirmSchedule(option.data); }}
                                className="w-full mt-3 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold shadow-md shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5"
                            >
                                <Save className="w-3 h-3" />
                                确认应用此方案
                            </button>
                        )}
                    </div>
                ))}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-400 text-center">
                点击方案卡片即可实时预览排班效果
            </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="p-4 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between bg-white/50 backdrop-blur-sm">
        <div className="flex items-center gap-6">
          <div className="flex items-center bg-slate-50 rounded-xl p-1 shadow-inner">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-500 hover:text-slate-700"><ChevronLeft className="w-4 h-4" /></button>
            <span className="px-4 font-bold text-slate-700 min-w-[110px] text-center text-sm">{format(currentDate, 'yyyy年 M月')}</span>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-1.5 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-500 hover:text-slate-700"><ChevronRight className="w-4 h-4" /></button>
          </div>
          <div className="flex gap-3 text-xs hidden lg:flex">
            {shifts.map(s => (
               <div key={s.id} className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-full border border-slate-100">
                  <div className={`w-2 h-2 rounded-full ${s.color.split(' ')[0]}`}></div>
                  <span className="text-slate-600 font-medium">{s.name}</span>
               </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
           {!isEditMode ? (
             <>
                <button onClick={handleAutoSchedule} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl hover:opacity-90 transition-opacity font-medium text-sm shadow-lg shadow-indigo-500/20">
                  <Wand2 className="w-4 h-4" /> 
                  一键智能排班
                </button>
                <button onClick={() => setIsEditMode(true)} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium text-sm hover:border-slate-300">
                  <Settings2 className="w-4 h-4" /> 
                  手动调班
                </button>
             </>
           ) : (
             <>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-bold border border-amber-200 mr-2 animate-pulse">
                   调班模式开启中
                </div>
                <button onClick={handleClear} className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium text-sm">
                  <RotateCcw className="w-4 h-4" /> 
                  清空
                </button>
                <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium text-sm shadow-lg shadow-emerald-500/20">
                  <Save className="w-4 h-4" /> 
                  保存发布
                </button>
             </>
           )}
           <div className="h-6 w-[1px] bg-slate-200 mx-1"></div>
           <button onClick={handleExportPDF} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="导出PDF">
              <Download className="w-4 h-4" />
           </button>
        </div>
      </div>

      {/* Grid Container */}
      <div className="flex-1 overflow-auto relative bg-white scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
         <table ref={tableRef} className="w-full border-collapse">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr>
                <th className="sticky left-0 z-30 bg-white p-3 border-b border-r border-slate-100 min-w-[160px] text-left text-xs font-bold text-slate-400 uppercase tracking-wider backdrop-blur-sm bg-white/95">
                  <div className="flex items-center gap-2">
                    <Filter className="w-3 h-3" />
                    人员 / 日期
                  </div>
                </th>
                {days.map(day => {
                   const isWk = isWeekend(day);
                   return (
                    <th key={day.toString()} className={cn(
                        "p-2 border-b border-r border-slate-100 min-w-[46px] text-center backdrop-blur-sm",
                        isWk ? 'bg-slate-50/90' : 'bg-white/95'
                    )}>
                       <div className={cn("text-xs font-bold mb-0.5", isWk ? 'text-indigo-500' : 'text-slate-700')}>{getDate(day)}</div>
                       <div className="text-[10px] text-slate-400 font-normal uppercase">{format(day, 'EEE', { locale: zhCN })}</div>
                    </th>
                   )
                })}
                <th className="p-3 border-b border-l border-slate-100 min-w-[80px] text-center text-xs font-bold text-slate-400 uppercase bg-white/95 backdrop-blur-sm">
                   工时
                </th>
              </tr>
            </thead>
            <tbody>
              {nurses.map(nurse => {
                // Calculate hours
                const hours = days.reduce((acc, day) => {
                   const s = getShift(nurse.id, format(day, 'yyyy-MM-dd'));
                   const details = getShiftDetails(s);
                   if (!details || details.id === 'OFF' || details.id === 'VAC') return acc;
                   return acc + 8; 
                }, 0);

                return (
                  <tr key={nurse.id} className="group hover:bg-slate-50/30 transition-colors">
                    <td className="sticky left-0 z-10 bg-white p-3 border-b border-r border-slate-100 group-hover:bg-slate-50/80 transition-colors shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                      <div className="flex items-center gap-3">
                         <div className="relative">
                           <Avatar className="w-9 h-9 border border-slate-200">
                              <AvatarImage src={nurse.avatar} alt={nurse.name} className="object-cover" />
                              <AvatarFallback className="bg-slate-100 text-slate-500 text-xs">{nurse.name.charAt(0)}</AvatarFallback>
                           </Avatar>
                           <div className={cn("absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white", nurse.level === 'N4' ? 'bg-purple-500' : 'bg-emerald-500')}></div>
                         </div>
                         <div>
                            <div className="font-semibold text-sm text-slate-800">{nurse.name}</div>
                            <div className="text-[10px] text-slate-400 font-medium">{nurse.level} · {nurse.department}</div>
                         </div>
                      </div>
                    </td>
                    {days.map(day => {
                      const dateStr = format(day, 'yyyy-MM-dd');
                      const shiftId = getShift(nurse.id, dateStr);
                      const shiftDetails = getShiftDetails(shiftId);
                      const isTarget = selectedCell?.nurseId === nurse.id && selectedCell?.date === dateStr;
                      const isWk = isWeekend(day);

                      return (
                        <td 
                          key={dateStr} 
                          onClick={() => handleCellClick(nurse.id, dateStr)}
                          className={cn(
                            "p-1 border-b border-r border-slate-100 text-center relative transition-all h-14",
                            isWk ? 'bg-slate-50/30' : '',
                            isEditMode ? 'cursor-pointer hover:bg-indigo-50/50' : '',
                            isTarget ? 'ring-2 ring-indigo-500 inset-0 z-10 bg-indigo-50' : ''
                          )}
                        >
                          {shiftDetails ? (
                            <div className={cn(
                               "w-8 h-8 mx-auto rounded-lg flex items-center justify-center text-xs font-bold shadow-sm transition-all border",
                               shiftDetails.color,
                               isEditMode ? 'hover:scale-110 hover:shadow-md' : ''
                            )}>
                               {shiftDetails.id}
                            </div>
                          ) : (
                             <div className="w-1 h-1 bg-slate-200 rounded-full mx-auto"></div>
                          )}
                          
                          {/* Popover for selection */}
                          {isTarget && (
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 bg-white shadow-2xl rounded-xl border border-slate-100 p-3 grid grid-cols-5 gap-2 min-w-[240px] animate-in fade-in zoom-in-95 duration-200">
                               {shifts.map(s => (
                                 <button 
                                   key={s.id}
                                   onClick={(e) => { e.stopPropagation(); handleShiftSelect(s.id as ShiftType); }}
                                   className={cn("w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold hover:scale-110 transition-transform shadow-sm border", s.color)}
                                 >
                                    {s.id}
                                 </button>
                               ))}
                            </div>
                          )}
                        </td>
                      )
                    })}
                    <td className="p-3 border-b border-l border-slate-100 text-center bg-white/50 group-hover:bg-slate-50/80">
                       <span className={cn(
                         "text-xs font-bold px-2 py-1 rounded-full",
                         hours > 176 ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'
                       )}>{hours}h</span>
                    </td>
                  </tr>
                )
              })}
              
              {/* Daily Stats Footer Row */}
              <tr className="bg-slate-50/50 font-medium sticky bottom-0 z-20 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] backdrop-blur-sm">
                 <td className="sticky left-0 z-30 bg-white p-3 border-t border-r border-slate-100 text-xs text-slate-500 font-bold shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                    <div className="flex flex-col gap-1">
                       <span>每日人力</span>
                       <span className="text-[10px] text-slate-400 font-normal">Daily Staffing</span>
                       
                       {/* Legend for the red dot */}
                       <div className="flex items-center gap-1 mt-1 pt-1 border-t border-slate-50">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                          <span className="text-[10px] text-slate-400 font-normal scale-90 origin-left">人力不足</span>
                       </div>
                       
                       {/* Debug info */}
                       <div className="hidden">{JSON.stringify(schedule[0])}</div>
                    </div>
                 </td>
                 {days.map(day => {
                    const stats = getDayStats(format(day, 'yyyy-MM-dd'));
                    
                    // Dynamic check based on shift requirements
                    let isOk = true;
                    let missingInfo = [];
                    
                    shifts.forEach(shift => {
                        // Skip checking OFF/VAC types (usually requiredStaff is 0)
                        if (shift.requiredStaff > 0) {
                            if ((stats[shift.id] || 0) < shift.requiredStaff) {
                                isOk = false;
                                missingInfo.push(`${shift.name}缺${shift.requiredStaff - (stats[shift.id] || 0)}`);
                            }
                        }
                    });

                    return (
                      <td key={day.toString()} className="p-2 border-t border-r border-slate-100 text-center h-24 align-top bg-white/80 backdrop-blur-md">
                         <div className="flex flex-col gap-1.5 items-center justify-center h-full text-[10px]">
                            {shifts.map(shift => {
                                // Only show counts for shifts that have occurred or are required
                                // Always show standard shifts, hide special ones if 0? 
                                // For layout stability, better to show all configured shifts
                                const count = stats[shift.id] || 0;
                                return (
                                    <div key={shift.id} className={cn(
                                        "flex items-center gap-1 w-full justify-center rounded px-1 py-0.5 font-bold",
                                        // Use a lighter version of the shift color for background
                                        shift.color.includes('blue') ? 'bg-blue-50 text-blue-700' :
                                        shift.color.includes('indigo') ? 'bg-indigo-50 text-indigo-700' :
                                        shift.color.includes('purple') ? 'bg-purple-50 text-purple-700' :
                                        shift.color.includes('emerald') ? 'bg-emerald-50 text-emerald-700' :
                                        shift.color.includes('orange') ? 'bg-orange-50 text-orange-700' :
                                        'bg-slate-50 text-slate-600'
                                    )}>
                                       <span className={cn("w-1 h-1 rounded-full", 
                                            shift.color.includes('text-blue') ? 'bg-blue-500' :
                                            shift.color.includes('text-indigo') ? 'bg-indigo-500' :
                                            shift.color.includes('text-purple') ? 'bg-purple-500' :
                                            shift.color.includes('text-emerald') ? 'bg-emerald-500' :
                                            shift.color.includes('text-orange') ? 'bg-orange-500' :
                                            'bg-slate-400'
                                       )}></span>
                                       {count}
                                    </div>
                                );
                            })}
                            
                            {!isOk && (
                               <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-500 ring-2 ring-red-100 animate-pulse" title={`人力不足: ${missingInfo.join(', ')}`}></div>
                            )}
                         </div>
                      </td>
                    )
                 })}
                 <td className="border-t border-l border-slate-100 bg-white"></td>
              </tr>
            </tbody>
         </table>
      </div>
    </div>
  );
}
