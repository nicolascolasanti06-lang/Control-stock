import React from 'react';
import { ActiveTab } from '../types';
import {
  Package,
  ShoppingCart,
  AlertTriangle,
  History,
  Truck,
  BarChart3,
} from 'lucide-react';

interface NavigationProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  lowStockCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  lowStockCount,
}) => {
  const tabs = [
    {
      id: 'inventory' as ActiveTab,
      label: 'Inventario de Stock',
      icon: Package,
    },
    {
      id: 'pos' as ActiveTab,
      label: 'Caja / Nueva Venta',
      icon: ShoppingCart,
    },
    {
      id: 'low-stock' as ActiveTab,
      label: 'Faltantes y Reposición',
      icon: AlertTriangle,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
    },
    {
      id: 'movements' as ActiveTab,
      label: 'Historial de Movimientos',
      icon: History,
    },
    {
      id: 'suppliers' as ActiveTab,
      label: 'Proveedores',
      icon: Truck,
    },
    {
      id: 'reports' as ActiveTab,
      label: 'Reportes y Finanzas',
      icon: BarChart3,
    },
  ];

  return (
    <nav className="bg-slate-900/90 border-b border-slate-800 sticky top-0 z-20 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`ml-1.5 px-2 py-0.5 text-[11px] font-bold rounded-full ${
                      isActive
                        ? 'bg-slate-950 text-amber-400'
                        : 'bg-rose-500 text-white animate-pulse'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
