
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { MOCK_NURSES } from '@/lib/data';

const WORKLOAD_DATA = MOCK_NURSES.map(n => ({
  name: n.name,
  hours: Math.floor(Math.random() * 40) + 140, // Mock 140-180 hours
  nightShifts: Math.floor(Math.random() * 5) + 2,
}));

const SHIFT_DISTRIBUTION = [
  { name: '白班 (D)', value: 45, color: '#6366f1' }, // Indigo 500
  { name: '小夜 (E)', value: 30, color: '#8b5cf6' }, // Violet 500
  { name: '大夜 (N)', value: 15, color: '#d946ef' }, // Fuchsia 500
  { name: '休假/其他', value: 10, color: '#f1f5f9' }, // Slate 100
];

export function ReportsView() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Workload Chart */}
         <div className="bg-white p-6 rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100">
            <div className="flex items-center justify-between mb-8">
               <div>
                  <h3 className="text-lg font-bold text-slate-800">人员工时统计</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1">本月累计工时排行</p>
               </div>
               <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
                  <span className="text-xs text-slate-500">正常工时</span>
               </div>
            </div>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WORKLOAD_DATA} layout="vertical" margin={{ left: 0, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" stroke="#cbd5e1" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={11} width={60} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                    itemStyle={{ color: '#1e293b', fontSize: '12px', fontWeight: 'bold' }}
                    labelStyle={{ color: '#64748b', fontSize: '10px', marginBottom: '4px' }}
                  />
                  <Bar dataKey="hours" fill="url(#colorHours)" radius={[0, 6, 6, 0]} barSize={16} name="工时 (h)" />
                  <defs>
                    <linearGradient id="colorHours" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
         </div>

         {/* Shift Distribution */}
         <div className="bg-white p-6 rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full -mr-10 -mt-10 blur-3xl"></div>
            
            <div className="mb-4 relative z-10">
               <h3 className="text-lg font-bold text-slate-800">班次分布比例</h3>
               <p className="text-xs text-slate-400 font-medium mt-1">各类班次占比分析</p>
            </div>
            
            <div className="h-[320px] flex items-center justify-center relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={SHIFT_DISTRIBUTION}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={4}
                    dataKey="value"
                    cornerRadius={6}
                    stroke="none"
                  >
                    {SHIFT_DISTRIBUTION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                     contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                     itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" iconSize={8} formatter={(value) => <span className="text-slate-500 text-xs font-medium ml-1">{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Text */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center mt-[-20px]">
                 <div className="text-3xl font-bold text-slate-800">100%</div>
                 <div className="text-[10px] text-slate-400 uppercase tracking-wider">Total</div>
              </div>
            </div>
         </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100">
         <div className="flex items-center justify-between mb-6">
             <div>
                <h3 className="text-lg font-bold text-slate-800">夜班负荷分布 (Night Shifts)</h3>
                <p className="text-xs text-slate-400 font-medium mt-1">监控夜班分配均衡性</p>
             </div>
         </div>
         <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WORKLOAD_DATA} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#cbd5e1" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="#cbd5e1" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="nightShifts" fill="#d946ef" radius={[6, 6, 0, 0]} barSize={32} name="夜班次数">
                     {WORKLOAD_DATA.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.nightShifts > 4 ? '#d946ef' : '#e879f9'} />
                     ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
}
