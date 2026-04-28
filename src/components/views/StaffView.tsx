import React, { useState, useEffect } from 'react';
import { type Nurse, type ShiftType } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Search, Filter, MoreHorizontal, Pencil, Trash2, X } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import { getNurses, createNurse, updateNurse, deleteNurse } from '@/services/api';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export function StaffView() {
  const [nurses, setNurses] = useState<Nurse[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentNurseId, setCurrentNurseId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Nurse>>({
    name: '',
    level: 'N1',
    department: 'ICU',
    maxConsecutiveDays: 4,
    preferredShifts: [],
    avatar: '',
  });

  const fetchNurses = async () => {
    try {
      const data = await getNurses();
      setNurses(data);
    } catch (error) {
      console.error("Failed to fetch nurses", error);
      toast.error("获取人员列表失败");
    }
  };

  useEffect(() => {
    fetchNurses();
  }, []);

  const filteredNurses = nurses.filter(nurse => 
    nurse.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    nurse.id.includes(searchQuery) ||
    nurse.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleShiftToggle = (shift: ShiftType) => {
    setFormData(prev => {
      const shifts = prev.preferredShifts || [];
      if (shifts.includes(shift)) {
        return { ...prev, preferredShifts: shifts.filter(s => s !== shift) };
      } else {
        return { ...prev, preferredShifts: [...shifts, shift] };
      }
    });
  };

  const openAddDialog = () => {
    setIsEditMode(false);
    setFormData({
      name: '',
      level: 'N1',
      department: 'ICU',
      maxConsecutiveDays: 4,
      preferredShifts: ['D', 'E', 'N'],
      avatar: `https://api.dicebear.com/7.x/miniavs/svg?seed=${Date.now()}`, // Reliable random avatar service
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (nurse: Nurse) => {
    setIsEditMode(true);
    setCurrentNurseId(nurse.id);
    setFormData({ ...nurse });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (!formData.name) {
        toast.error("请输入姓名");
        return;
      }

      const nurseData = {
        ...formData,
        id: isEditMode ? currentNurseId! : String(Date.now()), // Simple ID generation
        // Ensure types
        maxConsecutiveDays: Number(formData.maxConsecutiveDays),
      } as Nurse;

      if (isEditMode && currentNurseId) {
        await updateNurse(currentNurseId, nurseData);
        toast.success("人员信息更新成功");
      } else {
        await createNurse(nurseData);
        toast.success("新增人员成功");
      }
      
      setIsDialogOpen(false);
      fetchNurses();
    } catch (error) {
      console.error(error);
      toast.error("保存失败");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("确定要删除这位人员吗？此操作无法撤销。")) {
      try {
        await deleteNurse(id);
        toast.success("删除成功");
        fetchNurses();
      } catch (error) {
        console.error(error);
        toast.error("删除失败");
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
         <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              type="text" 
              placeholder="搜索人员姓名、工号、科室..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white border-none shadow-sm rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white/50 transition-all placeholder:text-slate-400 text-slate-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
         </div>
         <div className="flex gap-3">
            <Button variant="outline" className="gap-2 rounded-xl border-slate-200 hover:bg-slate-50 hover:text-slate-900 font-medium">
               <Filter className="w-4 h-4" /> 筛选
            </Button>
            <Button onClick={openAddDialog} className="bg-indigo-600 hover:bg-indigo-700 gap-2 rounded-xl shadow-lg shadow-indigo-500/20 font-medium transition-all hover:scale-[1.02]">
               <Plus className="w-4 h-4" /> 新增人员
            </Button>
         </div>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-slate-100">
              <TableHead className="w-[80px] pl-6">头像</TableHead>
              <TableHead className="text-xs font-bold text-slate-500 uppercase tracking-wider">姓名</TableHead>
              <TableHead className="text-xs font-bold text-slate-500 uppercase tracking-wider">层级</TableHead>
              <TableHead className="text-xs font-bold text-slate-500 uppercase tracking-wider">部门</TableHead>
              <TableHead className="text-xs font-bold text-slate-500 uppercase tracking-wider">偏好班次</TableHead>
              <TableHead className="text-xs font-bold text-slate-500 uppercase tracking-wider">连续工作限制</TableHead>
              <TableHead className="text-right pr-6 text-xs font-bold text-slate-500 uppercase tracking-wider">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredNurses.map((nurse) => (
              <TableRow key={nurse.id} className="hover:bg-slate-50/50 border-slate-100 transition-colors">
                <TableCell className="pl-6 py-4">
                   <div className="relative w-10 h-10">
                      <Avatar className="w-10 h-10 border-2 border-white shadow-sm">
                        <AvatarImage src={nurse.avatar} alt={nurse.name} className="object-cover" />
                        <AvatarFallback className="bg-slate-100 text-slate-500">{nurse.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${nurse.level === 'N4' ? 'bg-purple-500' : 'bg-emerald-500'}`}></div>
                   </div>
                </TableCell>
                <TableCell className="font-bold text-slate-800">{nurse.name}</TableCell>
                <TableCell>
                   <span className={`px-2.5 py-1 rounded-md text-xs font-bold border
                      ${nurse.level === 'N1' ? 'bg-slate-50 text-slate-600 border-slate-200' : ''}
                      ${nurse.level === 'N2' ? 'bg-blue-50 text-blue-600 border-blue-100' : ''}
                      ${nurse.level === 'N3' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : ''}
                      ${nurse.level === 'N4' ? 'bg-purple-50 text-purple-600 border-purple-100' : ''}
                   `}>
                     {nurse.level}
                   </span>
                </TableCell>
                <TableCell>
                   <div className="flex items-center gap-2 text-slate-600 text-sm font-medium">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                      {nurse.department}
                   </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1.5">
                    {nurse.preferredShifts.map(s => (
                      <span key={s} className="px-2 py-0.5 bg-slate-100 rounded-md text-[10px] text-slate-500 font-bold border border-slate-200">{s}</span>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                   <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                         <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${(nurse.maxConsecutiveDays / 7) * 100}%` }}></div>
                      </div>
                      <span className="text-slate-500 text-xs font-medium">{nurse.maxConsecutiveDays} 天</span>
                   </div>
                </TableCell>
                <TableCell className="text-right pr-6">
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <button type="button" className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(nurse)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        编辑
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(nurse.id)} className="text-red-600 focus:text-red-600 focus:bg-red-50">
                        <Trash2 className="w-4 h-4 mr-2" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{isEditMode ? '编辑人员' : '新增人员'}</DialogTitle>
            <DialogDescription>
              请填写人员的基本信息。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                姓名
              </Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="level" className="text-right">
                层级
              </Label>
              <select
                id="level"
                name="level"
                value={formData.level}
                onChange={handleInputChange}
                className="col-span-3 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="N1">N1</option>
                <option value="N2">N2</option>
                <option value="N3">N3</option>
                <option value="N4">N4</option>
              </select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="department" className="text-right">
                部门
              </Label>
              <Input
                id="department"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="maxConsecutiveDays" className="text-right">
                连续工作
              </Label>
              <Input
                id="maxConsecutiveDays"
                name="maxConsecutiveDays"
                type="number"
                value={formData.maxConsecutiveDays}
                onChange={handleInputChange}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label className="text-right pt-2">
                偏好班次
              </Label>
              <div className="col-span-3 flex flex-wrap gap-2">
                {(['D', 'E', 'N'] as ShiftType[]).map((shift) => (
                  <Badge 
                    key={shift}
                    variant={formData.preferredShifts?.includes(shift) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => handleShiftToggle(shift)}
                  >
                    {shift}
                  </Badge>
                ))}
              </div>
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
