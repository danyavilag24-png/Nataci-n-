import React, { useState } from 'react';
import { InventoryItem, InventoryMovement, DiscardedItem } from '../types/swimControl';
import { 
  Package, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  AlertTriangle, 
  DollarSign, 
  Search, 
  Filter,
  CheckCircle2,
  Boxes,
  Trash2,
  X,
  AlertOctagon,
  ShieldAlert,
  Archive,
  RefreshCw
} from 'lucide-react';

interface InventoryViewProps {
  inventory: InventoryItem[];
  onUpdateInventory: (items: InventoryItem[]) => void;
  discardedItems: DiscardedItem[];
  onUpdateDiscardedItems: (items: DiscardedItem[]) => void;
  canEdit: boolean;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  onUpdateInventory,
  discardedItems = [],
  onUpdateDiscardedItems,
  canEdit,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'activo' | 'desecho'>('activo');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [movementModalItem, setMovementModalItem] = useState<InventoryItem | null>(null);

  // Decommission / Discard Modal State
  const [discardModalItem, setDiscardModalItem] = useState<InventoryItem | null>(null);
  const [discardQty, setDiscardQty] = useState(1);
  const [discardReason, setDiscardReason] = useState<DiscardedItem['reason']>('Roto / Dañado');
  const [discardResponsible, setDiscardResponsible] = useState('Jefe de Mantenimiento / Almacén');
  const [discardNotes, setDiscardNotes] = useState('');

  // Direct Scrap Registration Modal State
  const [isDirectScrapModalOpen, setIsDirectScrapModalOpen] = useState(false);
  const [scrapName, setScrapName] = useState('');
  const [scrapCode, setScrapCode] = useState('');
  const [scrapCategory, setScrapCategory] = useState('Cronometraje y Equipo');
  const [scrapQty, setScrapQty] = useState(1);
  const [scrapUnit, setScrapUnit] = useState('piezas');
  const [scrapReason, setScrapReason] = useState<DiscardedItem['reason']>('Roto / Dañado');
  const [scrapLossValue, setScrapLossValue] = useState(350);
  const [scrapResponsible, setScrapResponsible] = useState('Jefe de Mantenimiento / Almacén');
  const [scrapNotes, setScrapNotes] = useState('');

  // Movement Form
  const [movementType, setMovementType] = useState<'entrada' | 'salida'>('entrada');
  const [movementQty, setMovementQty] = useState(1);
  const [movementReason, setMovementReason] = useState('');

  // Add Item Form
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InventoryItem['category']>('Cronometraje y Equipo');
  const [stock, setStock] = useState<number | string>('');
  const [minStock, setMinStock] = useState<number | string>('');
  const [unit, setUnit] = useState('piezas');
  const [unitPrice, setUnitPrice] = useState<number | string>('');
  const [location, setLocation] = useState('Bodega Principal');

  // Metrics for Active Inventory
  const totalValuation = inventory.reduce((sum, item) => sum + item.stock * item.unitPrice, 0);
  const totalUnits = inventory.reduce((sum, item) => sum + item.stock, 0);
  const lowStockCount = inventory.filter((item) => item.stock <= item.minStock).length;

  // Metrics for Discarded / Scrap
  const totalDiscardedUnits = discardedItems.reduce((sum, it) => sum + it.quantity, 0);
  const totalLossValuation = discardedItems.reduce((sum, it) => sum + (it.lossValue || 0), 0);

  const handleOpenMovement = (item: InventoryItem, type: 'entrada' | 'salida') => {
    setMovementModalItem(item);
    setMovementType(type);
    setMovementQty(1);
    setMovementReason('');
  };

  const handleOpenDiscard = (item: InventoryItem) => {
    setDiscardModalItem(item);
    setDiscardQty(1);
    setDiscardReason('Roto / Dañado');
    setDiscardResponsible('Jefe de Mantenimiento / Almacén');
    setDiscardNotes('');
  };

  const handleExecuteMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movementModalItem || movementQty <= 0) return;

    const delta = movementType === 'entrada' ? movementQty : -movementQty;
    const newStock = Math.max(0, movementModalItem.stock + delta);

    const updated = inventory.map((it) =>
      it.id === movementModalItem.id
        ? {
            ...it,
            stock: newStock,
            lastUpdated: new Date().toISOString().split('T')[0],
          }
        : it
    );

    onUpdateInventory(updated);
    setMovementModalItem(null);
  };

  // Confirm item discard (decommission)
  const handleExecuteDiscard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discardModalItem || discardQty <= 0) return;

    const safeQty = Math.min(discardModalItem.stock, discardQty);
    const newStock = Math.max(0, discardModalItem.stock - safeQty);

    // 1. Deduct from active inventory
    const updatedInventory = inventory.map((it) =>
      it.id === discardModalItem.id
        ? {
            ...it,
            stock: newStock,
            lastUpdated: new Date().toISOString().split('T')[0],
          }
        : it
    );
    onUpdateInventory(updatedInventory);

    // 2. Add to discarded items
    const newDiscarded: DiscardedItem = {
      id: `disc-${Date.now()}`,
      itemId: discardModalItem.id,
      itemCode: discardModalItem.code,
      itemName: discardModalItem.name,
      category: discardModalItem.category,
      quantity: safeQty,
      unit: discardModalItem.unit,
      reason: discardReason,
      date: new Date().toISOString().split('T')[0],
      responsible: discardResponsible,
      lossValue: safeQty * discardModalItem.unitPrice,
      notes: discardNotes.trim() || undefined,
    };

    onUpdateDiscardedItems([newDiscarded, ...discardedItems]);
    setDiscardModalItem(null);
  };

  // Add brand new product to active inventory
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      code: code.trim() || `ITM-${inventory.length + 1}`,
      name: name.trim(),
      category,
      stock: Number(stock) || 0,
      minStock: Number(minStock) || 0,
      unit,
      unitPrice: Number(unitPrice) || 0,
      location,
      lastUpdated: new Date().toISOString().split('T')[0],
    };

    onUpdateInventory([...inventory, newItem]);
    setIsAddItemOpen(false);
    setCode('');
    setName('');
    setStock('');
    setMinStock('');
    setUnitPrice('');
  };

  // Direct scrap log registration
  const handleAddDirectScrap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scrapName.trim()) return;

    const newScrap: DiscardedItem = {
      id: `disc-${Date.now()}`,
      itemCode: scrapCode.trim() || 'BAJA-DIR',
      itemName: scrapName.trim(),
      category: scrapCategory,
      quantity: Number(scrapQty) || 1,
      unit: scrapUnit,
      reason: scrapReason,
      date: new Date().toISOString().split('T')[0],
      responsible: scrapResponsible.trim() || 'Almacén de Bajas',
      lossValue: Number(scrapLossValue) || 0,
      notes: scrapNotes.trim() || undefined,
    };

    onUpdateDiscardedItems([newScrap, ...discardedItems]);
    setIsDirectScrapModalOpen(false);
    setScrapName('');
    setScrapCode('');
    setScrapQty(1);
    setScrapLossValue(0);
    setScrapNotes('');
  };

  // Remove discarded record
  const handleDeleteDiscarded = (id: string) => {
    if (window.confirm('¿Eliminar este registro de material desechado del historial de bajas?')) {
      onUpdateDiscardedItems(discardedItems.filter((d) => d.id !== id));
    }
  };

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const filteredDiscarded = discardedItems.filter((item) => {
    return item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           (item.itemCode && item.itemCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
           item.reason.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-cyan-400" />
            Gestión Integral de Inventarios y Almacén
          </h2>
          <p className="text-xs text-slate-400">
            Control de insumos de competencia, tienda, químicos y <strong>registro de bajas de material dañado o inservible</strong>.
          </p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setCode('');
                setName('');
                setStock('');
                setMinStock('');
                setUnitPrice('');
                setIsAddItemOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 font-bold text-xs sm:text-sm text-white shadow-lg shadow-cyan-600/30 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Agregar Producto
            </button>

            <button
              onClick={() => setIsDirectScrapModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-xs sm:text-sm transition cursor-pointer"
              title="Registrar material roto, dañado o que ya no sirve"
            >
              <Trash2 className="w-4 h-4 text-rose-400" /> Registrar Material Desechado
            </button>
          </div>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-2 text-xs sm:text-sm">
        <button
          onClick={() => setActiveSubTab('activo')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
            activeSubTab === 'activo'
              ? 'bg-cyan-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>📦 Inventario Activo y Suministros ({inventory.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('desecho')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
            activeSubTab === 'desecho'
              ? 'bg-rose-700 text-white shadow-md'
              : 'text-slate-400 hover:text-rose-400 hover:bg-slate-800'
          }`}
        >
          <AlertOctagon className="w-4 h-4" />
          <span>⚠️ Cosas que ya no sirvan ({discardedItems.length})</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* SUB-TAB 1: INVENTARIO ACTIVO */}
      {/* ========================================================= */}
      {activeSubTab === 'activo' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Valuación Total Activa</span>
                <span className="text-2xl font-black text-white mt-1 block">
                  ${totalValuation.toLocaleString()} <span className="text-xs font-normal text-slate-400">MXN</span>
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-950 text-emerald-400">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Unidades en Existencia</span>
                <span className="text-2xl font-black text-cyan-400 mt-1 block">
                  {totalUnits} <span className="text-xs font-normal text-slate-400">unidades</span>
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-cyan-950 text-cyan-400">
                <Boxes className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Alertas de Stock Mínimo</span>
                <span className="text-2xl font-black text-amber-400 mt-1 block">
                  {lowStockCount} <span className="text-xs font-normal text-slate-400">artículos</span>
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-950 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por código o nombre de producto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg text-xs py-2 px-3 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="all">Todas las Categorías</option>
                <option value="Cronometraje y Equipo">Cronometraje y Equipo</option>
                <option value="Seguridad y Señalización">Seguridad y Señalización</option>
                <option value="Premiación">Premiación</option>
                <option value="Químicos y Mantenimiento">Químicos y Mantenimiento</option>
                <option value="Tienda de Natación">Tienda de Natación</option>
              </select>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-slate-300">
                <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Código</th>
                    <th className="py-3 px-4">Artículo</th>
                    <th className="py-3 px-4">Categoría</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Mínimo</th>
                    <th className="py-3 px-4">Precio Unit.</th>
                    <th className="py-3 px-4">Subtotal</th>
                    <th className="py-3 px-4">Ubicación</th>
                    {canEdit && <th className="py-3 px-4 text-right">Acciones y Bajas</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredInventory.map((item) => {
                    const isLowStock = item.stock <= item.minStock;
                    const subtotal = item.stock * item.unitPrice;

                    return (
                      <tr key={item.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4 font-mono font-bold text-cyan-400">
                          {item.code}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-white block">{item.name}</span>
                          <span className="text-[10px] text-slate-400">Actualizado: {item.lastUpdated}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-300 text-xs">
                          {item.category}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-mono font-black text-sm ${isLowStock ? 'text-amber-400' : 'text-white'}`}>
                              {item.stock}
                            </span>
                            <span className="text-[10px] text-slate-400">{item.unit}</span>
                            {isLowStock && (
                              <span className="p-1 rounded bg-amber-950 text-amber-400" title="Bajo Stock">
                                <AlertTriangle className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-400">
                          {item.minStock}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-300">
                          ${item.unitPrice.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                          ${subtotal.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-slate-400 text-xs">
                          {item.location}
                        </td>
                        {canEdit && (
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenMovement(item, 'entrada')}
                                className="p-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 text-xs font-bold transition flex items-center gap-0.5 cursor-pointer"
                                title="Entrada de Stock"
                              >
                                <ArrowUpRight className="w-3.5 h-3.5" /> Entrada
                              </button>
                              <button
                                onClick={() => handleOpenMovement(item, 'salida')}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold transition flex items-center gap-0.5 cursor-pointer"
                                title="Salida Regular"
                              >
                                <ArrowDownLeft className="w-3.5 h-3.5" /> Salida
                              </button>
                              <button
                                onClick={() => handleOpenDiscard(item)}
                                className="p-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                title="Dar de baja producto que ya no sirve (Roto / Merma)"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                <span>Dar de Baja</span>
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 2: COSAS QUE YA NO SIRVAN (BAJAS / DESECHO) */}
      {/* ========================================================= */}
      {activeSubTab === 'desecho' && (
        <div className="space-y-6">
          {/* Scrap KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-rose-900/60 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-rose-300 block">Total Artículos Inservibles</span>
                <span className="text-2xl font-black text-rose-400 mt-1 block">
                  {totalDiscardedUnits} <span className="text-xs font-normal text-slate-400">piezas desechadas</span>
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-950 text-rose-400 border border-rose-800">
                <Trash2 className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Pérdida Económica Estimada</span>
                <span className="text-2xl font-black text-amber-400 mt-1 block">
                  ${totalLossValuation.toLocaleString()} <span className="text-xs font-normal text-slate-400">MXN</span>
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-950 text-amber-400 border border-amber-800">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 block">Registros de Baja</span>
                <span className="text-2xl font-black text-white mt-1 block">
                  {discardedItems.length} <span className="text-xs font-normal text-slate-400">incidencias</span>
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-indigo-950 text-indigo-400 border border-indigo-800">
                <Archive className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Discarded Items Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 text-rose-400" />
                  Registro Oficial de Materiales Dados de Baja (Inservibles)
                </h3>
                <p className="text-xs text-slate-400">
                  Histórico de artículos rotos, vencidos, oxidados o quemados por químicos que fueron retirados de circulación.
                </p>
              </div>

              {canEdit && (
                <button
                  onClick={() => setIsDirectScrapModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 font-bold text-xs text-white shadow-md transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Registrar Material Desechado
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Fecha</th>
                    <th className="py-3 px-4">Artículo Desechado</th>
                    <th className="py-3 px-3">Categoría</th>
                    <th className="py-3 px-3 text-center">Cant. Baja</th>
                    <th className="py-3 px-4">Motivo de Desecho</th>
                    <th className="py-3 px-4">Reportado Por</th>
                    <th className="py-3 px-4">Pérdida Est.</th>
                    <th className="py-3 px-4">Observaciones</th>
                    {canEdit && <th className="py-3 px-3 text-right">Acción</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredDiscarded.map((disc) => (
                    <tr key={disc.id} className="hover:bg-slate-850/40 transition">
                      <td className="py-3 px-4 font-mono text-slate-400">
                        {disc.date}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-rose-200 block">{disc.itemName}</span>
                        {disc.itemCode && <span className="text-[10px] text-slate-500 font-mono">Cód: {disc.itemCode}</span>}
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {disc.category}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-black text-rose-400 text-sm">
                        {disc.quantity} {disc.unit}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                          {disc.reason}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-300 text-xs">
                        {disc.responsible}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-amber-300">
                        ${(disc.lossValue || 0).toLocaleString()} MXN
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-xs max-w-xs truncate">
                        {disc.notes || '—'}
                      </td>
                      {canEdit && (
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleDeleteDiscarded(disc.id)}
                            className="p-1 rounded bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
                            title="Eliminar registro"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}

                  {filteredDiscarded.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-slate-400">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                        <p className="font-bold text-white text-sm">No hay registro de artículos inservibles</p>
                        <p className="text-xs text-slate-500 mt-1">Todos los equipos y suministros reportados se encuentran en condición operativa.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: REGISTRAR NUEVO ARTÍCULO (PRODUCTO) */}
      {/* ========================================================= */}
      {isAddItemOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-cyan-400" />
                Registrar Nuevo Producto / Suministro
              </h3>
              <button
                onClick={() => setIsAddItemOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Código del Artículo</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ej. CRON-FINA-01"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Cronometraje y Equipo">Cronometraje y Equipo</option>
                    <option value="Seguridad y Señalización">Seguridad y Señalización</option>
                    <option value="Premiación">Premiación</option>
                    <option value="Químicos y Mantenimiento">Químicos y Mantenimiento</option>
                    <option value="Tienda de Natación">Tienda de Natación</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nombre del Producto / Suministro *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Cronómetro Digital 100 Memorias a Prueba de Agua"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Stock Inicial *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                    placeholder="0"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Stock Mínimo</label>
                  <input
                    type="number"
                    min="0"
                    value={minStock}
                    onChange={(e) => setMinStock(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                    placeholder="5"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Unidad</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="piezas / kg / litros"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Precio Unitario ($ MXN)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    placeholder="0.00"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Ubicación en Fosa / Bodega</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ej. Cuarto de Jueces / Almacén Sur"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddItemOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 font-bold text-white shadow-md transition"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: DAR DE BAJA / DESECHAR ARTÍCULO QUE YA NO SIRVE */}
      {/* ========================================================= */}
      {discardModalItem && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-rose-800/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-rose-300 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-rose-400" />
                Dar de Baja Artículo (Ya No Sirve)
              </h3>
              <button
                onClick={() => setDiscardModalItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-900/60 text-xs space-y-1">
              <span className="text-slate-400">Producto a dar de baja:</span>
              <p className="font-bold text-white text-sm">{discardModalItem.name}</p>
              <p className="text-slate-300">
                Existencia activa: <strong className="text-cyan-400 font-mono">{discardModalItem.stock} {discardModalItem.unit}</strong>
              </p>
              <p className="text-[11px] text-amber-300">
                ⚠️ Al confirmar la baja, las unidades se descontarán del inventario activo y se archivarán en el registro de inservibles/desecho.
              </p>
            </div>

            <form onSubmit={handleExecuteDiscard} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Cantidad a Desechar (Máx {discardModalItem.stock} {discardModalItem.unit})
                </label>
                <input
                  type="number"
                  min="1"
                  max={discardModalItem.stock}
                  required
                  value={discardQty}
                  onChange={(e) => setDiscardQty(parseInt(e.target.value, 10) || 1)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono font-bold text-lg"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Motivo de la Baja</label>
                <select
                  value={discardReason}
                  onChange={(e) => setDiscardReason(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value="Roto / Dañado">Roto / Dañado por impacto o uso</option>
                  <option value="Deteriorado por Cloro / Químicos">Deteriorado por Cloro / Corrosión</option>
                  <option value="Vencido / Caducado">Vencido / Caducado</option>
                  <option value="Falla Electrónica Inservible">Falla Electrónica Inservible</option>
                  <option value="Extraviado / Merma">Extraviado / Merma</option>
                  <option value="Otro">Otro motivo</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Responsable del Reporte</label>
                <input
                  type="text"
                  required
                  value={discardResponsible}
                  onChange={(e) => setDiscardResponsible(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notas / Justificación</label>
                <textarea
                  value={discardNotes}
                  onChange={(e) => setDiscardNotes(e.target.value)}
                  placeholder="Detalles sobre por qué ya no sirve (ej. pantalla rota, cable desgarrado, sulfatado)..."
                  rows={2}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setDiscardModalItem(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white bg-rose-700 hover:bg-rose-600 shadow-md transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> Confirmar Baja Inservible
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: REGISTRAR MATERIAL DESECHADO DIRECTO */}
      {/* ========================================================= */}
      {isDirectScrapModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-rose-800/80 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-rose-300 flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-rose-400" />
                Registrar Material Desechado / Roto
              </h3>
              <button
                onClick={() => setIsDirectScrapModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDirectScrap} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Código de Referencia</label>
                  <input
                    type="text"
                    value={scrapCode}
                    onChange={(e) => setScrapCode(e.target.value)}
                    placeholder="Ej. DES-001"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Categoría</label>
                  <select
                    value={scrapCategory}
                    onChange={(e) => setScrapCategory(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="Cronometraje y Equipo">Cronometraje y Equipo</option>
                    <option value="Carriles y Fosa">Carriles y Fosa</option>
                    <option value="Químicos y Mantenimiento">Químicos y Mantenimiento</option>
                    <option value="Seguridad y Señalización">Seguridad y Señalización</option>
                    <option value="Accesorios y Tablas">Accesorios y Tablas</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nombre del Material o Equipo Inservible *</label>
                <input
                  type="text"
                  required
                  value={scrapName}
                  onChange={(e) => setScrapName(e.target.value)}
                  placeholder="Ej. Boyas rompeolas fracturadas, cable tensor roto..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Cantidad *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={scrapQty}
                    onChange={(e) => setScrapQty(parseInt(e.target.value, 10) || 1)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Unidad</label>
                  <input
                    type="text"
                    value={scrapUnit}
                    onChange={(e) => setScrapUnit(e.target.value)}
                    placeholder="piezas / kg"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Pérdida Est. ($ MXN)</label>
                  <input
                    type="number"
                    min="0"
                    value={scrapLossValue}
                    onChange={(e) => setScrapLossValue(parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Causa de Inutilidad</label>
                  <select
                    value={scrapReason}
                    onChange={(e) => setScrapReason(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="Roto / Dañado">Roto / Dañado</option>
                    <option value="Deteriorado por Cloro / Químicos">Deteriorado por Cloro / Químicos</option>
                    <option value="Vencido / Caducado">Vencido / Caducado</option>
                    <option value="Falla Electrónica Inservible">Falla Electrónica Inservible</option>
                    <option value="Extraviado / Merma">Extraviado / Merma</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Responsable</label>
                  <input
                    type="text"
                    value={scrapResponsible}
                    onChange={(e) => setScrapResponsible(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Observaciones / Destino Final</label>
                <textarea
                  value={scrapNotes}
                  onChange={(e) => setScrapNotes(e.target.value)}
                  placeholder="Detallar causa de falla, lugar de desecho o reciclaje..."
                  rows={2}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsDirectScrapModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 font-bold text-white shadow-md transition"
                >
                  Guardar en Bajas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Movement Modal (Entrada / Salida Regular) */}
      {movementModalItem && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-cyan-400" />
              {movementType === 'entrada' ? 'Registrar Entrada de Stock' : 'Registrar Salida de Stock'}
            </h3>

            <div className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs space-y-1">
              <span className="text-slate-400">Artículo:</span>
              <p className="font-bold text-white">{movementModalItem.name} ({movementModalItem.code})</p>
              <p className="text-slate-300">Existencia actual: <strong className="text-cyan-400 font-mono">{movementModalItem.stock} {movementModalItem.unit}</strong></p>
            </div>

            <form onSubmit={handleExecuteMovement} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Cantidad a {movementType === 'entrada' ? 'ingresar' : 'descontar'}
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={movementQty}
                  onChange={(e) => setMovementQty(parseInt(e.target.value, 10) || 1)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono font-bold text-lg"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Motivo / Responsable</label>
                <input
                  type="text"
                  required
                  value={movementReason}
                  onChange={(e) => setMovementReason(e.target.value)}
                  placeholder="Ej. Compra a proveedor / Entrega a jueces"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setMovementModalItem(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-lg font-bold text-white cursor-pointer ${
                    movementType === 'entrada' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                  }`}
                >
                  Confirmar {movementType === 'entrada' ? 'Entrada' : 'Salida'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
