import React, { useState, useEffect } from 'react';
import { type Shift } from '@/lib/data';
import { Clock, Users, Edit2, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getShifts, createShift, updateShift, deleteShift } from '@/services/api';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ShiftView() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentShiftId, setCurrentShiftId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Shift>>({
    id: '',
    name: '',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    startTime: '08:00',
    endTime: '16:00',
    requiredStaff: 2,
  });

  const fetchShifts = async () => {
    try {
      const data = await getShifts();
      setShifts(data);
    } catch (error) {
      console.error("Failed to fetch shifts", error);
    }
  };

  useEffect(() => {
    fetchShifts();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openAddDialog = () => {
    setIsEditMode(false);
    setFormData({
      id: '',
      name: '',
      color: 'bg-blue-100 text-blue-700 border-blue-200',
      startTime: '08:00',
      endTime: '16:00',
      requiredStaff: 2,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (shift: Shift) => {
    setIsEditMode(true);
    setCurrentShiftId(shift.id);
    setFormData({ ...shift });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (!formData.id || !formData.name) {
        toast.error("请填写完整信息");
        return;
      }

      const shiftData = {
        ...formData,
        // Ensure types
        requiredStaff: Number(formData.requiredStaff),
      } as Shift;

      if (isEditMode && currentShiftId) {
        await updateShift(currentShiftId, shiftData);
        toast.success("班次更新成功");
      } else {
        await createShift(shiftData);
        toast.success("新增班次成功");
      }
      
      setIsDialogOpen(false);
      fetchShifts();
    } catch (error) {
      console.error(error);
      toast.error("保存失败");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("确定要删除这个班次吗？")) {
      try {
        await deleteShift(id);
        toast.success("删除成功");
        fetchShifts();
      } catch (error) {
        console.error(error);
        toast.error("删除失败");
      }
    }
  };

  return (
    <div className="space-y-8 p-1">
       <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-slate-800 tracking-tight">班次定义</h3>
            <p className="text-sm text-slate-500 mt-1">设置各个班次的时间段、颜色标识及最低人力要求</p>
          </div>
          <Button onClick={openAddDialog} className="relative z-10 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 rounded-xl px-6">添加新班次</Button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shifts.map((shift) => (
             <div key={shift.id} className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 transition-all duration-300 relative">
                <div className={`h-1.5 ${shift.color.split(' ')[0]} w-full rounded-t-2xl`}></div>
                <div className="p-6 space-y-6">
                   <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                         <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold shadow-sm ring-1 ring-slate-100 ${shift.color}`}>
                            {shift.id}
                         </div>
                         <div>
                            <h4 className="font-bold text-slate-900 text-lg">{shift.name}</h4>
                            <div className="flex items-center gap-1.5 mt-0.5">
                               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                               <p className="text-xs text-slate-500 font-medium">启用中</p>
                            </div>
                         </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/20 z-10 relative">
                             <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="z-50 min-w-[8rem] bg-white shadow-lg border border-slate-100 rounded-xl p-1.5">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openEditDialog(shift); }} className="cursor-pointer flex items-center px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg outline-none transition-colors">
                            <Pencil className="w-4 h-4 mr-2.5 text-slate-400" />
                            编辑班次
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleDelete(shift.id); }} className="cursor-pointer flex items-center px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-lg outline-none transition-colors mt-1">
                            <Trash2 className="w-4 h-4 mr-2.5" />
                            删除班次
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                   </div>
                   
                   <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm p-3 bg-slate-50/50 rounded-xl border border-slate-100 transition-colors">
                         <div className="flex items-center gap-2.5 text-slate-500">
                            <Clock className="w-4 h-4" />
                            <span className="font-medium">时间段</span>
                         </div>
                         <span className="font-bold text-slate-700 font-mono">{shift.startTime} - {shift.endTime}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm p-3 bg-slate-50/50 rounded-xl border border-slate-100 transition-colors">
                         <div className="flex items-center gap-2.5 text-slate-500">
                            <Users className="w-4 h-4" />
                            <span className="font-medium">最低人力</span>
                         </div>
                         <span className="font-bold text-slate-700">{shift.requiredStaff} 人</span>
                      </div>
                   </div>
                </div>
             </div>
          ))}
          
          <div onClick={openAddDialog} className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-6 text-slate-400 hover:bg-slate-100 hover:border-slate-300 hover:text-slate-600 transition-all cursor-pointer group min-h-[240px]">
             <div className="w-14 h-14 rounded-full bg-white border border-slate-200 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
                <span className="text-3xl font-light text-slate-300 group-hover:text-indigo-500 transition-colors">+</span>
             </div>
             <span className="font-semibold text-sm">自定义新班次</span>
             <span className="text-xs text-slate-400 mt-1">点击添加特殊班次</span>
          </div>
       </div>

       <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{isEditMode ? '编辑班次' : '新增班次'}</DialogTitle>
            <DialogDescription>
              设置班次代码、名称及时间规则。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="id" className="text-right">
                代码
              </Label>
              <Input
                id="id"
                name="id"
                value={formData.id}
                onChange={handleInputChange}
                disabled={isEditMode} // ID cannot be changed once created
                placeholder="例如: M"
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                名称
              </Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="例如: 早班"
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="startTime" className="text-right">
                开始
              </Label>
              <Input
                id="startTime"
                name="startTime"
                type="time"
                value={formData.startTime}
                onChange={handleInputChange}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="endTime" className="text-right">
                结束
              </Label>
              <Input
                id="endTime"
                name="endTime"
                type="time"
                value={formData.endTime}
                onChange={handleInputChange}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="requiredStaff" className="text-right">
                最低人力
              </Label>
              <Input
                id="requiredStaff"
                name="requiredStaff"
                type="number"
                value={formData.requiredStaff}
                onChange={handleInputChange}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="color" className="text-right">
                颜色样式
              </Label>
              <select
                id="color"
                name="color"
                value={formData.color}
                onChange={handleInputChange}
                className="col-span-3 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="bg-blue-100 text-blue-700 border-blue-200">蓝色 (白班)</option>
                <option value="bg-indigo-100 text-indigo-700 border-indigo-200">靛青 (小夜)</option>
                <option value="bg-purple-100 text-purple-700 border-purple-200">紫色 (大夜)</option>
                <option value="bg-emerald-100 text-emerald-700 border-emerald-200">绿色</option>
                <option value="bg-amber-100 text-amber-700 border-amber-200">琥珀色</option>
                <option value="bg-rose-100 text-rose-700 border-rose-200">玫瑰红</option>
                <option value="bg-slate-100 text-slate-500 border-slate-200">灰色 (休息)</option>
                <option value="bg-orange-100 text-orange-700 border-orange-200">橙色 (休假)</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
