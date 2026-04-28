
import React from 'react';
import { Users, Calendar, AlertCircle, CheckCircle2, ArrowRight, MoreHorizontal } from 'lucide-react';

export function DashboardView({ onChangeTab }: { onChangeTab: (tab: string) => void }) {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="今日在岗" 
          value="12" 
          unit="人"
          trend="+2 (支援)" 
          trendUp={true}
          icon={Users} 
          gradient="from-blue-500 to-blue-600" 
          shadow="shadow-blue-500/20"
        />
        <StatCard 
          title="本月排班" 
          value="98" 
          unit="%"
          trend="待发布" 
          trendUp={false} // Neutral
          icon={Calendar} 
          gradient="from-indigo-500 to-violet-600" 
          shadow="shadow-indigo-500/20"
        />
        <StatCard 
          title="换班申请" 
          value="3" 
          unit="待审批"
          trend="需处理" 
          trendWarning={true}
          icon={AlertCircle} 
          gradient="from-orange-400 to-amber-500" 
          shadow="shadow-orange-500/20"
        />
        <StatCard 
          title="科室工时" 
          value="1,240" 
          unit="h"
          trend="符合预期" 
          trendUp={true}
          icon={CheckCircle2} 
          gradient="from-emerald-400 to-teal-500" 
          shadow="shadow-emerald-500/20"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Schedule Widget */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <div>
               <h3 className="text-lg font-bold text-slate-800">今日排班概览</h3>
               <p className="text-sm text-slate-400 font-medium mt-1">2025年12月05日 · 星期五</p>
            </div>
            <button onClick={() => onChangeTab('schedule')} className="text-sm text-indigo-600 font-semibold hover:bg-indigo-50 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1">
              查看全部 <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="p-6 space-y-4 bg-slate-50/30">
            <ShiftRow 
              label="白班 (Day)" 
              time="08:00 - 16:00"
              staff={['张晓雅', '李子涵', '刘洋', '周琳']} 
              color="bg-blue-50/50 border-blue-100 text-blue-700" 
              dot="bg-blue-500"
            />
            <ShiftRow 
              label="小夜 (Evening)" 
              time="16:00 - 00:00"
              staff={['孙强', '陈静', '赵敏']} 
              color="bg-indigo-50/50 border-indigo-100 text-indigo-700" 
              dot="bg-indigo-500"
            />
            <ShiftRow 
              label="大夜 (Night)" 
              time="00:00 - 08:00"
              staff={['王伟', '张三']} 
              color="bg-purple-50/50 border-purple-100 text-purple-700" 
              dot="bg-purple-500"
            />
          </div>
        </div>

        {/* Quick Actions & Notices */}
        <div className="space-y-6">
           <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl shadow-xl shadow-indigo-900/20 p-6 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
              <h3 className="text-lg font-bold relative z-10">快捷操作</h3>
              <p className="text-indigo-100 text-sm mb-6 relative z-10">常用功能的快速入口</p>
              
              <div className="space-y-3 relative z-10">
                <DarkActionButton onClick={() => onChangeTab('schedule')} title="一键智能排班" />
                <DarkActionButton onClick={() => onChangeTab('staff')} title="人员档案管理" />
                <DarkActionButton onClick={() => onChangeTab('shifts')} title="调整班次规则" />
              </div>
           </div>

           <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 p-6">
               <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800">系统通知</h3>
                  <MoreHorizontal className="w-4 h-4 text-slate-400" />
               </div>
               <div className="space-y-4">
                  <NoticeItem title="12月排班表需在周五前发布" time="2小时前" urgent />
                  <NoticeItem title="王伟提交了12/10的换班申请" time="5小时前" />
                  <NoticeItem title="新增人员张小凡已入职" time="昨天" />
               </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, unit, trend, trendUp, trendWarning, icon: Icon, gradient, shadow }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
      <div className="relative z-10 flex justify-between items-start">
        <div>
          <p className="text-slate-500 text-sm font-medium mb-2">{title}</p>
          <div className="flex items-baseline gap-1.5">
             <h4 className="text-3xl font-bold text-slate-900 tracking-tight">{value}</h4>
             <span className="text-sm text-slate-400 font-medium">{unit}</span>
          </div>
          <div className={`flex items-center gap-1.5 mt-3 text-xs font-semibold px-2.5 py-1 rounded-full w-fit
             ${trendWarning ? 'bg-orange-50 text-orange-600' : 
               trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-600'}
          `}>
            {trend}
          </div>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white ${shadow} group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

function ShiftRow({ label, time, staff, color, dot }: any) {
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-[200px]">
         <div className={`w-2 h-2 rounded-full ${dot}`}></div>
         <div>
            <div className="font-bold text-slate-800 text-sm">{label}</div>
            <div className="text-xs text-slate-400 font-medium">{time}</div>
         </div>
      </div>
      <div className="flex -space-x-2 overflow-hidden pl-5 sm:pl-0">
        {staff.map((s: string, i: number) => (
          <div key={i} className="w-9 h-9 rounded-full bg-white border-2 border-white flex items-center justify-center text-xs font-bold text-slate-600 shadow-sm ring-1 ring-slate-100" title={s}>
            {s[0]}
          </div>
        ))}
        <div className="w-9 h-9 rounded-full bg-slate-50 border-2 border-white flex items-center justify-center text-xs font-bold text-slate-500 shadow-sm ring-1 ring-slate-100">
          +{staff.length}
        </div>
      </div>
    </div>
  )
}

function DarkActionButton({ title, onClick }: any) {
  return (
    <button onClick={onClick} className="w-full text-left p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/5 transition-all flex items-center justify-between group">
      <span className="font-medium text-white text-sm">{title}</span>
      <ArrowRight className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all" />
    </button>
  )
}

function NoticeItem({ title, time, urgent }: any) {
  return (
     <div className="flex items-start gap-3 pb-3 border-b border-slate-50 last:border-0 last:pb-0">
        <div className={`w-2 h-2 rounded-full mt-1.5 ${urgent ? 'bg-red-500 animate-pulse' : 'bg-slate-300'}`}></div>
        <div>
           <p className="text-sm font-medium text-slate-700 line-clamp-1">{title}</p>
           <p className="text-xs text-slate-400 mt-0.5">{time}</p>
        </div>
     </div>
  )
}
