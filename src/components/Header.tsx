import React from 'react';
import { Wrench, ShieldCheck, Download, RefreshCw, AlertCircle, ShoppingBag, PackageCheck } from 'lucide-react';
import { Product } from '../types';
import { formatCurrency } from '../utils/formatters';

interface HeaderProps {
  products: Product[];
  lowStockCount: number;
  onOpenBackupModal: () => void;
  onQuickPosClick: () => void;
  todaySalesTotal: number;
}

export const Header: React.FC<HeaderProps> = ({
  products,
  lowStockCount,
  onOpenBackupModal,
  onQuickPosClick,
  todaySalesTotal,
}) => {
  const totalStockItems = products.reduce((acc, p) => acc + p.stock, 0);
  const totalInventoryValue = products.reduce((acc, p) => acc + p.stock * p.sellingPrice, 0);

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Store Title */}
          <div className="flex items-center space-x-3">
            <div className="h-11 w-11 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
              <Wrench className="h-6 w-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold tracking-tight text-white">
                  Ferretería <span className="text-amber-400 font-semibold">Stock & Control</span>
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Sin Contraseña (Ingreso Libre)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Gestión de inventario, precios y caja de mostrador rápida
              </p>
            </div>
          </div>

          {/* Quick Metrics & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Total Inventory Value */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-lg px-3 py-1.5 flex items-center space-x-2">
              <PackageCheck className="w-4 h-4 text-sky-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">Valor Stock</p>
                <p className="text-sm font-bold text-sky-300">{formatCurrency(totalInventoryValue)}</p>
              </div>
            </div>

            {/* Today Sales */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-lg px-3 py-1.5 flex items-center space-x-2">
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">Ventas Hoy</p>
                <p className="text-sm font-bold text-emerald-400">{formatCurrency(todaySalesTotal)}</p>
              </div>
            </div>

            {/* Low stock alert quick indicator */}
            {lowStockCount > 0 ? (
              <div className="bg-rose-950/60 border border-rose-500/40 rounded-lg px-3 py-1.5 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-400 animate-pulse" />
                <div>
                  <p className="text-[10px] text-rose-300 uppercase font-semibold tracking-wider">Stock Mínimo</p>
                  <p className="text-sm font-bold text-rose-400">{lowStockCount} para reordenar</p>
                </div>
              </div>
            ) : null}

            {/* POS shortcut button */}
            <button
              onClick={onQuickPosClick}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-2 rounded-lg transition text-xs sm:text-sm flex items-center space-x-1.5 shadow-sm active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Venta en Mostrador</span>
            </button>

            {/* Backup / Data options button */}
            <button
              onClick={onOpenBackupModal}
              title="Copia de seguridad y Exportar datos"
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2.5 py-2 rounded-lg transition text-xs flex items-center space-x-1 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Respaldos</span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
