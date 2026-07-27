import React, { useState } from 'react';
import { Product, MovementType } from '../types';
import { X, Save, Plus, Minus, Package, ArrowRightLeft } from 'lucide-react';

interface QuickStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onConfirmAdjust: (
    productId: string,
    quantityChange: number,
    type: MovementType,
    reason: string
  ) => void;
}

export const QuickStockModal: React.FC<QuickStockModalProps> = ({
  isOpen,
  onClose,
  product,
  onConfirmAdjust,
}) => {
  const [adjustType, setAdjustType] = useState<'ADD' | 'SUBTRACT' | 'SET'>('ADD');
  const [quantity, setQuantity] = useState<number>(1);
  const [reason, setReason] = useState<string>('Recepción de Proveedor');

  if (!isOpen || !product) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantity) || 0;
    if (qty <= 0 && adjustType !== 'SET') return;

    let delta = 0;
    let type: MovementType = 'ENTRADA';

    if (adjustType === 'ADD') {
      delta = qty;
      type = 'ENTRADA';
    } else if (adjustType === 'SUBTRACT') {
      delta = -qty;
      type = 'SALIDA_VENTA';
    } else {
      // SET EXACT
      delta = qty - product.stock;
      type = 'AJUSTE';
    }

    onConfirmAdjust(product.id, delta, type, reason);
    onClose();
  };

  const calculatedNewStock =
    adjustType === 'ADD'
      ? product.stock + (Number(quantity) || 0)
      : adjustType === 'SUBTRACT'
      ? Math.max(0, product.stock - (Number(quantity) || 0))
      : Number(quantity) || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ArrowRightLeft className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Ajuste Rápido de Stock</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Target Product Info */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-100 text-sm">{product.name}</p>
              <p className="text-xs text-slate-400 font-mono">SKU: {product.code}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Stock Actual</p>
              <p className="text-lg font-bold text-amber-400 font-mono">{product.stock}</p>
            </div>
          </div>

          {/* Action Selector: Add, Subtract, Set */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Tipo de Operación
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setAdjustType('ADD');
                  setReason('Recepción de Proveedor');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1 border transition cursor-pointer ${
                  adjustType === 'ADD'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ingreso (+)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAdjustType('SUBTRACT');
                  setReason('Salida / Venta Rápida');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1 border transition cursor-pointer ${
                  adjustType === 'SUBTRACT'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                <Minus className="w-3.5 h-3.5" />
                <span>Egreso (-)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAdjustType('SET');
                  setReason('Conteo de Inventario Físico');
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1 border transition cursor-pointer ${
                  adjustType === 'SET'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                <span>Fijar Real</span>
              </button>
            </div>
          </div>

          {/* Quantity Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              {adjustType === 'SET' ? 'Nuevo Stock Real Exacto' : 'Cantidad a modificar'}
            </label>
            <input
              type="number"
              min="0"
              required
              value={quantity}
              onChange={(e) => setQuantity(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-base text-slate-100 font-mono font-bold focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Reason Input / Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Motivo o Justificación
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="Recepción de Proveedor">Recepción de Proveedor</option>
              <option value="Salida / Venta Rápida">Salida / Venta Rápida</option>
              <option value="Conteo de Inventario Físico">Conteo de Inventario Físico</option>
              <option value="Devolución de Cliente">Devolución de Cliente</option>
              <option value="Rotura, Daño o Falla de Fábrica">Rotura, Daño o Falla de Fábrica</option>
              <option value="Uso Interno en Ferretería">Uso Interno en Ferretería</option>
            </select>
          </div>

          {/* Resulting Stock Preview */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Nuevo Stock Calculado:</span>
            <span className="font-mono font-bold text-amber-400 text-sm">
              {calculatedNewStock} {product.unit}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs sm:text-sm flex items-center space-x-1.5 transition shadow active:scale-95 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Confirmar Movimiento</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
