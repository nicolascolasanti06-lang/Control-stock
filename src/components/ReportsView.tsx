import React from 'react';
import { Product, SaleRecord } from '../types';
import { formatCurrency } from '../utils/formatters';
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  Package,
  Layers,
  AlertTriangle,
  ShoppingBag,
} from 'lucide-react';

interface ReportsViewProps {
  products: Product[];
  sales: SaleRecord[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ products, sales }) => {
  // Financial metrics
  const totalCostValue = products.reduce((acc, p) => acc + p.stock * p.costPrice, 0);
  const totalSellingValue = products.reduce((acc, p) => acc + p.stock * p.sellingPrice, 0);
  const totalPotentialProfit = Math.max(0, totalSellingValue - totalCostValue);

  const totalStockUnits = products.reduce((acc, p) => acc + p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;

  // Sales totals
  const totalSalesCount = sales.length;
  const totalRevenue = sales.reduce((acc, s) => acc + s.totalAmount, 0);

  // Category breakdown
  const categoryStats = React.useMemo(() => {
    const map = new Map<string, { count: number; value: number; units: number }>();

    products.forEach((p) => {
      const current = map.get(p.category) || { count: 0, value: 0, units: 0 };
      map.set(p.category, {
        count: current.count + 1,
        value: current.value + p.stock * p.sellingPrice,
        units: current.units + p.stock,
      });
    });

    return Array.from(map.entries())
      .map(([category, data]) => ({
        category,
        ...data,
      }))
      .sort((a, b) => b.value - a.value);
  }, [products]);

  return (
    <div className="space-y-6">
      
      {/* Top Financial Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Valorización en Costo</span>
            <DollarSign className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-xl font-bold text-sky-300 font-mono">
            {formatCurrency(totalCostValue)}
          </p>
          <p className="text-[10px] text-slate-500">Inversión neta en mercadería en local</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Valorización en Venta</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl font-bold text-amber-400 font-mono">
            {formatCurrency(totalSellingValue)}
          </p>
          <p className="text-[10px] text-slate-500">Valor total estimado de venta en mostrador</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Ganancia Bruta Potencial</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xl font-bold text-emerald-400 font-mono">
            {formatCurrency(totalPotentialProfit)}
          </p>
          <p className="text-[10px] text-slate-500">Margen bruto proyectado del stock total</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Ventas Registradas</span>
            <ShoppingBag className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-xl font-bold text-slate-100 font-mono">
            {formatCurrency(totalRevenue)}
          </p>
          <p className="text-[10px] text-slate-500">{totalSalesCount} operaciones realizadas</p>
        </div>

      </div>

      {/* Category Breakdown Progress Bars */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
          <Layers className="w-5 h-5 text-amber-400" />
          <h3 className="font-bold text-slate-100 text-base">Distribución del Stock por Categoría</h3>
        </div>

        <div className="space-y-3">
          {categoryStats.map((stat) => {
            const percentage = totalSellingValue > 0
              ? Math.round((stat.value / totalSellingValue) * 100)
              : 0;

            return (
              <div key={stat.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">{stat.category}</span>
                  <div className="flex items-center space-x-3 font-mono">
                    <span className="text-slate-400">{stat.units} un. ({stat.count} art.)</span>
                    <span className="font-bold text-amber-400">{formatCurrency(stat.value)} ({percentage}%)</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-amber-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
