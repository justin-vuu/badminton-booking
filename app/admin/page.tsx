'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AdminDashboard } from '@/components/admin-dashboard';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'admin123';

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      if (password === ADMIN_PASSWORD) {
        setIsLoggedIn(true);
        setPassword('');
        toast.success('Đăng nhập thành công');
      } else {
        toast.error('Mật khẩu không chính xác');
      }
      setLoading(false);
    }, 500);
  };

  if (isLoggedIn) {
    return <AdminDashboard onLogout={() => {
      setIsLoggedIn(false);
      setPassword('');
      toast.success('Đã đăng xuất');
    }} />;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg border border-border shadow-lg p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <Lock className="w-6 h-6 text-primary-foreground" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-foreground">Quản lý sân</h1>
            <p className="text-muted-foreground">Đăng nhập để quản lý đặt sân</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Mật khẩu admin</label>
              <Input
                type="password"
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Đang xử lý...' : 'Đăng nhập'}
            </Button>
          </form>

          <div className="text-xs text-muted-foreground text-center">
            <p>Để thay đổi mật khẩu, vui lòng cập nhật biến môi trường</p>
            <code className="text-xs bg-muted px-2 py-1 rounded block mt-1">NEXT_PUBLIC_ADMIN_PASSWORD</code>
          </div>
        </div>
      </div>
    </div>
  );
}
