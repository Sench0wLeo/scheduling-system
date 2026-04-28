import axios from 'axios';
import { Shift, Nurse, ScheduleCell } from '@/lib/data';

// Use window.location.hostname to automatically adapt to localhost or IP address
const hostname = typeof window !== 'undefined' ? window.location.hostname : '127.0.0.1';
const API_URL = `http://${hostname}:8001`;

const api = axios.create({
  baseURL: API_URL,
});

export const getShifts = async (): Promise<Shift[]> => {
  const response = await api.get('/shifts/');
  return response.data;
};

export const createShift = async (shift: Shift): Promise<Shift> => {
  const response = await api.post('/shifts/', shift);
  return response.data;
};

export const updateShift = async (id: string, shift: Shift): Promise<Shift> => {
  const response = await api.put(`/shifts/${id}`, shift);
  return response.data;
};

export const deleteShift = async (id: string): Promise<Shift> => {
  const response = await api.delete(`/shifts/${id}`);
  return response.data;
};

export const getNurses = async (): Promise<Nurse[]> => {
  const response = await api.get('/nurses/');
  return response.data;
};

export const createNurse = async (nurse: Nurse): Promise<Nurse> => {
  const response = await api.post('/nurses/', nurse);
  return response.data;
};

export const updateNurse = async (id: string, nurse: Nurse): Promise<Nurse> => {
  const response = await api.put(`/nurses/${id}`, nurse);
  return response.data;
};

export const deleteNurse = async (id: string): Promise<Nurse> => {
  const response = await api.delete(`/nurses/${id}`);
  return response.data;
};

export const getSchedules = async (startDate?: string, endDate?: string): Promise<ScheduleCell[]> => {
  const params: any = {};
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;
  
  const response = await api.get('/schedules/', { params });
  return response.data;
};

export const createSchedule = async (schedule: ScheduleCell): Promise<ScheduleCell> => {
  const response = await api.post('/schedules/', schedule);
  return response.data;
};

export const createSchedulesBulk = async (schedules: ScheduleCell[]): Promise<ScheduleCell[]> => {
  const response = await api.post('/schedules/bulk', schedules);
  return response.data;
};

export const initData = async () => {
  await api.post('/init-data/');
};
