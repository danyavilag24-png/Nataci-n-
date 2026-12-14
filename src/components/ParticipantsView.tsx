import React, { useState } from 'react';
import { ParticipantType, Swimmer, SwimmerStyleEntry } from '../types/swimControl';
import { formatTimeInput } from '../utils/swimMeetEngine';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  X, 
  Check, 
  Sparkles,
  Award,
  RefreshCw,
  AlertTriangle,
  Clock,
  RotateCcw,
  History
} from 'lucide-react';
import { HistoricalSwimmerRecord } from '../types/swimControl';
import { findMatchingHistoricalAthlete } from '../utils/historicalTimesStore';

interface ParticipantsViewProps {
  swimmers: Swimmer[];
  onAddSwimmer: (swimmer: Swimmer) => void;
  onUpdateSwimmer: (swimmer: Swimmer) => void;
  onDeleteSwimmer: (id: string) => void;
  canEdit: boolean;
  onClearSwimmers?: () => void;
  onLoadDemoSwimmers?: () => void;
  athleteHistory?: HistoricalSwimmerRecord[];
}

export const ParticipantsView: React.FC<ParticipantsViewProps> = ({
  swimmers,
  onAddSwimmer,
  onUpdateSwimmer,
  onDeleteSwimmer,
  canEdit,
  onClearSwimmers,
  onLoadDemoSwimmers,
  athleteHistory = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'competidor' | 'profesor'>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'mujer' | 'hombre'>('all');
  const [confirmClearSwimmers, setConfirmClearSwimmers] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSwimmer, setEditingSwimmer] = useState<Swimmer | null>(null);

  // Form states - Start cleanly without prefilled dummy text
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState<number | string>('');
  const [gender, setGender] = useState<'mujer' | 'hombre'>('mujer');
  const [type, setType] = useState<ParticipantType>('competidor');
  const [notes, setNotes] = useState('');

  // Styles in form - Clean empty times (so user does not have to delete 00:30.00 manually)
  const [crolEnabled, setCrolEnabled] = useState(true);
  const [crolTime, setCrolTime] = useState('');

  const [dorsoEnabled, setDorsoEnabled] = useState(false);
  const [dorsoTime, setDorsoTime] = useState('');

  const [pechoEnabled, setPechoEnabled] = useState(false);
  const [pechoTime, setPechoTime] = useState('');

  const [mariposaEnabled, setMariposaEnabled] = useState(false);
  const [mariposaTime, setMariposaTime] = useState('');

  const [perritoEnabled, setPerritoEnabled] = useState(false);
  const [perritoTime, setPerritoTime] = useState('');

  const [patadaEnabled, setPatadaEnabled] = useState(false);
  const [patadaTime, setPatadaTime] = useState('');

  // Matched historical athlete for automatic time pickup
  const [autoLoadedNotice, setAutoLoadedNotice] = useState('');

  const matchedHistorical = React.useMemo(() => {
    if (!firstName.trim()) return null;
    return findMatchingHistoricalAthlete(firstName, lastName, athleteHistory);
  }, [firstName, lastName, athleteHistory]);

  // Load swimmer's previous times automatically
  const handleLoadHistoricalTimes = (athlete: HistoricalSwimmerRecord) => {
    setFirstName(athlete.firstName);
    setLastName(athlete.lastName);
    setAge(athlete.age);
    setGender(athlete.gender);
    setType(athlete.type);

    if (athlete.bestTimes.crol) {
      setCrolEnabled(true);
      setCrolTime(athlete.bestTimes.crol);
    }
    if (athlete.bestTimes.dorso) {
      setDorsoEnabled(true);
      setDorsoTime(athlete.bestTimes.dorso);
    }
    if (athlete.bestTimes.pecho) {
      setPechoEnabled(true);
      setPechoTime(athlete.bestTimes.pecho);
    }
    if (athlete.bestTimes.mariposa) {
      setMariposaEnabled(true);
      setMariposaTime(athlete.bestTimes.mariposa);
    }
    if (athlete.bestTimes.perrito) {
      setPerritoEnabled(true);
      setPerritoTime(athlete.bestTimes.perrito);
    }
    if (athlete.bestTimes.patada_crol) {
      setPatadaEnabled(true);
      setPatadaTime(athlete.bestTimes.patada_crol);
    }

    setAutoLoadedNotice(`✓ Se cargaron en automático los últimos tiempos de ${athlete.fullName} (${athlete.lastMeetName || 'chequeo anterior'}).`);
    setTimeout(() => setAutoLoadedNotice(''), 6000);
  };

  // Open modal for Create - completely blank and ready for fresh input
  const handleOpenCreate = () => {
    setEditingSwimmer(null);
    setFirstName('');
    setLastName('');
    setAge('');
    setGender('mujer');
    setType('competidor');
    setNotes('');
    setCrolEnabled(true);
    setCrolTime('');
    setDorsoEnabled(false);
    setDorsoTime('');
    setPechoEnabled(false);
    setPechoTime('');
    setMariposaEnabled(false);
    setMariposaTime('');
    setPerritoEnabled(false);
    setPerritoTime('');
    setPatadaEnabled(false);
    setPatadaTime('');
    setAutoLoadedNotice('');
    setIsModalOpen(true);
  };

  // Reset form inputs
  const handleClearFormFields = () => {
    setFirstName('');
    setLastName('');
    setAge('');
    setNotes('');
    setCrolTime('');
    setDorsoTime('');
    setPechoTime('');
    setMariposaTime('');
    setPerritoTime('');
    setPatadaTime('');
    setAutoLoadedNotice('');
  };

  // Open modal for Edit
  const handleOpenEdit = (swimmer: Swimmer) => {
    setEditingSwimmer(swimmer);
    setFirstName(swimmer.firstName);
    setLastName(swimmer.lastName);
    setAge(swimmer.age);
    setGender(swimmer.gender);
    setType(swimmer.type);
    setNotes(swimmer.notes || '');

    const c = swimmer.styles.find((s) => s.styleId === 'crol');
    setCrolEnabled(!!c);
    setCrolTime(c ? c.entryTime : '');

    const d = swimmer.styles.find((s) => s.styleId === 'dorso');
    setDorsoEnabled(!!d);
    setDorsoTime(d ? d.entryTime : '');

    const p = swimmer.styles.find((s) => s.styleId === 'pecho');
    setPechoEnabled(!!p);
    setPechoTime(p ? p.entryTime : '');

    const m = swimmer.styles.find((s) => s.styleId === 'mariposa');
    setMariposaEnabled(!!m);
    setMariposaTime(m ? m.entryTime : '');

    const per = swimmer.styles.find((s) => s.styleId === 'perrito');
    setPerritoEnabled(!!per);
    setPerritoTime(per ? per.entryTime : '');

    const pat = swimmer.styles.find((s) => s.styleId === 'patada_crol');
    setPatadaEnabled(!!pat);
    setPatadaTime(pat ? pat.entryTime : '');

    setAutoLoadedNotice('');
    setIsModalOpen(true);
  };

  // Save form
  const handleSaveSwimmer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;

    const styles: SwimmerStyleEntry[] = [];
    if (crolEnabled) styles.push({ styleId: 'crol', styleName: 'Crol', isSpecial: false, entryTime: formatTimeInput(crolTime) });
    if (dorsoEnabled) styles.push({ styleId: 'dorso', styleName: 'Dorso', isSpecial: false, entryTime: formatTimeInput(dorsoTime) });
    if (pechoEnabled) styles.push({ styleId: 'pecho', styleName: 'Pecho', isSpecial: false, entryTime: formatTimeInput(pechoTime) });
    if (mariposaEnabled) styles.push({ styleId: 'mariposa', styleName: 'Mariposa', isSpecial: false, entryTime: formatTimeInput(mariposaTime) });
    if (perritoEnabled) styles.push({ styleId: 'perrito', styleName: 'Perrito', isSpecial: true, entryTime: formatTimeInput(perritoTime) });
    if (patadaEnabled) styles.push({ styleId: 'patada_crol', styleName: 'Patada Crol con Tabla', isSpecial: true, entryTime: formatTimeInput(patadaTime) });

    if (styles.length === 0) {
      alert('Debes seleccionar al menos un estilo de natación para el participante.');
      return;
    }

    if (editingSwimmer) {
      const updated: Swimmer = {
        ...editingSwimmer,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        age: Number(age),
        gender,
        type,
        notes,
        styles,
      };
      onUpdateSwimmer(updated);
    } else {
      const newSwimmer: Swimmer = {
        id: `swimmer-${Date.now()}`,
        number: swimmers.length + 1,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        age: Number(age),
        gender,
        type,
        notes,
        styles,
      };
      onAddSwimmer(newSwimmer);
    }

    setIsModalOpen(false);
  };

  // Filtered swimmers
  const filteredSwimmers = swimmers.filter((s) => {
    const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || s.type === typeFilter;
    const matchesGender = genderFilter === 'all' || s.gender === genderFilter;
    return matchesSearch && matchesType && matchesGender;
  });

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-cyan-400" />
            Padrón de Participantes ({swimmers.length})
          </h2>
          <p className="text-xs text-slate-400">
            Registro con edad numérica y tiempos de inscripción. Los profesores se destacan en <strong className="text-blue-300">azul fuerte</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (
            <button
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 font-bold text-sm text-white shadow-lg shadow-cyan-600/30 transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4" /> Registrar Participante
            </button>
          )}

          {canEdit && onClearSwimmers && swimmers.length > 0 && (
            confirmClearSwimmers ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-950/80 border border-rose-700/80">
                <span className="text-xs font-semibold text-rose-200">¿Limpiar lista?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearSwimmers();
                    setConfirmClearSwimmers(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
                >
                  Sí, limpiar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearSwimmers(false)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearSwimmers(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-xs transition cursor-pointer"
                title="Vaciar tabla de competidores y tiempos"
              >
                <Trash2 className="w-3.5 h-3.5" /> Limpiar Competidores y Tiempos
              </button>
            )
          )}

          {canEdit && onLoadDemoSwimmers && swimmers.length === 0 && (
            <button
              onClick={onLoadDemoSwimmers}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 font-bold text-xs transition cursor-pointer shadow-sm"
              title="Cargar 76 nadadores de demostración"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Cargar Demo (76)
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre o apellidos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="bg-slate-800 border border-slate-700 rounded-lg text-xs py-2 px-3 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">Todos los Tipos</option>
            <option value="competidor">Solo Competidores ({swimmers.filter((s) => s.type === 'competidor').length})</option>
            <option value="profesor">Solo Profesores ({swimmers.filter((s) => s.type === 'profesor').length})</option>
          </select>

          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value as any)}
            className="bg-slate-800 border border-slate-700 rounded-lg text-xs py-2 px-3 text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">Cualquier Sexo</option>
            <option value="mujer">Mujeres</option>
            <option value="hombre">Hombres</option>
          </select>
        </div>
      </div>

      {/* Swimmers Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Participante</th>
                <th className="py-3 px-4">Edad</th>
                <th className="py-3 px-4">Sexo</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Estilos y Tiempos de Inscripción</th>
                {canEdit && <th className="py-3 px-4 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredSwimmers.map((s, idx) => {
                const isProf = s.type === 'profesor';
                return (
                  <tr
                    key={s.id}
                    className={`transition ${
                      isProf
                        ? 'bg-blue-950/40 hover:bg-blue-950/70 border-l-4 border-l-blue-600'
                        : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-3 px-4 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${isProf ? 'text-blue-100 text-sm' : 'text-white'}`}>
                          {s.firstName} {s.lastName}
                        </span>
                        {isProf && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black bg-blue-900 text-blue-100 border border-blue-500/80 shadow-sm">
                            <Award className="w-3 h-3 text-cyan-300" /> PROFESOR
                          </span>
                        )}
                      </div>
                      {s.notes && <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-xs">{s.notes}</p>}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      {s.age} años
                    </td>
                    <td className="py-3 px-4 capitalize">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        s.gender === 'mujer' ? 'bg-pink-950/70 text-pink-300 border border-pink-800' : 'bg-cyan-950/70 text-cyan-300 border border-cyan-800'
                      }`}>
                        {s.gender}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {isProf ? (
                        <span className="px-2 py-1 rounded bg-blue-900 text-blue-100 font-extrabold text-xs border border-blue-400 shadow-sm">
                          PROFESOR
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-slate-800 text-slate-300 font-medium text-xs border border-slate-700">
                          Competidor
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {s.styles.map((st) => (
                          <span
                            key={st.styleId}
                            className={`px-2 py-0.5 rounded text-[11px] font-mono flex items-center gap-1 ${
                              st.isSpecial
                                ? 'bg-amber-950/70 text-amber-300 border border-amber-800'
                                : 'bg-slate-800 text-slate-200 border border-slate-700'
                            }`}
                          >
                            <span className="font-sans font-semibold">{st.styleName}:</span>
                            <span className="text-cyan-400 font-bold">{st.entryTime}</span>
                          </span>
                        ))}
                      </div>
                    </td>
                    {canEdit && (
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(s)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 transition cursor-pointer"
                            title="Editar Participante"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`¿Eliminar al participante ${s.firstName} ${s.lastName}?`)) {
                                onDeleteSwimmer(s.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-rose-400 transition cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}

              {filteredSwimmers.length === 0 && (
                <tr>
                  <td colSpan={canEdit ? 7 : 6} className="py-14 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-cyan-400">
                        <Users className="w-6 h-6" />
                      </div>
                      <h4 className="font-black text-white text-base">
                        Base de Datos Limpia: 0 Competidores Registrados
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Todos los atletas anteriores y sus tiempos fueron eliminados exitosamente. Los incisos y pruebas oficiales están listos y configurados:
                      </p>
                      <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                        <span className="px-2.5 py-1 rounded bg-slate-800 text-cyan-300 font-semibold text-[11px] border border-slate-700">✓ 50m Crol Libre</span>
                        <span className="px-2.5 py-1 rounded bg-slate-800 text-cyan-300 font-semibold text-[11px] border border-slate-700">✓ 50m Dorso</span>
                        <span className="px-2.5 py-1 rounded bg-slate-800 text-cyan-300 font-semibold text-[11px] border border-slate-700">✓ 50m Pecho</span>
                        <span className="px-2.5 py-1 rounded bg-slate-800 text-cyan-300 font-semibold text-[11px] border border-slate-700">✓ 50m Mariposa</span>
                        <span className="px-2.5 py-1 rounded bg-amber-950/70 text-amber-300 font-semibold text-[11px] border border-amber-800">✓ KIT Especial (Perrito)</span>
                        <span className="px-2.5 py-1 rounded bg-amber-950/70 text-amber-300 font-semibold text-[11px] border border-amber-800">✓ KIT Especial (Patada con Tabla)</span>
                      </div>
                      {canEdit && (
                        <div className="pt-3 flex flex-wrap items-center justify-center gap-2">
                          <button
                            onClick={handleOpenCreate}
                            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 font-bold text-xs text-white shadow-md transition cursor-pointer flex items-center gap-1.5"
                          >
                            <UserPlus className="w-3.5 h-3.5" /> Registrar Primer Atleta
                          </button>
                          {onLoadDemoSwimmers && (
                            <button
                              onClick={onLoadDemoSwimmers}
                              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                            >
                              <Sparkles className="w-3.5 h-3.5" /> Cargar Competidores Demo (76)
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit Swimmer */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-cyan-400" />
                {editingSwimmer ? 'Editar Participante' : 'Registrar Nuevo Participante'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSwimmer} className="space-y-4 text-xs sm:text-sm">
              {/* Previous Meets Athlete Quick Selector */}
              {athleteHistory && athleteHistory.length > 0 && (
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                    <History className="w-4 h-4 text-indigo-400" />
                    <span>Autocompletar de chequeo anterior:</span>
                  </div>
                  <select
                    onChange={(e) => {
                      const found = athleteHistory.find((a) => a.id === e.target.value);
                      if (found) handleLoadHistoricalTimes(found);
                    }}
                    defaultValue=""
                    className="bg-slate-800 border border-slate-700 rounded-lg text-xs py-1.5 px-3 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="" disabled>Seleccionar atleta recurrente...</option>
                    {athleteHistory.map((ath) => (
                      <option key={ath.id} value={ath.id}>
                        {ath.fullName} ({ath.age} años • {ath.lastMeetName || 'Chequeo previo'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Matched Historical Athlete Dynamic Auto-Detection Banner */}
              {matchedHistorical && (
                <div className="p-3 rounded-xl bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 border border-cyan-500/70 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-700 shrink-0 mt-0.5 sm:mt-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-xs flex items-center gap-1.5 flex-wrap">
                        <span>¡Atleta recurrente detectado!</span>
                        <span className="text-cyan-300 font-black">{matchedHistorical.fullName}</span>
                        <span className="text-slate-400">({matchedHistorical.age} años)</span>
                      </p>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        Últimos tiempos en <strong>{matchedHistorical.lastMeetName || 'chequeo anterior'}</strong>:{' '}
                        <span className="text-cyan-300 font-mono font-semibold">
                          {Object.entries(matchedHistorical.bestTimes).map(([s, t]) => `${s}: ${t}`).join(' • ')}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLoadHistoricalTimes(matchedHistorical)}
                    className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shrink-0 cursor-pointer shadow-md flex items-center gap-1.5 transition active:scale-95"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Cargar Tiempos Automáticos</span>
                  </button>
                </div>
              )}

              {/* Feedback toast when loaded automatically */}
              {autoLoadedNotice && (
                <div className="p-2.5 rounded-lg bg-emerald-950/90 border border-emerald-600 text-emerald-200 text-xs font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{autoLoadedNotice}</span>
                </div>
              )}

              <div className="flex items-center justify-between pb-1">
                <span className="text-slate-400 font-semibold text-xs">Datos Personales del Atleta:</span>
                <button
                  type="button"
                  onClick={handleClearFormFields}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                  title="Borrar todos los campos para ingresar desde cero"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Borrar datos para ingresar de cero</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Nombre</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                    placeholder="Ej. Juan"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Apellidos</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                    placeholder="Ej. Pérez Gómez"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Edad Numérica
                  </label>
                  <input
                    type="number"
                    min="6"
                    max="99"
                    required
                    value={age}
                    onChange={(e) => setAge(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Solo edad (sin fecha de nacimiento)</p>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Sexo</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="mujer">Mujer</option>
                    <option value="hombre">Hombres</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tipo Participante</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className={`w-full border rounded-lg px-3 py-2 font-bold focus:outline-none ${
                      type === 'profesor'
                        ? 'bg-blue-900 border-blue-500 text-blue-100'
                        : 'bg-slate-800 border-slate-700 text-white'
                    }`}
                  >
                    <option value="competidor">Competidor</option>
                    <option value="profesor">Profesor (Azul Fuerte)</option>
                  </select>
                </div>
              </div>

              {/* Styles and Entry Times with 00:00.00 mask */}
              <div className="border border-slate-800 rounded-xl p-3 bg-slate-950/60 space-y-3">
                <p className="font-bold text-slate-200 flex items-center justify-between">
                  <span>Selección de Estilos y Tiempos de Inscripción</span>
                  <span className="text-[10px] font-mono text-cyan-400 font-normal">Máscara: 00:00.00</span>
                </p>

                {/* Crol */}
                <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-slate-800/60 border border-slate-700/60">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={crolEnabled}
                      onChange={(e) => setCrolEnabled(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 rounded"
                    />
                    <span className="font-semibold text-white">50m Crol</span>
                  </label>
                  <input
                    type="text"
                    disabled={!crolEnabled}
                    value={crolTime}
                    onChange={(e) => setCrolTime(formatTimeInput(e.target.value))}
                    className="w-28 text-center font-mono font-bold py-1 px-2 rounded bg-slate-900 border border-slate-700 text-cyan-400 disabled:opacity-40"
                    placeholder="00:00.00"
                  />
                </div>

                {/* Dorso */}
                <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-slate-800/60 border border-slate-700/60">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dorsoEnabled}
                      onChange={(e) => setDorsoEnabled(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 rounded"
                    />
                    <span className="font-semibold text-white">50m Dorso</span>
                  </label>
                  <input
                    type="text"
                    disabled={!dorsoEnabled}
                    value={dorsoTime}
                    onChange={(e) => setDorsoTime(formatTimeInput(e.target.value))}
                    className="w-28 text-center font-mono font-bold py-1 px-2 rounded bg-slate-900 border border-slate-700 text-cyan-400 disabled:opacity-40"
                    placeholder="00:00.00"
                  />
                </div>

                {/* Pecho */}
                <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-slate-800/60 border border-slate-700/60">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pechoEnabled}
                      onChange={(e) => setPechoEnabled(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 rounded"
                    />
                    <span className="font-semibold text-white">50m Pecho</span>
                  </label>
                  <input
                    type="text"
                    disabled={!pechoEnabled}
                    value={pechoTime}
                    onChange={(e) => setPechoTime(formatTimeInput(e.target.value))}
                    className="w-28 text-center font-mono font-bold py-1 px-2 rounded bg-slate-900 border border-slate-700 text-cyan-400 disabled:opacity-40"
                    placeholder="00:00.00"
                  />
                </div>

                {/* Mariposa */}
                <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-slate-800/60 border border-slate-700/60">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mariposaEnabled}
                      onChange={(e) => setMariposaEnabled(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 rounded"
                    />
                    <span className="font-semibold text-white">50m Mariposa</span>
                  </label>
                  <input
                    type="text"
                    disabled={!mariposaEnabled}
                    value={mariposaTime}
                    onChange={(e) => setMariposaTime(formatTimeInput(e.target.value))}
                    className="w-28 text-center font-mono font-bold py-1 px-2 rounded bg-slate-900 border border-slate-700 text-cyan-400 disabled:opacity-40"
                    placeholder="00:00.00"
                  />
                </div>

                {/* Special Styles Día 1 */}
                <div className="pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1 mb-2">
                    <Sparkles className="w-3 h-3" /> Estilos Especiales Día 1 (Intercalados)
                  </span>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-amber-950/30 border border-amber-900/60">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={perritoEnabled}
                          onChange={(e) => setPerritoEnabled(e.target.checked)}
                          className="w-4 h-4 text-amber-500 rounded"
                        />
                        <span className="font-semibold text-amber-200">Especial Perrito</span>
                      </label>
                      <input
                        type="text"
                        disabled={!perritoEnabled}
                        value={perritoTime}
                        onChange={(e) => setPerritoTime(formatTimeInput(e.target.value))}
                        className="w-28 text-center font-mono font-bold py-1 px-2 rounded bg-slate-900 border border-amber-800 text-amber-300 disabled:opacity-40"
                        placeholder="00:00.00"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-amber-950/30 border border-amber-900/60">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={patadaEnabled}
                          onChange={(e) => setPatadaEnabled(e.target.checked)}
                          className="w-4 h-4 text-amber-500 rounded"
                        />
                        <span className="font-semibold text-amber-200">Patada Crol con Tabla</span>
                      </label>
                      <input
                        type="text"
                        disabled={!patadaEnabled}
                        value={patadaTime}
                        onChange={(e) => setPatadaTime(formatTimeInput(e.target.value))}
                        className="w-28 text-center font-mono font-bold py-1 px-2 rounded bg-slate-900 border border-amber-800 text-amber-300 disabled:opacity-40"
                        placeholder="00:00.00"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notas / Club</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  placeholder="Club, afiliación o notas"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition shadow-lg shadow-cyan-600/30"
                >
                  Guardar en Base de Datos
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
