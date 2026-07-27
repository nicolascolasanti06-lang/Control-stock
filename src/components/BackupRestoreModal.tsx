import React, { useRef } from 'react';
import { Product, Supplier, StockMovement, SaleRecord } from '../types';
import { exportProductsToCSV } from '../utils/formatters';
import { Download, Upload, RefreshCcw, X, ShieldCheck, FileSpreadsheet } from 'lucide-react';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  suppliers: Supplier[];
  movements: StockMovement[];
  sales: SaleRecord[];
  onRestoreData: (data: {
    products: Product[];
    suppliers: Supplier[];
    movements: StockMovement[];
    sales: SaleRecord[];
  }) => void;
  onResetToInitial: () => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  products,
  suppliers,
  movements,
  sales,
  onRestoreData,
  onResetToInitial,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Export full JSON backup
  const handleExportJSON = () => {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      products,
      suppliers,
      movements,
      sales,
    };

    const dataStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup_ferreteria_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Import JSON backup
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.products && Array.isArray(json.products)) {
          onRestoreData({
            products: json.products || [],
            suppliers: json.suppliers || [],
            movements: json.movements || [],
            sales: json.sales || [],
          });
          alert('¡Copia de seguridad restaurada con éxito!');
          onClose();
        } else {
          alert('El archivo no tiene un formato válido de respaldo.');
        }
      } catch {
        alert('Error al leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-slate-100 text-base">Copias de Seguridad y Respaldos</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          
          <p className="text-xs text-slate-300">
            Tus datos se guardan de forma instantánea en tu navegador. Puedes descargar copias de respaldo
            o exportar a Excel para llevar un control seguro de tu negocio.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Export JSON */}
            <button
              onClick={handleExportJSON}
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 p-4 rounded-xl flex flex-col items-center justify-center text-center space-y-2 transition cursor-pointer group"
            >
              <Download className="w-6 h-6 text-amber-400 group-hover:scale-110 transition" />
              <div>
                <p className="font-bold text-slate-200 text-xs">Descargar Respaldo JSON</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Guarda todos los productos y movimientos</p>
              </div>
            </button>

            {/* Export CSV */}
            <button
              onClick={() => exportProductsToCSV(products)}
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 p-4 rounded-xl flex flex-col items-center justify-center text-center space-y-2 transition cursor-pointer group"
            >
              <FileSpreadsheet className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition" />
              <div>
                <p className="font-bold text-slate-200 text-xs">Exportar a Excel / CSV</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Planilla completa con costos y precios</p>
              </div>
            </button>

          </div>

          <div className="border-t border-slate-800 pt-4 space-y-3">
            
            {/* Import JSON */}
            <div>
              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 p-3 rounded-xl flex items-center justify-center space-x-2 text-slate-200 font-semibold text-xs transition cursor-pointer"
              >
                <Upload className="w-4 h-4 text-sky-400" />
                <span>Restaurar desde Respaldo JSON</span>
              </button>
            </div>

            {/* Reset to Default Seed */}
            <button
              onClick={() => {
                if (
                  confirm(
                    '¿Deseas restaurar la base de datos de ejemplo inicial? Esto sobrescribirá los datos actuales.'
                  )
                ) {
                  onResetToInitial();
                  onClose();
                }
              }}
              className="w-full bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 p-3 rounded-xl flex items-center justify-center space-x-2 text-rose-300 font-semibold text-xs transition cursor-pointer"
            >
              <RefreshCcw className="w-4 h-4 text-rose-400" />
              <span>Restablecer Datos de Ejemplo Iniciales</span>
            </button>

          </div>

        </div>

      </div>
    </div>
  );
};
