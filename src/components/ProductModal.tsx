import React, { useState, useEffect } from 'react';
import { Product, Category, UnitOfMeasure, Supplier } from '../types';
import { X, Save, Calculator, MapPin, Tag, Package, DollarSign, RefreshCw } from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id' | 'updatedAt'> & { id?: string }) => void;
  productToEdit?: Product | null;
  categories: Category[];
  suppliers: Supplier[];
}

const UNITS: UnitOfMeasure[] = [
  'Unidad (Un)',
  'Caja',
  'Metros (m)',
  'Kilos (kg)',
  'Litros (L)',
  'Paquete',
  'Juego / Set',
  'Rollos',
];

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  productToEdit,
  categories,
  suppliers,
}) => {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Herramientas Manuales');
  const [unit, setUnit] = useState<UnitOfMeasure>('Unidad (Un)');
  const [stock, setStock] = useState<number>(0);
  const [minStock, setMinStock] = useState<number>(3);
  const [costPrice, setCostPrice] = useState<number>(0);
  const [profitMargin, setProfitMargin] = useState<number>(40);
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [supplierId, setSupplierId] = useState<string>('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (productToEdit) {
      setCode(productToEdit.code || '');
      setName(productToEdit.name || '');
      setCategory(productToEdit.category || 'Herramientas Manuales');
      setUnit(productToEdit.unit || 'Unidad (Un)');
      setStock(productToEdit.stock ?? 0);
      setMinStock(productToEdit.minStock ?? 3);
      setCostPrice(productToEdit.costPrice ?? 0);
      setProfitMargin(productToEdit.profitMargin ?? 40);
      setSellingPrice(productToEdit.sellingPrice ?? 0);
      setSupplierId(productToEdit.supplierId || '');
      setLocation(productToEdit.location || '');
      setDescription(productToEdit.description || '');
    } else {
      // Auto-generate code
      setCode(`779${Math.floor(1000000 + Math.random() * 9000000)}`);
      setName('');
      setCategory('Herramientas Manuales');
      setUnit('Unidad (Un)');
      setStock(0);
      setMinStock(3);
      setCostPrice(0);
      setProfitMargin(40);
      setSellingPrice(0);
      setSupplierId(suppliers[0]?.id || '');
      setLocation('');
      setDescription('');
    }
  }, [productToEdit, isOpen, suppliers]);

  // Recalculate selling price automatically when cost or profit margin change
  const handleCostOrMarginChange = (cost: number, margin: number) => {
    setCostPrice(cost);
    setProfitMargin(margin);
    const calculated = Math.round(cost * (1 + margin / 100));
    setSellingPrice(calculated);
  };

  const handleGenerateCode = () => {
    setCode(`779${Math.floor(1000000 + Math.random() * 9000000)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const selectedSup = suppliers.find((s) => s.id === supplierId);

    onSave({
      id: productToEdit?.id,
      code: code.trim() || `779${Math.floor(1000000 + Math.random() * 9000000)}`,
      name: name.trim(),
      category,
      unit,
      stock: Number(stock) || 0,
      minStock: Number(minStock) || 0,
      costPrice: Number(costPrice) || 0,
      profitMargin: Number(profitMargin) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      supplierId: selectedSup?.id,
      supplierName: selectedSup?.name,
      location: location.trim(),
      description: description.trim(),
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Package className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">
              {productToEdit ? 'Editar Producto de Ferretería' : 'Agregar Nuevo Producto'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Code / SKU */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Código de Barras / SKU *
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Ej: 7791234567"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 font-mono"
                />
                <button
                  type="button"
                  onClick={handleGenerateCode}
                  title="Generar código aleatorio"
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 p-2 rounded-lg text-slate-300 hover:text-amber-400 transition cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Product Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Nombre del Producto / Descripción Breve *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Taladro Percutor 750W 13mm o Tornillo T1 10x1/2"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Unit of Measure */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Unidad de Medida
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitOfMeasure)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            {/* Current Stock */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Stock Inicial / Actual
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 font-mono font-bold"
              />
            </div>

            {/* Minimum Stock Threshold */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Stock Mínimo (Alerta)
              </label>
              <input
                type="number"
                min="0"
                value={minStock}
                onChange={(e) => setMinStock(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

          </div>

          {/* Pricing Box with Calculator */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
              <Calculator className="w-4 h-4" />
              <span>Cálculo de Margen de Ganancia y Precios</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              
              {/* Cost Price */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Precio de Costo ($)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={costPrice}
                    onChange={(e) =>
                      handleCostOrMarginChange(
                        Math.max(0, parseFloat(e.target.value) || 0),
                        profitMargin
                      )
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Profit Margin % */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Ganancia (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    value={profitMargin}
                    onChange={(e) =>
                      handleCostOrMarginChange(
                        costPrice,
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-3 pr-7 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">%</span>
                </div>
              </div>

              {/* Selling Price */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Precio de Venta Final ($)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400 font-bold">$</span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-slate-900 border border-amber-500/80 rounded-lg pl-7 pr-3 py-2 text-sm text-amber-300 font-bold font-mono focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Supplier */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Proveedor Principal
              </label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="">-- Ninguno asignado --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Location in shop / Estante */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Ubicación en Local (Estante / Casillero)
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ej: Estante B-04, Depósito 1"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

          </div>

          {/* Description / Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Detalles Adicionales / Especificaciones Técnicas
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej: Para perfiles de 10mm, incluye cabo reforzado, marca oficial..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Form Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-lg text-sm flex items-center space-x-1.5 transition shadow active:scale-95 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{productToEdit ? 'Guardar Cambios' : 'Crear Producto'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
