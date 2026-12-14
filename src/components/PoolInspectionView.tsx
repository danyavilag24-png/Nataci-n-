import React, { useState } from 'react';
import { PoolInspectionItem, PoolInspectionReport } from '../types/swimControl';
import { 
  CheckCircle2, 
  ShieldCheck, 
  AlertTriangle, 
  Thermometer, 
  Droplets, 
  Printer, 
  Plus, 
  FileCheck,
  Edit2
} from 'lucide-react';
import { FizzyDownloadButton } from './AnimatedButtons';
import { downloadPoolCertificatePdf } from '../utils/pdfGenerator';

interface PoolInspectionViewProps {
  inspection: PoolInspectionReport;
  onUpdateInspection: (report: PoolInspectionReport) => void;
  canEdit: boolean;
}

export const PoolInspectionView: React.FC<PoolInspectionViewProps> = ({
  inspection,
  onUpdateInspection,
  canEdit,
}) => {
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newCategory, setNewCategory] = useState<PoolInspectionItem['category']>('Agua y Temperatura');
  const [newParameter, setNewParameter] = useState('');
  const [newStandard, setNewStandard] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newStatus, setNewStatus] = useState<'conforme' | 'observacion' | 'no_conforme'>('conforme');
  const [newNotes, setNewNotes] = useState('');

  // Update chemical quick inputs
  const handleUpdateChemical = (field: 'waterTemp' | 'waterPh' | 'chlorinePpm', val: string) => {
    onUpdateInspection({
      ...inspection,
      [field]: val,
    });
  };

  // Toggle status of an item
  const handleToggleItemStatus = (itemId: string, newStatusVal: 'conforme' | 'observacion' | 'no_conforme') => {
    const updatedItems = inspection.items.map((it) =>
      it.id === itemId ? { ...it, status: newStatusVal } : it
    );
    const hasNonConforme = updatedItems.some((i) => i.status === 'no_conforme');
    onUpdateInspection({
      ...inspection,
      items: updatedItems,
      competitionReady: !hasNonConforme,
    });
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newParameter.trim()) return;

    const newItem: PoolInspectionItem = {
      id: `insp-item-${Date.now()}`,
      category: newCategory,
      parameter: newParameter,
      requiredStandard: newStandard,
      measuredValue: newValue,
      status: newStatus,
      notes: newNotes,
    };

    onUpdateInspection({
      ...inspection,
      items: [...inspection.items, newItem],
    });

    setIsAddingItem(false);
    setNewParameter('');
    setNewStandard('');
    setNewValue('');
    setNewNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border border-emerald-800/60 rounded-2xl p-6 shadow-xl text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-600/40">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-wide text-emerald-300">
                  CHEQUEO TÉCNICO DE ALBERCA DE COMPETENCIA
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-900 text-emerald-200 border border-emerald-700">
                  ESTÁNDAR FINA / WORLD AQUATICS
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Auditoría reglamentaria de vaso de 25m, 6 carriles, temperatura, pH, banderas de viraje y cronometraje.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 ${
              inspection.competitionReady
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-rose-600 text-white'
            }`}>
              <CheckCircle2 className="w-4 h-4" />
              {inspection.competitionReady ? 'ALBERCA APTA PARA COMPETENCIA' : 'REQUIERE AJUSTES TÉCNICOS'}
            </div>
            <FizzyDownloadButton
              label="Descargar Certificado"
              onDownload={() => downloadPoolCertificatePdf(inspection)}
              icon={<Printer className="w-4 h-4 shrink-0 text-sky-400" />}
            />
          </div>
        </div>
      </div>

      {/* Primary Physical / Chemical Parameters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Water Temperature */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold">
              <Thermometer className="w-4 h-4 text-amber-400" />
              <span>Temperatura del Agua</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <input
                type="text"
                disabled={!canEdit}
                value={inspection.waterTemp}
                onChange={(e) => handleUpdateChemical('waterTemp', e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-xl font-black text-amber-400 w-32 font-mono focus:outline-none focus:border-cyan-500"
              />
              <span className="text-[11px] text-slate-400">Norma: 25-28 °C</span>
            </div>
          </div>
          <span className="p-2 rounded-lg bg-emerald-950 text-emerald-400 text-xs font-bold border border-emerald-800">
            Óptima
          </span>
        </div>

        {/* pH */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span>Equilibrio pH</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <input
                type="text"
                disabled={!canEdit}
                value={inspection.waterPh}
                onChange={(e) => handleUpdateChemical('waterPh', e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-xl font-black text-cyan-400 w-24 font-mono focus:outline-none focus:border-cyan-500"
              />
              <span className="text-[11px] text-slate-400">Norma: 7.2 - 7.8</span>
            </div>
          </div>
          <span className="p-2 rounded-lg bg-emerald-950 text-emerald-400 text-xs font-bold border border-emerald-800">
            Neutral
          </span>
        </div>

        {/* Chlorine */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-semibold">
              <Droplets className="w-4 h-4 text-emerald-400" />
              <span>Cloro Libre Residual</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <input
                type="text"
                disabled={!canEdit}
                value={inspection.chlorinePpm}
                onChange={(e) => handleUpdateChemical('chlorinePpm', e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-xl font-black text-emerald-400 w-36 font-mono focus:outline-none focus:border-cyan-500"
              />
              <span className="text-[11px] text-slate-400">Norma: 1.2-2.5 ppm</span>
            </div>
          </div>
          <span className="p-2 rounded-lg bg-emerald-950 text-emerald-400 text-xs font-bold border border-emerald-800">
            Desinfectado
          </span>
        </div>
      </div>

      {/* Checklist Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">
              Puntos de Verificación Reglamentaria de Alberca
            </h3>
            <p className="text-xs text-slate-400">
              Evaluación técnica de carriles, bloques de salida, banderines y sistemas de cronometraje
            </p>
          </div>

          {canEdit && (
            <button
              onClick={() => setIsAddingItem(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-xs text-white shadow transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Agregar Punto de Chequeo
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Parámetro / Elemento</th>
                <th className="py-3 px-4">Estándar FINA Requerido</th>
                <th className="py-3 px-4">Medición / Estado Verificado</th>
                <th className="py-3 px-4 text-center">Dictamen</th>
                <th className="py-3 px-4">Observaciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {inspection.items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-4 font-semibold text-slate-200">
                    {item.category}
                  </td>
                  <td className="py-3 px-4 font-bold text-white">
                    {item.parameter}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-xs">
                    {item.requiredStandard}
                  </td>
                  <td className="py-3 px-4 text-cyan-300 font-medium">
                    {item.measuredValue}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {canEdit ? (
                      <select
                        value={item.status}
                        onChange={(e) => handleToggleItemStatus(item.id, e.target.value as any)}
                        className={`text-xs font-bold rounded-lg px-2 py-1 border cursor-pointer ${
                          item.status === 'conforme'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                            : item.status === 'observacion'
                            ? 'bg-amber-950 text-amber-300 border-amber-700'
                            : 'bg-rose-950 text-rose-300 border-rose-700'
                        }`}
                      >
                        <option value="conforme">Conforme ✓</option>
                        <option value="observacion">Observación ⚠</option>
                        <option value="no_conforme">No Conforme ✗</option>
                      </select>
                    ) : (
                      <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-bold ${
                        item.status === 'conforme'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                          : 'bg-rose-950 text-rose-300 border border-rose-700'
                      }`}>
                        {item.status === 'conforme' ? 'Conforme ✓' : 'No Conforme'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-xs">
                    {item.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* General Summary Footer */}
        <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-slate-300">
          <div>
            <p className="font-bold text-white">Dictamen Final del Juez Árbitro:</p>
            <p className="text-slate-400 mt-0.5">{inspection.observations}</p>
          </div>
          <div className="text-right shrink-0">
            <span className="block font-bold text-white">{inspection.inspectorName}</span>
            <span className="text-[11px] text-cyan-400">{inspection.inspectorRole}</span>
          </div>
        </div>
      </div>

      {/* Modal Add Checklist Item */}
      {isAddingItem && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Nuevo Punto de Chequeo de Alberca
            </h3>

            <form onSubmit={handleAddItem} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Categoría</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value="Agua y Temperatura">Agua y Temperatura</option>
                  <option value="Carriles y Señalética">Carriles y Señalética</option>
                  <option value="Bloques y Salidas">Bloques y Salidas</option>
                  <option value="Electrónica y Cronometraje">Electrónica y Cronometraje</option>
                  <option value="Seguridad y Primeros Auxilios">Seguridad y Primeros Auxilios</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Parámetro</label>
                <input
                  type="text"
                  required
                  value={newParameter}
                  onChange={(e) => setNewParameter(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  placeholder="Ej. Banderines de dorso a 5m"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Estándar Requerido</label>
                <input
                  type="text"
                  required
                  value={newStandard}
                  onChange={(e) => setNewStandard(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  placeholder="Ej. 5.0m exactos de la pared"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Valor Medido</label>
                <input
                  type="text"
                  required
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  placeholder="Ej. Verificado con cinta láser"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Estado</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value="conforme">Conforme</option>
                  <option value="observacion">Con Observación</option>
                  <option value="no_conforme">No Conforme</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notas</label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  placeholder="Observaciones de instalación"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddingItem(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Guardar Punto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
