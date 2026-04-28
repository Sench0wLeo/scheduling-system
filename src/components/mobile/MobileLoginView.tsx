import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { getNurses } from '@/services/api';
import { Nurse } from '@/lib/data';
import { Loader2 } from 'lucide-react';

interface MobileLoginViewProps {
  onLogin: (user: Nurse) => void;
}

export function MobileLoginView({ onLogin }: MobileLoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Verify password (default is 111111)
      if (password !== '111111') {
        setError('密码错误，默认密码为 111111');
        setLoading(false);
        return;
      }

      // 2. Fetch all nurses to find the matching ID
      // In a real app, this would be a proper login endpoint
      const nurses = await getNurses();
      const user = nurses.find(n => n.id === username);

      if (user) {
        onLogin(user);
      } else {
        setError('找不到该工号 (Nurse ID)');
      }
    } catch (err) {
      console.error('Login failed', err);
      setError('登录失败，请检查网络');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 p-6 justify-center">
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-indigo-200">
          <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">排班助手</h1>
        <p className="text-slate-500 mt-2 text-sm">Efficient Nursing Scheduling</p>
      </div>

      <Card className="p-6 border-none shadow-lg">
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">工号 / Nurse ID</label>
            <Input 
              type="text" 
              placeholder="请输入您的工号 (如: 1, 2...)" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-11 bg-slate-50"
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">密码 / Password</label>
            <Input 
              type="password" 
              placeholder="默认密码: 111111" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 bg-slate-50"
            />
          </div>

          {error && (
            <div className="text-red-500 text-xs bg-red-50 p-2 rounded flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-base font-medium"
            disabled={loading}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : '登录'}
          </Button>
        </form>
      </Card>

      <p className="text-center text-xs text-slate-400 mt-8">
        遇到问题？请联系护士长或系统管理员
      </p>
    </div>
  );
}
