import React from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { 
  UserGroupIcon, 
  Target02Icon, 
  ChartPie, 
  Settings02Icon,
  Menu01Icon,
  DashboardSpeed02Icon,
  Logout01Icon,
  PackageIcon 
} from '@hugeicons/core-free-icons';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, setIsOpen, activeTab, setActiveTab }) => {

  const { isAdmin } = useAuth();
  const { logout } = useAuth();

  const menus = [
    { id: 'sales', label: 'Tim Sales', icon: UserGroupIcon, protected: false },
    { id: 'prospek', label: 'Prospek', icon: Target02Icon, protected: false },
    { id: 'laporan', label: 'Laporan', icon: ChartPie, protected: false },
    { id: 'produk', label: 'Produk', icon: PackageIcon, protected: true }, // Admin only
    { id: 'kpi', label: 'KPI', icon: DashboardSpeed02Icon, protected: true }, // Protected
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings02Icon, protected: false },
  ];

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transition-all duration-300 ease-in-out 
      ${isOpen ? 'w-52' : 'w-16'} lg:static lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
      
      <div className="flex flex-col h-full">
        {/* Logo Section */}
        <div className="h-14 flex items-center px-4 border-b border-slate-50 dark:border-slate-700">
          <img
            src="/logo/KSD32.png"
            alt="Kawal Sampai DEAL"
            className="w-8 h-8 rounded-lg object-contain shrink-0"
          />
          {isOpen && (
            <span className="ml-2.5 font-bold text-[13px] text-slate-800 dark:text-slate-100 truncate">
              Kawal Sampai DEAL
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2.5 space-y-1">
          {menus.map((item) => {
            const isLocked = item.protected && !isAdmin;
            return (
              <button
                key={item.id}
                disabled={isLocked}
                onClick={() => !isLocked && setActiveTab(item.id)}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-all group relative
                  ${isLocked ? 'opacity-40 cursor-not-allowed filter grayscale' : ''}
                  ${activeTab === item.id 
                    ? 'bg-indigo-50 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
              >
                <HugeiconsIcon icon={item.icon} size={20} className="shrink-0" />
                {isOpen && <span className="ml-3 text-[13px] font-medium truncate">{item.label}</span>}
                {isLocked && isOpen && <span className="ml-auto text-[10px] bg-slate-200 dark:bg-slate-600 px-1.5 rounded text-slate-500 dark:text-slate-400 uppercase">special</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-2.5 border-t border-slate-50 dark:border-slate-700">
          <button className="w-full flex items-center px-3 py-2.5 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all" onClick={logout}>
            <HugeiconsIcon icon={Logout01Icon} size={20} className="shrink-0" />
            {isOpen && <span className="ml-3 text-[13px] font-medium">Keluar</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;