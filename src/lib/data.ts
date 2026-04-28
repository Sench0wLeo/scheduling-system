
export type ShiftType = 'D' | 'E' | 'N' | 'OFF' | 'VAC';

export interface Shift {
  id: ShiftType;
  name: string;
  color: string;
  startTime: string;
  endTime: string;
  requiredStaff: number;
}

export interface Nurse {
  id: string;
  name: string;
  level: 'N1' | 'N2' | 'N3' | 'N4'; // Seniority
  department: string;
  maxConsecutiveDays: number;
  preferredShifts: ShiftType[];
  avatar: string;
}

export interface ScheduleCell {
  nurseId: string;
  date: string; // YYYY-MM-DD
  shiftId: ShiftType;
  isLocked?: boolean; // For manual overrides
}

export const MOCK_SHIFTS: Shift[] = [
  { id: 'D', name: '白班', color: 'bg-blue-100 text-blue-700 border-blue-200', startTime: '08:00', endTime: '16:00', requiredStaff: 4 },
  { id: 'E', name: '小夜', color: 'bg-indigo-100 text-indigo-700 border-indigo-200', startTime: '16:00', endTime: '00:00', requiredStaff: 3 },
  { id: 'N', name: '大夜', color: 'bg-purple-100 text-purple-700 border-purple-200', startTime: '00:00', endTime: '08:00', requiredStaff: 2 },
  { id: 'OFF', name: '休息', color: 'bg-slate-100 text-slate-500 border-slate-200', startTime: '-', endTime: '-', requiredStaff: 0 },
  { id: 'VAC', name: '休假', color: 'bg-orange-100 text-orange-700 border-orange-200', startTime: '-', endTime: '-', requiredStaff: 0 },
];

export const MOCK_NURSES: Nurse[] = [
  { id: '1', name: '张晓雅', level: 'N3', department: 'ICU', maxConsecutiveDays: 4, preferredShifts: ['D', 'E', 'N'], avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=1' },
  { id: '2', name: '李子涵', level: 'N2', department: 'ICU', maxConsecutiveDays: 5, preferredShifts: ['D', 'E'], avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=2' },
  { id: '3', name: '王伟', level: 'N4', department: 'ICU', maxConsecutiveDays: 3, preferredShifts: ['D'], avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=3' },
  { id: '4', name: '陈静', level: 'N1', department: 'ICU', maxConsecutiveDays: 5, preferredShifts: ['N', 'E'], avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=4' },
  { id: '5', name: '刘洋', level: 'N2', department: 'ICU', maxConsecutiveDays: 4, preferredShifts: ['D', 'E', 'N'], avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=5' },
  { id: '6', name: '赵敏', level: 'N3', department: 'ICU', maxConsecutiveDays: 4, preferredShifts: ['D', 'N'], avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=6' },
  { id: '7', name: '孙强', level: 'N2', department: 'ICU', maxConsecutiveDays: 5, preferredShifts: ['E', 'N'], avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=7' },
  { id: '8', name: '周琳', level: 'N1', department: 'ICU', maxConsecutiveDays: 4, preferredShifts: ['D', 'E'], avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=8' },
];
