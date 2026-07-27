import React, { useState, useMemo } from 'react';
import { Product, Category } from '../types';
import { formatCurrency, exportProductsToCSV } from '../utils/formatters';
import {
  Search,
  Plus,
  Minus,
  Edit,
  Trash2,
  Filter,
  PackagePlus,
  QrCode,
  Download,
  AlertTriangle,
  ArrowUpDown,
  Tag,
  MapPin,
  Check,
} from 'lucide-react';

interface ProductTableProps {
  products: Product[];
  categories: Category[];
  onAddProduct: () => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onQuickAdjustStock: (product: Product) => void;
  onOpenBarcodeModal: () => void;
  onQuickIncrement: (product: Product, delta: number) => void;
}

type SortField = 'name' | 'code' | 'category' | 'stock' | 'sellingPrice' | 'costPrice';

export const ProductTable: React.FC<ProductTableProps> = ({
  products,
  categories,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onQuickAdjustStock,
  onOpenBarcodeModal,
  onQuickIncrement,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'LOW' | 'OUT'>('ALL');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesSearch =
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (product.location && product.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (product.supplierName && product.supplierName.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCategory =
          selectedCategory === 'TODAS' || product.category === selectedCategory;

        let matchesStock = true;
        if (stockFilter === 'LOW') {
          matchesStock = product.stock <= product.minStock && product.stock > 0;
        } else if (stockFilter === 'OUT') {
          matchesStock = product.stock === 0;
        }

        return matchesSearch && matchesCategory && matchesStock;
      })
      .sort((a, b) => {
        let aVal = a[sortField] ?? '';
        let bVal = b[sortField] ?? '';

        if (typeof aVal === 'string') aVal = aVal.toLowerCase();
        if (typeof bVal === 'string') bVal = bVal.toLowerCase();

        if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [products, searchTerm, selectedCategory, stockFilter, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const copyCodeToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar: Search, Filters, Add Product */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        
        {/* Search bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre, código de barra, estante o proveedor..."
            className="w-full bg-slate-800 border border-slate-700/80 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              Limpiar
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Category Dropdown */}
          <div className="flex items-center space-x-1.5 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer"
            >
              <option value="TODAS" className="bg-slate-900 text-slate-200">
                Todas las categorías
              </option>
              {categories.map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900 text-slate-200">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Filter Pills */}
          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-1 text-xs">
            <button
              onClick={() => setStockFilter('ALL')}
              className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                stockFilter === 'ALL'
                  ? 'bg-slate-700 text-amber-400 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setStockFilter('LOW')}
              className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                stockFilter === 'LOW'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Stock Bajo
            </button>
            <button
              onClick={() => setStockFilter('OUT')}
              className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                stockFilter === 'OUT'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Agotados
            </button>
          </div>

          {/* Camera Barcode Scanner trigger */}
          <button
            onClick={onOpenBarcodeModal}
            title="Escanear o Buscar por Código"
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-amber-400" />
            <span className="hidden lg:inline">Escanear</span>
          </button>

          {/* Export CSV button */}
          <button
            onClick={() => exportProductsToCSV(filteredProducts)}
            title="Exportar listado a CSV / Excel"
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-2 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span className="hidden lg:inline">CSV</span>
          </button>

          {/* Add product action */}
          <button
            onClick={onAddProduct}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-2 rounded-lg text-xs sm:text-sm flex items-center space-x-1.5 transition shadow active:scale-95 cursor-pointer ml-auto"
          >
            <PackagePlus className="w-4 h-4" />
            <span>Nuevo Producto</span>
          </button>

        </div>
      </div>

      {/* Results Header Info */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <p>
          Mostrando <span className="font-semibold text-slate-200">{filteredProducts.length}</span> de{' '}
          <span className="font-semibold text-slate-200">{products.length}</span> artículos
        </p>
        <p className="hidden sm:block">
          Usa los botones <span className="text-amber-400 font-bold">+</span> y{' '}
          <span className="text-amber-400 font-bold">-</span> para ajustar stock en segundos
        </p>
      </div>

      {/* Table Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <th
                  onClick={() => handleSort('code')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-200 transition"
                >
                  <div className="flex items-center space-x-1">
                    <span>Código / SKU</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('name')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-200 transition"
                >
                  <div className="flex items-center space-x-1">
                    <span>Producto & Categoría</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4">Ubicación</th>
                <th
                  onClick={() => handleSort('stock')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-200 transition text-center"
                >
                  <div className="flex items-center justify-center space-x-1">
                    <span>Stock Actual</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('sellingPrice')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-200 transition text-right"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Precio Venta</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 text-center">Ajuste Rápido</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <AlertTriangle className="w-8 h-8 text-slate-600" />
                      <p className="text-base font-medium text-slate-400">
                        No se encontraron productos
                      </p>
                      <p className="text-xs text-slate-500">
                        Intenta cambiar la búsqueda o agrega un nuevo producto
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const isLowStock = product.stock <= product.minStock && product.stock > 0;
                  const isOutOfStock = product.stock === 0;

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-slate-800/50 transition-colors group"
                    >
                      {/* SKU / Code */}
                      <td className="py-3 px-4 font-mono text-slate-300">
                        <div className="flex items-center space-x-1.5">
                          <span>{product.code}</span>
                          <button
                            onClick={() => copyCodeToClipboard(product.code)}
                            title="Copiar código"
                            className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-amber-400 transition cursor-pointer"
                          >
                            {copiedCode === product.code ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Tag className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Name, Category, Description */}
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-semibold text-slate-100 group-hover:text-amber-300 transition">
                            {product.name}
                          </p>
                          <div className="flex items-center space-x-2 mt-0.5">
                            <span className="text-[11px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700/50">
                              {product.category}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              Unidad: {product.unit}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Location / Estante */}
                      <td className="py-3 px-4 text-slate-400 text-xs">
                        {product.location ? (
                          <span className="inline-flex items-center text-slate-300 bg-slate-800/60 px-2 py-1 rounded border border-slate-700/40">
                            <MapPin className="w-3 h-3 mr-1 text-amber-400/80" />
                            {product.location}
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>

                      {/* Stock Level & Badge */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex flex-col items-center">
                          <div className="flex items-center space-x-1.5">
                            <span
                              className={`text-base font-bold font-mono ${
                                isOutOfStock
                                  ? 'text-rose-400'
                                  : isLowStock
                                  ? 'text-amber-400'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {product.stock}
                            </span>
                            <span className="text-xs text-slate-500">
                              / min: {product.minStock}
                            </span>
                          </div>

                          {isOutOfStock && (
                            <span className="text-[10px] bg-rose-950 text-rose-300 px-1.5 py-0.5 rounded border border-rose-500/30 font-semibold mt-0.5">
                              AGOTADO
                            </span>
                          )}

                          {isLowStock && (
                            <span className="text-[10px] bg-amber-950 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30 font-semibold mt-0.5">
                              STOCK BAJO
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Selling Price & Cost Price tooltip */}
                      <td className="py-3 px-4 text-right">
                        <div>
                          <p className="font-bold text-amber-400 text-base font-mono">
                            {formatCurrency(product.sellingPrice)}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Costo: {formatCurrency(product.costPrice)} (+{product.profitMargin}%)
                          </p>
                        </div>
                      </td>

                      {/* Quick stock adjustment buttons (+ / -) */}
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center space-x-1 bg-slate-800 border border-slate-700 rounded-lg p-0.5 shadow-inner">
                          <button
                            onClick={() => onQuickIncrement(product, -1)}
                            disabled={product.stock <= 0}
                            title="Restar 1 unidad"
                            className="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-rose-400 disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          
                          <button
                            onClick={() => onQuickAdjustStock(product)}
                            title="Ingresar cantidad manual de ajuste"
                            className="px-2 py-0.5 text-xs font-semibold text-slate-300 hover:text-amber-400 transition cursor-pointer"
                          >
                            Mód.
                          </button>

                          <button
                            onClick={() => onQuickIncrement(product, 1)}
                            title="Sumar 1 unidad"
                            className="p-1.5 rounded hover:bg-slate-700 text-slate-300 hover:text-emerald-400 transition cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      {/* Actions: Edit, Delete */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          <button
                            onClick={() => onEditProduct(product)}
                            title="Editar detalles del producto"
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteProduct(product.id)}
                            title="Eliminar producto"
                            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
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
