import React, { useState } from 'react';
import { Product, Supplier } from '../types';
import { formatCurrency } from '../utils/formatters';
import {
  AlertTriangle,
  ShoppingBag,
  Truck,
  Copy,
  Check,
  PackageCheck,
  Plus,
  RefreshCw,
} from 'lucide-react';

interface LowStockAlertsProps {
  products: Product[];
  suppliers: Supplier[];
  onQuickAdjustStock: (product: Product) => void;
}

export const LowStockAlerts: React.FC<LowStockAlertsProps> = ({
  products,
  suppliers,
  onQuickAdjustStock,
}) => {
  const [copiedSupplierId, setCopiedSupplierId] = useState<string | null>(null);

  // Filter products below minimum stock
  const lowStockProducts = products.filter((p) => p.stock <= p.minStock);

  // Out of stock
  const outOfStockCount = lowStockProducts.filter((p) => p.stock === 0).length;

  // Calculate total restocking cost (to reach minStock + 5 buffer)
  const totalRestockCost = lowStockProducts.reduce((acc, p) => {
    const qtyToOrder = Math.max(1, p.minStock * 2 - p.stock);
    return acc + qtyToOrder * p.costPrice;
  }, 0);

  // Group low stock products by Supplier
  const groupedBySupplier = suppliers.map((supplier) => {
    const items = lowStockProducts.filter((p) => p.supplierId === supplier.id);
    return {
      supplier,
      items,
    };
  });

  // Unassigned products
  const unassignedItems = lowStockProducts.filter((p) => !p.supplierId);

  const copyOrderText = (supplierName: string, items: Product[], supplierId: string) => {
    let text = `*PEDIDO DE REPOSICIÓN - FERRETERÍA*\nProveedor: ${supplierName}\nFecha: ${new Date().toLocaleDateString('es-AR')}\n\n`;
    items.forEach((item, i) => {
      const suggestedOrder = Math.max(1, item.minStock * 2 - item.stock);
      text += `${i + 1}. ${item.name} (${item.code})\n   Stock actual: ${item.stock} ${item.unit} | Cantidad a pedir: *${suggestedOrder}*\n\n`;
    });

    navigator.clipboard.writeText(text);
    setCopiedSupplierId(supplierId);
    setTimeout(() => setCopiedSupplierId(null), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3 shadow-sm">
          <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold">Productos bajo mínimo</p>
            <p className="text-2xl font-bold text-amber-400 font-mono">{lowStockProducts.length}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3 shadow-sm">
          <div className="p-3 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold">Agotados (Stock 0)</p>
            <p className="text-2xl font-bold text-rose-400 font-mono">{outOfStockCount}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center space-x-3 shadow-sm">
          <div className="p-3 bg-sky-500/20 text-sky-400 rounded-xl border border-sky-500/30">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold">Costo estimado reposición</p>
            <p className="text-xl font-bold text-sky-300 font-mono">{formatCurrency(totalRestockCost)}</p>
          </div>
        </div>

      </div>

      {lowStockProducts.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 shadow-sm">
          <PackageCheck className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-200">¡Todo el stock está al día!</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            Ningún producto se encuentra por debajo de su nivel mínimo configurado.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Truck className="w-5 h-5 text-amber-400" />
              <span>Listas de Pedidos Organizadas por Proveedor</span>
            </h2>
            <p className="text-xs text-slate-400">
              Copia la lista formateada para enviarla por WhatsApp o Email
            </p>
          </div>

          {/* Grouped lists */}
          {groupedBySupplier.map(({ supplier, items }) => {
            if (items.length === 0) return null;

            return (
              <div
                key={supplier.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4"
              >
                {/* Supplier Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-slate-100 text-base">{supplier.name}</h3>
                      <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                        {items.length} {items.length === 1 ? 'artículo' : 'artículos'}
                      </span>
                    </div>
                    {supplier.contactName && (
                      <p className="text-xs text-slate-400 mt-0.5">
                        Contacto: {supplier.contactName} {supplier.phone && `(${supplier.phone})`}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => copyOrderText(supplier.name, items, supplier.id)}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer self-start sm:self-auto"
                  >
                    {copiedSupplierId === supplier.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">¡Pedido Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-amber-400" />
                        <span>Copiar Pedido para WhatsApp</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-800/60 pb-1">
                        <th className="py-2 px-2">SKU</th>
                        <th className="py-2 px-2">Producto</th>
                        <th className="py-2 px-2 text-center">Stock Actual</th>
                        <th className="py-2 px-2 text-center">Stock Mín.</th>
                        <th className="py-2 px-2 text-center font-bold text-amber-400">
                          Sugerido a Pedir
                        </th>
                        <th className="py-2 px-2 text-right">Costo Est.</th>
                        <th className="py-2 px-2 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40 font-mono">
                      {items.map((item) => {
                        const suggestedQty = Math.max(1, item.minStock * 2 - item.stock);
                        return (
                          <tr key={item.id} className="hover:bg-slate-800/40 transition">
                            <td className="py-2.5 px-2 text-slate-400">{item.code}</td>
                            <td className="py-2.5 px-2 font-sans font-semibold text-slate-200">
                              {item.name}
                            </td>
                            <td className="py-2.5 px-2 text-center font-bold text-rose-400">
                              {item.stock} {item.unit}
                            </td>
                            <td className="py-2.5 px-2 text-center text-slate-400">
                              {item.minStock}
                            </td>
                            <td className="py-2.5 px-2 text-center font-bold text-amber-400 text-sm">
                              +{suggestedQty}
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-300">
                              {formatCurrency(suggestedQty * item.costPrice)}
                            </td>
                            <td className="py-2.5 px-2 text-right font-sans">
                              <button
                                onClick={() => onQuickAdjustStock(item)}
                                className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded text-[11px] transition cursor-pointer"
                              >
                                Cargar Stock
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

              </div>
            );
          })}

          {/* Unassigned suppliers */}
          {unassignedItems.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-bold text-slate-100 text-base">
                  Productos Sin Proveedor Asignado
                </h3>
                <button
                  onClick={() => copyOrderText('General Sin Asignar', unassignedItems, 'unassigned')}
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
                >
                  {copiedSupplierId === 'unassigned' ? (
                    <span className="text-emerald-400">¡Pedido Copiado!</span>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-amber-400" />
                      <span>Copiar Pedido</span>
                    </>
                  )}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-500 uppercase tracking-wider text-[10px]">
                      <th className="py-2 px-2">SKU</th>
                      <th className="py-2 px-2">Producto</th>
                      <th className="py-2 px-2 text-center">Stock Actual</th>
                      <th className="py-2 px-2 text-center">Sugerido a Pedir</th>
                      <th className="py-2 px-2 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 font-mono">
                    {unassignedItems.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2 px-2 text-slate-400">{item.code}</td>
                        <td className="py-2 px-2 font-sans font-semibold text-slate-200">
                          {item.name}
                        </td>
                        <td className="py-2 px-2 text-center text-rose-400 font-bold">
                          {item.stock}
                        </td>
                        <td className="py-2 px-2 text-center text-amber-400 font-bold">
                          +{Math.max(1, item.minStock * 2 - item.stock)}
                        </td>
                        <td className="py-2 px-2 text-right font-sans">
                          <button
                            onClick={() => onQuickAdjustStock(item)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 rounded text-[11px] cursor-pointer"
                          >
                            Cargar Stock
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
