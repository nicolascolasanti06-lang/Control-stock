import React, { useState, useMemo } from 'react';
import { Product, CartItem, PaymentMethod, SaleRecord } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Printer,
  X,
  CreditCard,
  Banknote,
  QrCode,
  User,
  ShoppingBag,
  Receipt,
  RotateCcw,
} from 'lucide-react';

interface QuickPOSProps {
  products: Product[];
  onCompleteSale: (
    items: CartItem[],
    totalAmount: number,
    paymentMethod: PaymentMethod,
    customerName?: string
  ) => SaleRecord;
  recentSales: SaleRecord[];
}

export const QuickPOS: React.FC<QuickPOSProps> = ({
  products,
  onCompleteSale,
  recentSales,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Efectivo');
  const [customerName, setCustomerName] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [lastCompletedSale, setLastCompletedSale] = useState<SaleRecord | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Search filtered products for quick selection
  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return products.slice(0, 10); // top 10 products default

    const term = searchTerm.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.code.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        (p.location && p.location.toLowerCase().includes(term))
    );
  }, [products, searchTerm]);

  // Add product to cart
  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev; // limit to available stock
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1, unitPrice: product.sellingPrice }];
    });
  };

  // Update item quantity in cart
  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            if (newQty > item.product.stock) return item; // limit to stock
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setDiscountPercent(0);
    setCustomerName('');
  };

  // Totals
  const subtotal = cart.reduce(
    (acc, item) => acc + item.quantity * item.unitPrice,
    0
  );

  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const finalTotal = Math.max(0, subtotal - discountAmount);

  // Process Sale
  const handleProcessSale = () => {
    if (cart.length === 0) return;

    const saleRecord = onCompleteSale(cart, finalTotal, paymentMethod, customerName.trim() || undefined);
    setLastCompletedSale(saleRecord);
    setShowReceiptModal(true);
    clearCart();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left Column: Product Finder & Quick Catalog (7 cols) */}
      <div className="lg:col-span-7 space-y-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center space-x-2 text-amber-400 font-bold mb-3 text-sm">
            <ShoppingBag className="w-4 h-4" />
            <span>Buscar Artículo para Venta Rápida</span>
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Escribe el nombre o escanea el código con la pistola o teclado..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-500"
              autoFocus
            />
          </div>
        </div>

        {/* Results Grid / List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            {searchTerm ? `Resultados (${searchResults.length})` : 'Artículos Frecuentes'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-1">
            {searchResults.map((product) => {
              const isOutOfStock = product.stock <= 0;
              const isLowStock = product.stock <= product.minStock && !isOutOfStock;

              return (
                <div
                  key={product.id}
                  onClick={() => !isOutOfStock && addToCart(product)}
                  className={`border rounded-xl p-3 flex flex-col justify-between transition group ${
                    isOutOfStock
                      ? 'bg-slate-950/40 border-slate-800/60 opacity-50 cursor-not-allowed'
                      : 'bg-slate-800/80 border-slate-700/80 hover:border-amber-500/80 hover:bg-slate-800 cursor-pointer shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
                      <span>{product.code}</span>
                      <span className="truncate max-w-[100px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-400">
                        {product.category}
                      </span>
                    </div>

                    <p className="font-semibold text-slate-100 text-sm line-clamp-2 group-hover:text-amber-300 transition">
                      {product.name}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-700/50 pt-2">
                    <div className="flex items-center space-x-1">
                      <span
                        className={`text-xs font-bold ${
                          isOutOfStock
                            ? 'text-rose-400'
                            : isLowStock
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        Stock: {product.stock}
                      </span>
                      <span className="text-[10px] text-slate-500">({product.unit})</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-amber-400 text-sm font-mono">
                        {formatCurrency(product.sellingPrice)}
                      </span>
                      {!isOutOfStock && (
                        <span className="bg-amber-500 text-slate-950 p-1 rounded-md opacity-80 group-hover:opacity-100 transition">
                          <Plus className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Right Column: Ticket / Cart Terminal (5 cols) */}
      <div className="lg:col-span-5 space-y-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md flex flex-col h-full justify-between">
          
          <div>
            {/* Ticket Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center space-x-2">
                <ShoppingCart className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-slate-100 text-base">Comprobante de Venta</h3>
              </div>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center space-x-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Vaciar</span>
                </button>
              )}
            </div>

            {/* Customer & Payment Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Cliente (Opcional)
                </label>
                <div className="relative">
                  <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej: Juan Pérez"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-2 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Medio de Pago
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="Efectivo">Efectivo</option>
                  <option value="Transferencia / Débito">Transferencia / Débito</option>
                  <option value="Tarjeta de Crédito">Tarjeta de Crédito</option>
                  <option value="Cuenta Corriente">Cuenta Corriente / Fiado</option>
                </select>
              </div>
            </div>

            {/* Cart Items List */}
            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1 mb-4">
              {cart.length === 0 ? (
                <div className="py-12 text-center text-slate-500 bg-slate-950/40 rounded-xl border border-dashed border-slate-800">
                  <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-400" />
                  <p className="text-xs font-medium">El carrito está vacío</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Selecciona artículos de la izquierda para cobrar
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between"
                  >
                    <div className="flex-1 pr-2">
                      <p className="font-semibold text-slate-200 text-xs truncate">
                        {item.product.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {formatCurrency(item.unitPrice)} c/u
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1 bg-slate-800 border border-slate-700 rounded px-1">
                        <button
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="p-1 text-slate-400 hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-1.5 text-xs font-bold text-amber-400 font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, 1)}
                          disabled={item.quantity >= item.product.stock}
                          className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-bold text-slate-100 text-xs font-mono min-w-[60px] text-right">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </span>

                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-slate-500 hover:text-rose-400 transition cursor-pointer p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>

          {/* Checkout Totals & Submit */}
          <div className="border-t border-slate-800 pt-3 space-y-3">
            
            {/* Discount Option */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Descuento (%)</span>
              <div className="flex items-center space-x-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={discountPercent}
                  onChange={(e) =>
                    setDiscountPercent(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))
                  }
                  className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-0.5 text-xs text-slate-100 text-right font-mono focus:outline-none focus:border-amber-500"
                />
                <span className="text-slate-500">%</span>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Subtotal:</span>
                <span className="font-mono">{formatCurrency(subtotal)}</span>
              </div>

              {discountPercent > 0 && (
                <div className="flex justify-between text-xs text-rose-400">
                  <span>Descuento ({discountPercent}%):</span>
                  <span className="font-mono">-{formatCurrency(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-bold text-white pt-1 border-t border-slate-800/80">
                <span>TOTAL A COBRAR:</span>
                <span className="text-amber-400 font-mono text-xl">{formatCurrency(finalTotal)}</span>
              </div>
            </div>

            <button
              onClick={handleProcessSale}
              disabled={cart.length === 0}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 px-4 rounded-xl text-sm sm:text-base flex items-center justify-center space-x-2 transition shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>COBRAR Y REGISTRAR VENTA</span>
            </button>

          </div>

        </div>

      </div>

      {/* Sale Receipt Modal / Ticket popup */}
      {showReceiptModal && lastCompletedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            
            <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Receipt className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-slate-100 text-base">Ticket de Venta # {lastCompletedSale.ticketNumber}</h3>
              </div>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ticket Printable Body */}
            <div className="p-5 space-y-4 font-mono text-xs">
              
              <div className="text-center border-b border-dashed border-slate-700 pb-3">
                <p className="font-sans text-base font-bold text-amber-400">FERRETERÍA & CONTROL</p>
                <p className="text-[10px] text-slate-400 font-sans">Comprobante de Salida de Stock / Venta</p>
                <p className="text-[10px] text-slate-500 mt-1">{formatDate(lastCompletedSale.date)}</p>
              </div>

              {lastCompletedSale.customerName && (
                <div className="bg-slate-950 p-2 rounded border border-slate-800 text-slate-300">
                  <span className="text-slate-500 font-sans">Cliente:</span> {lastCompletedSale.customerName}
                </div>
              )}

              <div className="space-y-1.5 divide-y divide-slate-800">
                {lastCompletedSale.items.map((it, idx) => (
                  <div key={idx} className="pt-1.5 flex justify-between items-start text-slate-200">
                    <div>
                      <p className="font-semibold">{it.productName}</p>
                      <p className="text-[10px] text-slate-400">
                        {it.quantity} x {formatCurrency(it.unitPrice)}
                      </p>
                    </div>
                    <span className="font-bold text-amber-300">{formatCurrency(it.subtotal)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-slate-700 pt-3 space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Medio de Pago:</span>
                  <span className="text-slate-200 font-semibold">{lastCompletedSale.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-white pt-1">
                  <span>TOTAL COBRADO:</span>
                  <span className="text-emerald-400 font-mono text-lg">
                    {formatCurrency(lastCompletedSale.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="text-center text-[10px] text-slate-500 pt-2 font-sans border-t border-slate-800">
                ¡Gracias por su compra! Stock actualizado en sistema.
              </div>

            </div>

            <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setShowReceiptModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
              >
                Cerrar
              </button>
              <button
                onClick={handlePrint}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir / PDF</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
