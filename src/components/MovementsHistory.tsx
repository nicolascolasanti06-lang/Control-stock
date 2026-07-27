import React, { useState, useMemo } from 'react';
import { StockMovement, MovementType } from '../types';
import { formatDate } from '../utils/formatters';
import {
  History,
  Search,
  ArrowDownRight,
  ArrowUpRight,
  RefreshCw,
  Filter,
} from 'lucide-react';

interface MovementsHistoryProps {
  movements: StockMovement[];
}

export const MovementsHistory: React.FC<MovementsHistoryProps> = ({ movements }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('TODOS');

  const filteredMovements = useMemo(() => {
    return movements.filter((m) => {
      const matchesSearch =
        m.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.reason.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = typeFilter === 'TODOS' || m.type === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [movements, searchTerm, typeFilter]);

  const getBadgeStyle = (type: MovementType) => {
    switch (type) {
      case 'ENTRADA':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
          label: 'Ingreso (+)',
          icon: ArrowDownRight,
        };
      case 'SALIDA_VENTA':
        return {
          bg: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
          label: 'Venta / Salida (-)',
          icon: ArrowUpRight,
        };
      case 'AJUSTE':
        return {
          bg: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
          label: 'Ajuste Manual',
          icon: RefreshCw,
        };
      default:
        return {
          bg: 'bg-slate-500/10 border-slate-500/20 text-slate-400',
          label: 'Movimiento',
          icon: RefreshCw,
        };
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Search & Filter Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por producto, código o motivo..."
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            <option value="TODOS">Todos los Tipos</option>
            <option value="ENTRADA">Ingresos (+)</option>
            <option value="SALIDA_VENTA">Ventas / Salidas (-)</option>
            <option value="AJUSTE">Ajustes Manuales</option>
          </select>
        </div>

      </div>

      {/* Movements Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Fecha y Hora</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Producto & SKU</th>
                <th className="py-3 px-4 text-center">Variación</th>
                <th className="py-3 px-4 text-center">Stock Resultante</th>
                <th className="py-3 px-4">Motivo / Referencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredMovements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <History className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
                    <p className="text-sm font-medium text-slate-400">
                      No hay registros de movimientos que coincidan
                    </p>
                  </td>
                </tr>
              ) : (
                filteredMovements.map((mov) => {
                  const style = getBadgeStyle(mov.type);
                  const Icon = style.icon;

                  return (
                    <tr key={mov.id} className="hover:bg-slate-800/40 transition">
                      
                      <td className="py-3 px-4 text-slate-400 text-xs font-mono">
                        {formatDate(mov.date)}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${style.bg}`}
                        >
                          <Icon className="w-3 h-3 mr-1" />
                          {style.label}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div>
                          <p className="font-semibold text-slate-200">{mov.productName}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{mov.productCode}</p>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center font-mono font-bold">
                        <span
                          className={mov.quantity >= 0 ? 'text-emerald-400' : 'text-rose-400'}
                        >
                          {mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center font-mono font-bold text-amber-400">
                        {mov.newStock}
                      </td>

                      <td className="py-3 px-4 text-slate-300 text-xs">
                        {mov.reason}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
