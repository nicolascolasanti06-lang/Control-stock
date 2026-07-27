import React, { useState, useEffect } from 'react';
import {
  Product,
  Category,
  Supplier,
  StockMovement,
  SaleRecord,
  CartItem,
  PaymentMethod,
  ActiveTab,
  MovementType,
} from './types';
import {
  INITIAL_PRODUCTS,
  INITIAL_SUPPLIERS,
  INITIAL_MOVEMENTS,
} from './data/initialData';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { ProductTable } from './components/ProductTable';
import { ProductModal } from './components/ProductModal';
import { QuickStockModal } from './components/QuickStockModal';
import { QuickPOS } from './components/QuickPOS';
import { LowStockAlerts } from './components/LowStockAlerts';
import { MovementsHistory } from './components/MovementsHistory';
import { SuppliersView } from './components/SuppliersView';
import { ReportsView } from './components/ReportsView';
import { BarcodeScannerModal } from './components/BarcodeScannerModal';
import { BackupRestoreModal } from './components/BackupRestoreModal';

const CATEGORIES: Category[] = [
  'Herramientas Manuales',
  'Herramientas Eléctricas',
  'Bulonería y Tornillos',
  'Plomería y Agua',
  'Electricidad e Iluminación',
  'Pinturas y Adhesivos',
  'Cerrajería y Herrajes',
  'Construcción y Materiales',
  'Jardinería y Camping',
  'Protección Personal',
  'Otros',
];

const LOCAL_STORAGE_KEY_PRODUCTS = 'ferreteria_products_v1';
const LOCAL_STORAGE_KEY_SUPPLIERS = 'ferreteria_suppliers_v1';
const LOCAL_STORAGE_KEY_MOVEMENTS = 'ferreteria_movements_v1';
const LOCAL_STORAGE_KEY_SALES = 'ferreteria_sales_v1';

export default function App() {
  // Persistence state initialization
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PRODUCTS);
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_SUPPLIERS);
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [movements, setMovements] = useState<StockMovement[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_MOVEMENTS);
    return saved ? JSON.parse(saved) : INITIAL_MOVEMENTS;
  });

  const [sales, setSales] = useState<SaleRecord[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_SALES);
    return saved ? JSON.parse(saved) : [];
  });

  // UI state
  const [activeTab, setActiveTab] = useState<ActiveTab>('inventory');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [isQuickStockModalOpen, setIsQuickStockModalOpen] = useState(false);
  const [selectedProductForAdjust, setSelectedProductForAdjust] = useState<Product | null>(null);

  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_SUPPLIERS, JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_MOVEMENTS, JSON.stringify(movements));
  }, [movements]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_SALES, JSON.stringify(sales));
  }, [sales]);

  // Low stock count calculation
  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;

  // Today sales total
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaySalesTotal = sales
    .filter((s) => s.date.slice(0, 10) === todayStr)
    .reduce((acc, s) => acc + s.totalAmount, 0);

  // Product Add/Edit Handler
  const handleSaveProduct = (productData: Omit<Product, 'id' | 'updatedAt'> & { id?: string }) => {
    if (productData.id) {
      // Edit existing product
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === productData.id) {
            const updatedProduct: Product = {
              ...p,
              ...productData,
              id: p.id,
              updatedAt: new Date().toISOString(),
            };

            // Log movement if stock was changed
            if (p.stock !== updatedProduct.stock) {
              const diff = updatedProduct.stock - p.stock;
              const newMovement: StockMovement = {
                id: `mov-${Date.now()}`,
                productId: p.id,
                productCode: updatedProduct.code,
                productName: updatedProduct.name,
                type: 'AJUSTE',
                quantity: diff,
                previousStock: p.stock,
                newStock: updatedProduct.stock,
                reason: 'Edición de ficha de producto',
                date: new Date().toISOString(),
              };
              setMovements((mPrev) => [newMovement, ...mPrev]);
            }

            return updatedProduct;
          }
          return p;
        })
      );
    } else {
      // Create new product
      const newId = `prod-${Date.now()}`;
      const newProduct: Product = {
        ...productData,
        id: newId,
        updatedAt: new Date().toISOString(),
      };

      setProducts((prev) => [newProduct, ...prev]);

      // Initial movement record if stock > 0
      if (newProduct.stock > 0) {
        const newMovement: StockMovement = {
          id: `mov-${Date.now()}`,
          productId: newId,
          productCode: newProduct.code,
          productName: newProduct.name,
          type: 'ENTRADA',
          quantity: newProduct.stock,
          previousStock: 0,
          newStock: newProduct.stock,
          reason: 'Alta de producto nuevo en inventario',
          date: new Date().toISOString(),
        };
        setMovements((mPrev) => [newMovement, ...mPrev]);
      }
    }
  };

  // Delete product
  const handleDeleteProduct = (productId: string) => {
    const p = products.find((prod) => prod.id === productId);
    if (p && confirm(`¿Estás seguro de eliminar "${p.name}" del catálogo?`)) {
      setProducts((prev) => prev.filter((item) => item.id !== productId));
    }
  };

  // Quick Stock Adjustment Modal Confirm
  const handleConfirmAdjustStock = (
    productId: string,
    quantityChange: number,
    type: MovementType,
    reason: string
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const newStock = Math.max(0, p.stock + quantityChange);

          const newMovement: StockMovement = {
            id: `mov-${Date.now()}`,
            productId: p.id,
            productCode: p.code,
            productName: p.name,
            type,
            quantity: quantityChange,
            previousStock: p.stock,
            newStock,
            reason,
            date: new Date().toISOString(),
          };

          setMovements((mPrev) => [newMovement, ...mPrev]);

          return {
            ...p,
            stock: newStock,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );
  };

  // Quick Row Increment/Decrement (+1 / -1)
  const handleQuickIncrement = (product: Product, delta: number) => {
    const newStock = Math.max(0, product.stock + delta);
    if (newStock === product.stock) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stock: newStock } : p))
    );

    const newMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      productId: product.id,
      productCode: product.code,
      productName: product.name,
      type: delta > 0 ? 'ENTRADA' : 'SALIDA_VENTA',
      quantity: delta,
      previousStock: product.stock,
      newStock,
      reason: delta > 0 ? 'Ingreso directo (+1)' : 'Salida rápida (-1)',
      date: new Date().toISOString(),
    };

    setMovements((prev) => [newMovement, ...prev]);
  };

  // Complete Sale from Counter POS
  const handleCompleteSale = (
    cartItems: CartItem[],
    totalAmount: number,
    paymentMethod: PaymentMethod,
    customerName?: string
  ): SaleRecord => {
    const ticketNumber = `${Math.floor(100000 + Math.random() * 900000)}`;
    const saleDate = new Date().toISOString();

    // Discount stock for all sold products & log movements
    setProducts((prev) =>
      prev.map((p) => {
        const itemInCart = cartItems.find((ci) => ci.product.id === p.id);
        if (itemInCart) {
          const newStock = Math.max(0, p.stock - itemInCart.quantity);

          // Log movement
          const newMovement: StockMovement = {
            id: `mov-${Date.now()}-${p.id}`,
            productId: p.id,
            productCode: p.code,
            productName: p.name,
            type: 'SALIDA_VENTA',
            quantity: -itemInCart.quantity,
            previousStock: p.stock,
            newStock,
            reason: `Venta Ticket #${ticketNumber}`,
            date: saleDate,
          };
          setMovements((mPrev) => [newMovement, ...mPrev]);

          return { ...p, stock: newStock, updatedAt: saleDate };
        }
        return p;
      })
    );

    const saleRecord: SaleRecord = {
      id: `sale-${Date.now()}`,
      items: cartItems.map((ci) => ({
        productId: ci.product.id,
        productName: ci.product.name,
        productCode: ci.product.code,
        quantity: ci.quantity,
        unitPrice: ci.unitPrice,
        subtotal: ci.quantity * ci.unitPrice,
      })),
      totalAmount,
      paymentMethod,
      customerName,
      date: saleDate,
      ticketNumber,
    };

    setSales((prev) => [saleRecord, ...prev]);
    return saleRecord;
  };

  // Supplier Add
  const handleAddSupplier = (supplierData: Omit<Supplier, 'id'>) => {
    const newSupplier: Supplier = {
      ...supplierData,
      id: `sup-${Date.now()}`,
    };
    setSuppliers((prev) => [...prev, newSupplier]);
  };

  // Backup & Restore
  const handleRestoreData = (data: {
    products: Product[];
    suppliers: Supplier[];
    movements: StockMovement[];
    sales: SaleRecord[];
  }) => {
    setProducts(data.products || []);
    setSuppliers(data.suppliers || []);
    setMovements(data.movements || []);
    setSales(data.sales || []);
  };

  const handleResetToInitial = () => {
    setProducts(INITIAL_PRODUCTS);
    setSuppliers(INITIAL_SUPPLIERS);
    setMovements(INITIAL_MOVEMENTS);
    setSales([]);
    localStorage.removeItem(LOCAL_STORAGE_KEY_PRODUCTS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_SUPPLIERS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_MOVEMENTS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_SALES);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* Top Header */}
      <Header
        products={products}
        lowStockCount={lowStockCount}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
        onQuickPosClick={() => setActiveTab('pos')}
        todaySalesTotal={todaySalesTotal}
      />

      {/* Navigation Bar */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lowStockCount={lowStockCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {activeTab === 'inventory' && (
          <ProductTable
            products={products}
            categories={CATEGORIES}
            onAddProduct={() => {
              setProductToEdit(null);
              setIsProductModalOpen(true);
            }}
            onEditProduct={(p) => {
              setProductToEdit(p);
              setIsProductModalOpen(true);
            }}
            onDeleteProduct={handleDeleteProduct}
            onQuickAdjustStock={(p) => {
              setSelectedProductForAdjust(p);
              setIsQuickStockModalOpen(true);
            }}
            onOpenBarcodeModal={() => setIsBarcodeModalOpen(true)}
            onQuickIncrement={handleQuickIncrement}
          />
        )}

        {activeTab === 'pos' && (
          <QuickPOS
            products={products}
            onCompleteSale={handleCompleteSale}
            recentSales={sales}
          />
        )}

        {activeTab === 'low-stock' && (
          <LowStockAlerts
            products={products}
            suppliers={suppliers}
            onQuickAdjustStock={(p) => {
              setSelectedProductForAdjust(p);
              setIsQuickStockModalOpen(true);
            }}
          />
        )}

        {activeTab === 'movements' && (
          <MovementsHistory movements={movements} />
        )}

        {activeTab === 'suppliers' && (
          <SuppliersView
            suppliers={suppliers}
            products={products}
            onAddSupplier={handleAddSupplier}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView products={products} sales={sales} />
        )}

      </main>

      {/* Modals */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={handleSaveProduct}
        productToEdit={productToEdit}
        categories={CATEGORIES}
        suppliers={suppliers}
      />

      <QuickStockModal
        isOpen={isQuickStockModalOpen}
        onClose={() => setIsQuickStockModalOpen(false)}
        product={selectedProductForAdjust}
        onConfirmAdjust={handleConfirmAdjustStock}
      />

      <BarcodeScannerModal
        isOpen={isBarcodeModalOpen}
        onClose={() => setIsBarcodeModalOpen(false)}
        products={products}
        onSelectProduct={(p) => {
          setSelectedProductForAdjust(p);
          setIsQuickStockModalOpen(true);
        }}
      />

      <BackupRestoreModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        products={products}
        suppliers={suppliers}
        movements={movements}
        sales={sales}
        onRestoreData={handleRestoreData}
        onResetToInitial={handleResetToInitial}
      />

      {/* Footer */}
      <footer className="bg-slate-900/60 border-t border-slate-800 text-slate-500 text-xs py-4 text-center">
        <p>
          Ferretería Control de Stock & Caja Rápida — Acceso Libre Sin Contraseña — Todos los datos se
          guardan automáticamente en tu dispositivo.
        </p>
      </footer>

    </div>
  );
}
