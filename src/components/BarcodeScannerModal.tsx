import React, { useState } from 'react';
import { Product } from '../types';
import { QrCode, X, Search, Check, AlertCircle, Camera } from 'lucide-react';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  products,
  onSelectProduct,
}) => {
  const [scannedCode, setScannedCode] = useState('');
  const [matchedProduct, setMatchedProduct] = useState<Product | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  if (!isOpen) return null;

  const handleLookup = (code: string) => {
    setScannedCode(code);
    setHasSearched(true);
    const found = products.find(
      (p) => p.code.toLowerCase().trim() === code.toLowerCase().trim()
    );
    setMatchedProduct(found || null);
  };

  const handleConfirmSelect = () => {
    if (matchedProduct) {
      onSelectProduct(matchedProduct);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <QrCode className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-slate-100 text-base">Escanear / Buscar Código de Barras</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          
          {/* Scanner Visual Frame */}
          <div className="bg-slate-950 rounded-xl p-6 border border-slate-800 flex flex-col items-center justify-center space-y-3 relative overflow-hidden">
            <div className="w-48 h-24 border-2 border-dashed border-amber-500/60 rounded-lg flex items-center justify-center relative bg-amber-500/5">
              <Camera className="w-8 h-8 text-amber-400/60 animate-pulse" />
              <div className="absolute inset-x-0 top-1/2 h-0.5 bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)] animate-bounce" />
            </div>
            <p className="text-[11px] text-slate-400 text-center">
              Apunta con tu lector láser de mano o ingresa el número abajo
            </p>
          </div>

          {/* Manual Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Código de Barras o SKU
            </label>
            <div className="relative">
              <input
                type="text"
                value={scannedCode}
                onChange={(e) => handleLookup(e.target.value)}
                placeholder="Ej: 7791234001"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-3 pr-10 py-2.5 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                autoFocus
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>

          {/* Quick Code Chips from Catalog */}
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-semibold mb-1.5">
              Prueba rápida con un código existente:
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {products.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleLookup(p.code)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-[11px] px-2 py-1 rounded border border-slate-700/80 transition cursor-pointer"
                >
                  {p.code}
                </button>
              ))}
            </div>
          </div>

          {/* Search Result */}
          {hasSearched && (
            <div className="pt-2 border-t border-slate-800">
              {matchedProduct ? (
                <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-emerald-300">{matchedProduct.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      Stock: {matchedProduct.stock} | Precio: ${matchedProduct.sellingPrice}
                    </p>
                  </div>
                  <button
                    onClick={handleConfirmSelect}
                    className="bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Seleccionar</span>
                  </button>
                </div>
              ) : (
                <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-3 flex items-center space-x-2 text-rose-300 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>No existe ningún producto registrado con ese código de barras.</span>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
