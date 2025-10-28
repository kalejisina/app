import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { LogOut, Menu, X, Home, Users, Clock, TrendingUp, DollarSign, FileText, Wallet as WalletIcon, Settings, Shield } from 'lucide-react';

const Layout = ({ children, user, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { name: 'داشبورد', path: '/dashboard', icon: Home },
    { name: 'تنظیمات شرکت', path: '/company-settings', icon: Settings },
    { name: 'پرسنل', path: '/employees', icon: Users },
    { name: 'ساعات کاری', path: '/working-hours', icon: Clock },
    { name: 'حضور و غیاب', path: '/attendance', icon: TrendingUp },
    { name: 'تنظیمات حقوق', path: '/salary-settings', icon: DollarSign },
    { name: 'لیست حقوق', path: '/salary-list', icon: FileText },
    { name: 'کیف پول', path: '/wallet', icon: WalletIcon },
  ];

  if (user?.role === 'super_admin') {
    menuItems.push({ name: 'سوپر ادمین', path: '/super-admin', icon: Shield });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-teal-50">
      {/* Sidebar */}
      <aside className={`fixed top-0 right-0 z-50 h-full w-72 bg-gradient-to-b from-gray-900 to-gray-800 text-white transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'} lg:translate-x-0 shadow-2xl`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold">سیستم HR</h2>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition-colors group"
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-5 h-5 group-hover:text-cyan-400 transition-colors" />
                <span className="group-hover:text-cyan-400 transition-colors">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-700">
          <div className="mb-4 p-3 bg-white/5 rounded-xl">
            <p className="text-sm text-gray-400">کاربر</p>
            <p className="font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10"
            onClick={onLogout}
          >
            <LogOut className="ml-2 w-5 h-5" />
            خروج
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:mr-72">
        {/* Top Bar */}
        <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-40 shadow-sm">
          <div className="flex items-center justify-between px-6 py-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex-1"></div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default Layout;
