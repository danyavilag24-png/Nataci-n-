import React, { useState } from 'react';
import { 
  MaintenanceEquipment, 
  MaintenanceWorkOrder 
} from '../types/swimControl';
import { 
  Wrench, 
  Flame, 
  Gauge, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Plus, 
  X, 
  Check, 
  Layers, 
  Droplets, 
  Thermometer, 
  Filter, 
  Search, 
  ShieldAlert, 
  FileText, 
  Zap, 
  ArrowUpRight,
  ClipboardList
} from 'lucide-react';

interface MaintenanceViewProps {
  equipment: MaintenanceEquipment[];
  onUpdateEquipment: (equipment: MaintenanceEquipment[]) => void;
  orders: MaintenanceWorkOrder[];
  onUpdateOrders: (orders: MaintenanceWorkOrder[]) => void;
  canEdit: boolean;
}

export const MaintenanceView: React.FC<MaintenanceViewProps> = ({
  equipment,
  onUpdateEquipment,
  orders,
  onUpdateOrders,
  canEdit,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'equipos' | 'ordenes' | 'checklist'>('equipos');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'todas' | 'pendiente' | 'en_proceso' | 'completado'>('todas');
  const [searchTerm, setSearchTerm] = useState('');

  // New Work Order Modal
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string>('');
  const [orderTitle, setOrderTitle] = useState('');
  const [orderType, setOrderType] = useState<'preventivo' | 'correctivo' | 'urgente' | 'rutinario'>('preventivo');
  const [orderPriority, setOrderPriority] = useState<'baja' | 'media' | 'alta' | 'critica'>('media');
  const [orderTechnician, setOrderTechnician] = useState('Téc. Alberto Carmona (Mantenimiento Acuático)');
  const [orderDescription, setOrderDescription] = useState('');
  const [orderCost, setOrderCost] = useState(0);

  // Complete Order Modal
  const [completingOrder, setCompletingOrder] = useState<MaintenanceWorkOrder | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Daily Pre-Competition Checklist state
  const [checklist, setChecklist] = useState<{ id: string; title: string; standard: string; done: boolean; category: string }[]>([
    { id: 'chk-1', title: 'Retrolavado de filtros de arena (Backwash)', standard: '6 min retrolavado + 2 min enjuague por tanque de 36"', done: true, category: 'Filtración' },
    { id: 'chk-2', title: 'Temperatura de caldera y fosa', standard: 'Rango oficial FINA 25.0 °C - 28.0 °C (Registrado 26.8 °C)', done: true, category: 'Climatización' },
    { id: 'chk-3', title: 'Aspirado robotizado de fondo de alberca', standard: 'Sin sedimentos visibles en fondo ni paredes de 25m', done: true, category: 'Fosa' },
    { id: 'chk-4', title: 'Tensión de cables de acero de 6 carriles', standard: 'Tensión con torquímetro a 1.2 kN en trinquete de cabeceras', done: true, category: 'Carriles' },
    { id: 'chk-5', title: 'Banderines de dorso y cuerda de salida en falso', standard: 'Banderines a 5.0m de ambas paredes; cuerda a 15.0m', done: true, category: 'Reglamentación' },
    { id: 'chk-6', title: 'Inspección de 6 bloques de salida Omega', standard: 'Superficie antideslizante sin desgaste y cuña de dorso fija', done: true, category: 'Bloques' },
    { id: 'chk-7', title: 'Dosificación química matutina', standard: 'Cloro libre: 1.85 ppm (1.2 - 2.5) • pH: 7.45 (7.2 - 7.8)', done: true, category: 'Químicos' },
    { id: 'chk-8', title: 'Iluminación cenital y subacuática', standard: 'Superficie mayor a 600 lux para jueces y público', done: true, category: 'Eléctrico' },
    { id: 'chk-9', title: 'Canastillas y trampas de pelo de bombas 1 y 2', standard: 'Revisión sin obstrucciones de hojas ni restos de gorras', done: false, category: 'Bombeo' },
    { id: 'chk-10', title: 'Prueba de conmutación de bomba de respaldo 3', standard: 'Encendido manual en vacío durante 3 minutos', done: false, category: 'Emergencia' },
  ]);

  // Statistics
  const totalEquipment = equipment.length;
  const optimalEquipment = equipment.filter((e) => e.status === 'optimo').length;
  const attentionEquipment = equipment.filter((e) => e.status === 'atencion_requerida').length;
  const pendingOrders = orders.filter((o) => o.status === 'pendiente' || o.status === 'en_proceso').length;
  const completedOrders = orders.filter((o) => o.status === 'completado').length;
  const checklistProgress = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);

  // Filter equipment
  const filteredEquipment = equipment.filter((eq) => {
    const matchesSearch = eq.name.toLowerCase().includes(searchTerm.toLowerCase()) || eq.code.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (categoryFilter === 'todos') return true;
    return eq.category === categoryFilter;
  });

  // Filter orders
  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter === 'todas') return true;
    return o.status === orderStatusFilter;
  });

  // Handlers
  const handleToggleChecklistItem = (id: string) => {
    if (!canEdit) return;
    setChecklist((prev) => prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  };

  const handleUpdateEquipmentStatus = (id: string, status: MaintenanceEquipment['status']) => {
    if (!canEdit) return;
    const updated = equipment.map((eq) => (eq.id === id ? { ...eq, status } : eq));
    onUpdateEquipment(updated);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderTitle.trim()) return;

    const matchedEq = equipment.find((eq) => eq.id === selectedEquipmentId);

    const newOrder: MaintenanceWorkOrder = {
      id: `ord-${Date.now()}`,
      folio: `OT-2026-${(orders.length + 1).toString().padStart(3, '0')}`,
      equipmentId: selectedEquipmentId || undefined,
      equipmentName: matchedEq ? matchedEq.name : 'Instalación General Fosa de Natación',
      title: orderTitle.trim(),
      type: orderType,
      priority: orderPriority,
      technician: orderTechnician.trim(),
      date: new Date().toISOString().split('T')[0],
      estimatedCost: orderCost,
      status: 'pendiente',
      description: orderDescription.trim(),
    };

    onUpdateOrders([newOrder, ...orders]);
    setOrderTitle('');
    setOrderDescription('');
    setOrderCost(0);
    setShowNewOrderModal(false);
  };

  const handleAdvanceOrderStatus = (order: MaintenanceWorkOrder) => {
    if (!canEdit) return;
    if (order.status === 'pendiente') {
      const updated = orders.map((o) => (o.id === order.id ? { ...o, status: 'en_proceso' as const } : o));
      onUpdateOrders(updated);
    } else if (order.status === 'en_proceso') {
      setCompletingOrder(order);
      setResolutionNotes('');
    }
  };

  const handleFinishOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingOrder) return;

    const updated = orders.map((o) =>
      o.id === completingOrder.id
        ? {
            ...o,
            status: 'completado' as const,
            resolutionNotes: resolutionNotes.trim() || 'Servicio ejecutado a conformidad técnica.',
            completedAt: new Date().toLocaleString(),
          }
        : o
    );

    onUpdateOrders(updated);
    setCompletingOrder(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner and Navigation */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-blue-500/10 text-cyan-400 border border-blue-500/20">
                <Wrench className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl font-black text-white tracking-wide">
                  Mantenimiento Técnico y Fosa Acuática
                </h1>
                <p className="text-sm text-slate-400">
                  Control preventivo de bombas de 5 HP, calderas a 26.8 °C, filtración, cables de 6 carriles y bitácora técnica.
                </p>
              </div>
            </div>
          </div>

          {/* Sub-tab pills */}
          <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 self-start md:self-auto">
            <button
              onClick={() => setActiveSubTab('equipos')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeSubTab === 'equipos'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <Gauge className="w-4 h-4" />
              Equipos de la Fosa ({optimalEquipment}/{totalEquipment})
            </button>
            <button
              onClick={() => setActiveSubTab('ordenes')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeSubTab === 'ordenes'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <FileText className="w-4 h-4" />
              Bitácora de Órdenes ({pendingOrders} activas)
            </button>
            <button
              onClick={() => setActiveSubTab('checklist')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeSubTab === 'checklist'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              Checklist Pre-Competencia ({checklistProgress}%)
            </button>
          </div>
        </div>

        {/* Technical KPIs Header */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Temperatura Fosa</p>
            <p className="text-xl font-black text-cyan-400 mt-1 flex items-center gap-1.5">
              <Thermometer className="w-5 h-5 text-cyan-400" />
              26.8 °C
            </p>
            <p className="text-[10px] text-emerald-400 mt-1">Óptimo FINA (25.0 - 28.0 °C)</p>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Tasa de Bombeo</p>
            <p className="text-xl font-black text-blue-400 mt-1 flex items-center gap-1.5">
              <Activity className="w-5 h-5 text-blue-400" />
              180 m³/h
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Bombas 1 y 2 en paralelo</p>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Presión Diferencial</p>
            <p className="text-xl font-black text-indigo-400 mt-1 flex items-center gap-1.5">
              <Gauge className="w-5 h-5 text-indigo-400" />
              0.35 bar
            </p>
            <p className="text-[10px] text-emerald-400 mt-1">Filtros limpios post-retrolavado</p>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Tensión 6 Carriles</p>
            <p className="text-xl font-black text-amber-400 mt-1 flex items-center gap-1.5">
              <Layers className="w-5 h-5 text-amber-400" />
              1.2 kN
            </p>
            <p className="text-[10px] text-slate-400 mt-1">7 cables calibrados</p>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Disponibilidad Fosa</p>
            <p className="text-xl font-black text-emerald-400 mt-1">99.8%</p>
            <p className="text-[10px] text-slate-400 mt-1">Listo para jornada matutina</p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* SUB-TAB 1: EQUIPOS CRÍTICOS DE LA FOSA */}
      {/* ========================================================= */}
      {activeSubTab === 'equipos' && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar equipo o código..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <span className="text-xs text-slate-400 font-medium">Categoría:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
              >
                <option value="todos">Todas las categorías ({equipment.length})</option>
                <option value="Bombeo y Recirculación">Bombeo y Recirculación</option>
                <option value="Filtración y Lecho Filtrante">Filtración y Lecho Filtrante</option>
                <option value="Caldera y Climatización">Caldera y Climatización</option>
                <option value="Químicos y Dosificación">Químicos y Dosificación</option>
                <option value="Carriles y Fosa de 6 Carriles">Carriles y Fosa de 6 Carriles</option>
                <option value="Iluminación y Eléctrico">Iluminación y Eléctrico</option>
              </select>

              {canEdit && (
                <button
                  onClick={() => setShowNewOrderModal(true)}
                  className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-cyan-600/20"
                >
                  <Plus className="w-4 h-4" />
                  Nueva Orden
                </button>
              )}
            </div>
          </div>

          {/* Equipment Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEquipment.map((eq) => {
              const statusColors = {
                optimo: 'bg-emerald-950/80 text-emerald-300 border-emerald-800',
                en_servicio: 'bg-blue-950/80 text-blue-300 border-blue-800',
                atencion_requerida: 'bg-amber-950/80 text-amber-300 border-amber-800',
                fuera_de_servicio: 'bg-rose-950/80 text-rose-300 border-rose-800',
              };

              const statusLabels = {
                optimo: 'Óptimo 100%',
                en_servicio: 'En Servicio',
                atencion_requerida: 'Atención Requerida',
                fuera_de_servicio: 'Fuera de Servicio',
              };

              return (
                <div 
                  key={eq.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between hover:border-slate-700 transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="font-mono text-[11px] font-bold text-cyan-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {eq.code}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusColors[eq.status]}`}>
                        {statusLabels[eq.status]}
                      </span>
                    </div>

                    <h3 className="font-bold text-white text-sm leading-snug">{eq.name}</h3>
                    <p className="text-[11px] text-slate-400 mt-1">{eq.brandModel}</p>
                    <p className="text-[10px] text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-cyan-400 inline" /> {eq.location}
                    </p>

                    {/* Operational Metric Badge */}
                    <div className="mt-3 p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-xs font-mono text-cyan-300 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span className="truncate">{eq.operationalMetric}</span>
                    </div>

                    <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                      {eq.notes}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <div>
                      <p className="text-[9px] uppercase text-slate-500">Último Mantenimiento:</p>
                      <p className="font-medium text-slate-300">{eq.lastMaintenance}</p>
                    </div>

                    {canEdit && (
                      <button
                        onClick={() => {
                          setSelectedEquipmentId(eq.id);
                          setOrderTitle(`Mantenimiento para ${eq.name}`);
                          setShowNewOrderModal(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-bold transition cursor-pointer"
                      >
                        Programar OT
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 2: BITÁCORA DE ÓRDENES DE TRABAJO */}
      {/* ========================================================= */}
      {activeSubTab === 'ordenes' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Filtrar Estatus:</span>
              {(['todas', 'pendiente', 'en_proceso', 'completado'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
                    orderStatusFilter === st
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>

            {canEdit && (
              <button
                onClick={() => {
                  setSelectedEquipmentId('');
                  setShowNewOrderModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Registrar Orden de Trabajo
              </button>
            )}
          </div>

          {/* Orders Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Folio / Título</th>
                    <th className="py-3 px-3">Equipo Afectado</th>
                    <th className="py-3 px-3">Tipo / Prioridad</th>
                    <th className="py-3 px-3">Técnico Asignado</th>
                    <th className="py-3 px-3 text-center">Estado</th>
                    <th className="py-3 px-3 text-right">Costo Est.</th>
                    <th className="py-3 px-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredOrders.map((ord) => {
                    const priorityBadge = {
                      baja: 'bg-slate-800 text-slate-300',
                      media: 'bg-blue-950 text-blue-300 border border-blue-800',
                      alta: 'bg-amber-950 text-amber-300 border border-amber-800',
                      critica: 'bg-rose-950 text-rose-300 border border-rose-800 font-bold',
                    };

                    const statusBadge: Record<string, string> = {
                      pendiente: 'bg-slate-800 text-slate-300',
                      en_proceso: 'bg-amber-950 text-amber-300 border border-amber-800',
                      en_progreso: 'bg-amber-950 text-amber-300 border border-amber-800',
                      completado: 'bg-emerald-950 text-emerald-300 border border-emerald-800',
                      cancelado: 'bg-rose-950 text-rose-300 border border-rose-800',
                    };

                    return (
                      <tr key={ord.id} className="hover:bg-slate-850/50 transition">
                        <td className="py-3 px-4">
                          <p className="font-mono font-bold text-cyan-400">{ord.folio}</p>
                          <p className="font-semibold text-slate-200 mt-0.5">{ord.title}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 max-w-sm truncate">{ord.description}</p>
                        </td>

                        <td className="py-3 px-3">
                          <p className="text-slate-300 font-medium">{ord.equipmentName}</p>
                          <p className="text-[10px] text-slate-500 font-mono">Fecha: {ord.date}</p>
                        </td>

                        <td className="py-3 px-3">
                          <div className="flex flex-col gap-1 items-start">
                            <span className="capitalize text-slate-300 text-[10px] font-semibold">{ord.type}</span>
                            <span className={`px-2 py-0.5 rounded text-[9px] uppercase ${priorityBadge[ord.priority]}`}>
                              {ord.priority}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-3 text-slate-300">{ord.technician}</td>

                        <td className="py-3 px-3 text-center">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${statusBadge[ord.status]}`}>
                            {ord.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-slate-200">
                          ${ord.estimatedCost} MXN
                        </td>

                        <td className="py-3 px-4 text-right">
                          {canEdit && ord.status !== 'completado' ? (
                            <button
                              onClick={() => handleAdvanceOrderStatus(ord)}
                              className={`px-3 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                                ord.status === 'pendiente'
                                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              }`}
                            >
                              {ord.status === 'pendiente' ? 'Iniciar OT' : 'Completar ✓'}
                            </button>
                          ) : (
                            <span className="text-[10px] text-emerald-400 font-bold flex items-center justify-end gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 inline" /> Resuelto
                            </span>
                          )}
                        </td>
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
      {/* SUB-TAB 3: CHECKLIST TÉCNICO PRE-COMPETENCIA */}
      {/* ========================================================= */}
      {activeSubTab === 'checklist' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-cyan-400" />
                  Inspección Operativa Diaria de Fosa y Máquinas (06:00 - 08:00 AM)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Revisión obligatoria previa a la apertura de alberca para afloje de competidores.
                </p>
              </div>

              <div className="text-right">
                <span className="text-2xl font-black text-cyan-400">{checklistProgress}%</span>
                <p className="text-[10px] text-slate-500">Progreso Verificado</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleToggleChecklistItem(item.id)}
                  className={`p-3.5 rounded-xl border transition flex items-center justify-between cursor-pointer ${
                    item.done
                      ? 'bg-emerald-950/20 border-emerald-800/60 text-slate-200'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-lg flex items-center justify-center border transition ${
                      item.done 
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-bold' 
                        : 'border-slate-700 bg-slate-900'
                    }`}>
                      {item.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>

                    <div>
                      <p className={`font-bold text-xs ${item.done ? 'text-white' : 'text-slate-300'}`}>
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.standard}</p>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 border border-slate-800 text-slate-400">
                    {item.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 1: NUEVA ORDEN DE TRABAJO */}
      {/* ========================================================= */}
      {showNewOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative text-slate-200">
            <button
              onClick={() => setShowNewOrderModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <Wrench className="w-5 h-5 text-cyan-400" />
              <h3 className="font-bold text-white text-base">Registrar Nueva Orden de Trabajo</h3>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Título de la Tarea / Falla:</label>
                <input
                  type="text"
                  required
                  placeholder="ej. Calibración de termostato de caldera"
                  value={orderTitle}
                  onChange={(e) => setOrderTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Equipo Asociado:</label>
                <select
                  value={selectedEquipmentId}
                  onChange={(e) => setSelectedEquipmentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="">-- Mantenimiento General de Fosa --</option>
                  {equipment.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.code} - {eq.name} ({eq.location})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tipo de Servicio:</label>
                  <select
                    value={orderType}
                    onChange={(e) => setOrderType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="preventivo">Preventivo</option>
                    <option value="correctivo">Correctivo</option>
                    <option value="urgente">Urgente</option>
                    <option value="rutinario">Rutinario</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Prioridad:</label>
                  <select
                    value={orderPriority}
                    onChange={(e) => setOrderPriority(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="baja">Baja</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                    <option value="critica">Crítica (Freno de fosa)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Técnico Responsable:</label>
                  <input
                    type="text"
                    required
                    value={orderTechnician}
                    onChange={(e) => setOrderTechnician(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Costo Estimado (MXN):</label>
                  <input
                    type="number"
                    min={0}
                    value={orderCost}
                    onChange={(e) => setOrderCost(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Descripción y Procedimiento Técnico:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detalla las actividades a ejecutar, repuestos o herramientas necesarias..."
                  value={orderDescription}
                  onChange={(e) => setOrderDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewOrderModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold transition shadow-lg shadow-blue-600/30 cursor-pointer"
                >
                  Guardar Orden de Trabajo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: COMPLETAR ORDEN DE TRABAJO */}
      {/* ========================================================= */}
      {completingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-slate-200">
            <button
              onClick={() => setCompletingOrder(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-white text-base">Cierre de Orden de Trabajo</h3>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Folio: <strong className="text-cyan-400 font-mono">{completingOrder.folio}</strong> • {completingOrder.title}
            </p>

            <form onSubmit={handleFinishOrder} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notas de Resolución y Pruebas Realizadas:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="ej. Se reemplazó empaque, se purgó la línea y se verificó presión en 1.95 bar sin goteos."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCompletingOrder(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold transition shadow-lg shadow-emerald-600/30 cursor-pointer"
                >
                  Confirmar y Marcar Completada
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
