import { Product } from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateString;
  }
}

export function exportProductsToCSV(products: Product[]): void {
  const headers = [
    'Codigo_SKU',
    'Nombre_Producto',
    'Categoria',
    'Unidad',
    'Stock_Actual',
    'Stock_Minimo',
    'Precio_Costo',
    'Ganancia_Porcentaje',
    'Precio_Venta',
    'Ubicacion_Estante',
    'Proveedor',
  ];

  const rows = products.map((p) => [
    `"${p.code || ''}"`,
    `"${(p.name || '').replace(/"/g, '""')}"`,
    `"${p.category || ''}"`,
    `"${p.unit || ''}"`,
    p.stock,
    p.minStock,
    p.costPrice,
    p.profitMargin,
    p.sellingPrice,
    `"${(p.location || '').replace(/"/g, '""')}"`,
    `"${(p.supplierName || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `inventario_ferreteria_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
