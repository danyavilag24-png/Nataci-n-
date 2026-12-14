import React, { useState } from 'react';
import { 
  ReceptionRecord, 
  AudienceTicket, 
  Swimmer 
} from '../types/swimControl';
import { 
  Ticket, 
  Search, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  DollarSign, 
  FileCheck, 
  QrCode, 
  Printer, 
  X, 
  UserPlus, 
  Users, 
  ShieldCheck, 
  Check, 
  BadgeCheck, 
  Award,
  Sparkles,
  Calendar,
  Layers,
  Filter,
  Image as ImageIcon
} from 'lucide-react';
import { formatTimeInput } from '../utils/swimMeetEngine';
import { HistoricalSwimmerRecord } from '../types/swimControl';
import { findMatchingHistoricalAthlete } from '../utils/historicalTimesStore';
import { FizzyDownloadButton } from './AnimatedButtons';
import { downloadCredentialPdf } from '../utils/pdfGenerator';

interface ReceptionViewProps {
  records: ReceptionRecord[];
  onUpdateRecord: (record: ReceptionRecord) => void;
  audienceTickets: AudienceTicket[];
  onAddAudienceTicket: (ticket: AudienceTicket) => void;
  swimmers: Swimmer[];
  canEdit: boolean;
  onAddSwimmer?: (newSwimmer: Swimmer, receptionData?: Partial<ReceptionRecord>) => void;
  athleteHistory?: HistoricalSwimmerRecord[];
}

export const ReceptionView: React.FC<ReceptionViewProps> = ({
  records,
  onUpdateRecord,
  audienceTickets,
  onAddAudienceTicket,
  swimmers,
  canEdit,
  onAddSwimmer,
  athleteHistory = [],
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'acreditacion' | 'taquilla'>('acreditacion');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'todos' | 'competidores' | 'profesores' | 'pendientes_kit' | 'pendientes_pago' | 'pendientes_firma'>('todos');
  
  // Selected record for badge/credential modal
  const [credentialRecord, setCredentialRecord] = useState<ReceptionRecord | null>(null);

  // New ticket modal state
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [ticketBuyer, setTicketBuyer] = useState('');
  const [ticketType, setTicketType] = useState<'dia1' | 'dia2' | 'pase_completo'>('dia1');
  const [ticketQty, setTicketQty] = useState(1);
  const [ticketPayMethod, setTicketPayMethod] = useState<'efectivo' | 'tarjeta' | 'transferencia'>('efectivo');
  const [ticketNotes, setTicketNotes] = useState('');

  // New Swimmer Registration Modal State (Recepción) - Clean empty fields without prefilled text
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regAge, setRegAge] = useState<number | string>('');
  const [regGender, setRegGender] = useState<'mujer' | 'hombre'>('mujer');
  const [regType, setRegType] = useState<'competidor' | 'profesor'>('competidor');
  const [regNotes, setRegNotes] = useState('');

  // Styles selection in Reception form - Clean empty times (no prefilled 00:30.00)
  const [regCrol, setRegCrol] = useState(true);
  const [regCrolTime, setRegCrolTime] = useState('');
  const [regDorso, setRegDorso] = useState(false);
  const [regDorsoTime, setRegDorsoTime] = useState('');
  const [regPecho, setRegPecho] = useState(false);
  const [regPechoTime, setRegPechoTime] = useState('');
  const [regMariposa, setRegMariposa] = useState(false);
  const [regMariposaTime, setRegMariposaTime] = useState('');
  const [regPerrito, setRegPerrito] = useState(false);
  const [regPerritoTime, setRegPerritoTime] = useState('');
  const [regPatada, setRegPatada] = useState(false);
  const [regPatadaTime, setRegPatadaTime] = useState('');

  // Auto-loaded historical athlete notification
  const [regAutoNotice, setRegAutoNotice] = useState('');

  // Matched historical athlete for automatic time pickup
  const matchedRecHistorical = React.useMemo(() => {
    if (!regFirstName.trim()) return null;
    return findMatchingHistoricalAthlete(regFirstName, regLastName, athleteHistory);
  }, [regFirstName, regLastName, athleteHistory]);

  const handleLoadRecHistoricalTimes = (athlete: HistoricalSwimmerRecord) => {
    setRegFirstName(athlete.firstName);
    setRegLastName(athlete.lastName);
    setRegAge(athlete.age);
    setRegGender(athlete.gender);
    setRegType(athlete.type);

    if (athlete.bestTimes.crol) {
      setRegCrol(true);
      setRegCrolTime(athlete.bestTimes.crol);
    }
    if (athlete.bestTimes.dorso) {
      setRegDorso(true);
      setRegDorsoTime(athlete.bestTimes.dorso);
    }
    if (athlete.bestTimes.pecho) {
      setRegPecho(true);
      setRegPechoTime(athlete.bestTimes.pecho);
    }
    if (athlete.bestTimes.mariposa) {
      setRegMariposa(true);
      setRegMariposaTime(athlete.bestTimes.mariposa);
    }
    if (athlete.bestTimes.perrito) {
      setRegPerrito(true);
      setRegPerritoTime(athlete.bestTimes.perrito);
    }
    if (athlete.bestTimes.patada_crol) {
      setRegPatada(true);
      setRegPatadaTime(athlete.bestTimes.patada_crol);
    }

    setRegAutoNotice(`✓ Se cargaron automáticamente los últimos tiempos de ${athlete.fullName} (${athlete.lastMeetName || 'chequeo previo'}).`);
    setTimeout(() => setRegAutoNotice(''), 6000);
  };

  const handleClearRecForm = () => {
    setRegFirstName('');
    setRegLastName('');
    setRegAge('');
    setRegNotes('');
    setRegCrolTime('');
    setRegDorsoTime('');
    setRegPechoTime('');
    setRegMariposaTime('');
    setRegPerritoTime('');
    setRegPatadaTime('');
    setRegAutoNotice('');
  };

  // Reception check-in immediate options
  const [regKitDelivered, setRegKitDelivered] = useState(true);
  const [regWaiverSigned, setRegWaiverSigned] = useState(true);
  const [regPaymentStatus, setRegPaymentStatus] = useState<'pagado' | 'pendiente'>('pagado');
  const [regPaymentMethod, setRegPaymentMethod] = useState<'efectivo' | 'tarjeta' | 'transferencia'>('efectivo');
  const [regEmergencyName, setRegEmergencyName] = useState('');
  const [regEmergencyPhone, setRegEmergencyPhone] = useState('');
  const [regSuccessToast, setRegSuccessToast] = useState('');

  const handleRegisterSwimmer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFirstName.trim() || !regLastName.trim()) {
      alert('Por favor ingresa nombre y apellidos del nadador.');
      return;
    }

    if (!regAge || Number(regAge) < 4 || Number(regAge) > 99) {
      alert('Por favor ingresa una edad válida (entre 4 y 99 años).');
      return;
    }

    const styles: any[] = [];
    if (regCrol) styles.push({ styleId: 'crol', styleName: 'Crol', isSpecial: false, entryTime: formatTimeInput(regCrolTime) });
    if (regDorso) styles.push({ styleId: 'dorso', styleName: 'Dorso', isSpecial: false, entryTime: formatTimeInput(regDorsoTime) });
    if (regPecho) styles.push({ styleId: 'pecho', styleName: 'Pecho', isSpecial: false, entryTime: formatTimeInput(regPechoTime) });
    if (regMariposa) styles.push({ styleId: 'mariposa', styleName: 'Mariposa', isSpecial: false, entryTime: formatTimeInput(regMariposaTime) });
    if (regPerrito) styles.push({ styleId: 'perrito', styleName: 'Perrito', isSpecial: true, entryTime: formatTimeInput(regPerritoTime) });
    if (regPatada) styles.push({ styleId: 'patada_crol', styleName: 'Patada Crol con Tabla', isSpecial: true, entryTime: formatTimeInput(regPatadaTime) });

    if (styles.length === 0) {
      alert('Debes seleccionar al menos un estilo de natación para el participante.');
      return;
    }

    const nextNumber = swimmers.length > 0 ? Math.max(...swimmers.map((s) => s.number)) + 1 : 1;
    const newId = `swm-${Date.now()}`;

    const newSwimmer: Swimmer = {
      id: newId,
      number: nextNumber,
      firstName: regFirstName.trim(),
      lastName: regLastName.trim(),
      age: Number(regAge),
      gender: regGender,
      type: regType,
      styles,
      notes: regNotes.trim() || undefined,
    };

    if (onAddSwimmer) {
      onAddSwimmer(newSwimmer, {
        checkedIn: true,
        kitDelivered: regKitDelivered,
        medicalWaiverSigned: regWaiverSigned,
        paymentStatus: regType === 'profesor' ? 'exento_profesor' : regPaymentStatus,
        paymentMethod: regType === 'profesor' ? undefined : regPaymentMethod,
        emergencyContactName: regEmergencyName.trim() || 'Contacto Familiar',
        emergencyContactPhone: regEmergencyPhone.trim() || '555-0100',
      });
    }

    setRegSuccessToast(`¡Participante #${nextNumber} (${regFirstName} ${regLastName}) registrado exitosamente!`);
    setShowRegisterModal(false);

    // Reset fields
    setRegFirstName('');
    setRegLastName('');
    setRegAge(18);
    setRegGender('mujer');
    setRegType('competidor');
    setRegNotes('');
    setRegCrol(true);
    setRegCrolTime('00:30.00');
    setRegDorso(false);
    setRegPecho(false);
    setRegMariposa(false);
    setRegPerrito(false);
    setRegPatada(false);
    setRegKitDelivered(true);
    setRegWaiverSigned(true);
    setRegEmergencyName('');
    setRegEmergencyPhone('');

    setTimeout(() => {
      setRegSuccessToast('');
    }, 4000);
  };

  // Statistics
  const totalSwimmers = records.length;
  const checkedInCount = records.filter((r) => r.checkedIn).length;
  const kitDeliveredCount = records.filter((r) => r.kitDelivered).length;
  const waiverSignedCount = records.filter((r) => r.medicalWaiverSigned).length;
  const totalCompetitorIncome = records.reduce((acc, r) => (r.paymentStatus === 'pagado' ? acc + r.paymentAmount : acc), 0);
  const totalAudienceIncome = audienceTickets.reduce((acc, t) => acc + t.total, 0);
  const grandTotalIncome = totalCompetitorIncome + totalAudienceIncome;

  // Audience Capacity
  const MAX_STANDS_CAPACITY = 450;
  const totalTicketsSold = audienceTickets.reduce((acc, t) => acc + t.quantity, 0);
  const currentSpectatorsInVenue = Math.round(totalTicketsSold * 0.85); // Estimated in-venue
  const capacityPercent = Math.min(100, Math.round((currentSpectatorsInVenue / MAX_STANDS_CAPACITY) * 100));

  // Filter records
  const filteredRecords = records.filter((rec) => {
    const matchesSearch = 
      rec.swimmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.swimmerNumber.toString().includes(searchTerm) ||
      rec.braceletCode.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (filterType === 'competidores') return rec.type === 'competidor';
    if (filterType === 'profesores') return rec.type === 'profesor';
    if (filterType === 'pendientes_kit') return !rec.kitDelivered;
    if (filterType === 'pendientes_pago') return rec.paymentStatus === 'pendiente';
    if (filterType === 'pendientes_firma') return !rec.medicalWaiverSigned;
    return true;
  });

  // Action handlers
  const handleToggleCheckIn = (rec: ReceptionRecord) => {
    if (!canEdit) return;
    const newChecked = !rec.checkedIn;
    const updated: ReceptionRecord = {
      ...rec,
      checkedIn: newChecked,
      checkedInAt: newChecked ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined,
    };
    onUpdateRecord(updated);
  };

  const handleToggleKit = (rec: ReceptionRecord) => {
    if (!canEdit) return;
    const newKit = !rec.kitDelivered;
    const updated: ReceptionRecord = {
      ...rec,
      kitDelivered: newKit,
      kitDeliveredAt: newKit ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined,
      kitItems: {
        siliconeCap: newKit,
        credentialsBadge: newKit,
        poolAccessWristband: newKit,
        timingChipOrTattoo: newKit,
      },
    };
    onUpdateRecord(updated);
  };

  const handleToggleWaiver = (rec: ReceptionRecord) => {
    if (!canEdit) return;
    const newWaiver = !rec.medicalWaiverSigned;
    const updated: ReceptionRecord = {
      ...rec,
      medicalWaiverSigned: newWaiver,
      medicalWaiverDate: newWaiver ? new Date().toISOString().split('T')[0] : undefined,
    };
    onUpdateRecord(updated);
  };

  const handleTogglePayment = (rec: ReceptionRecord) => {
    if (!canEdit) return;
    if (rec.type === 'profesor') return; // Professors are always exempt
    const nextStatus = rec.paymentStatus === 'pagado' ? 'pendiente' : 'pagado';
    const updated: ReceptionRecord = {
      ...rec,
      paymentStatus: nextStatus,
      paymentMethod: nextStatus === 'pagado' ? 'efectivo' : undefined,
      paymentFolio: nextStatus === 'pagado' ? `REC-${Date.now().toString().slice(-6)}` : undefined,
    };
    onUpdateRecord(updated);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketBuyer.trim()) return;

    const price = ticketType === 'pase_completo' ? 180 : 100;
    const total = price * ticketQty;
    const wristbandColor = ticketType === 'pase_completo' 
      ? 'Dorado (Pase 2 Días)' 
      : ticketType === 'dia1' 
        ? 'Azul Neón (Día 1)' 
        : 'Rojo Neón (Día 2)';

    const newTicket: AudienceTicket = {
      id: `tkt-${Date.now()}`,
      folio: `PUB-2026-${(audienceTickets.length + 1).toString().padStart(3, '0')}`,
      buyerName: ticketBuyer.trim(),
      ticketType,
      price,
      quantity: ticketQty,
      total,
      paymentMethod: ticketPayMethod,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      wristbandColor,
      notes: ticketNotes.trim() || undefined,
    };

    onAddAudienceTicket(newTicket);
    setTicketBuyer('');
    setTicketQty(1);
    setTicketNotes('');
    setShowNewTicketModal(false);
  };

  // Find swimmer details for modal credential
  const activeSwimmer = credentialRecord 
    ? swimmers.find((s) => s.id === credentialRecord.swimmerId) 
    : null;

  return (
    <div className="space-y-6">
      {/* Top Banner and Navigation */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Ticket className="w-6 h-6" />
              </span>
              <div>
                <h1 className="text-2xl font-black text-white tracking-wide">
                  Recepción, Acreditaciones y Taquilla
                </h1>
                <p className="text-sm text-slate-400">
                  Control de accesos de nadadores, entrega oficial de kits, cartas responsivas médicas y boletaje de gradas.
                </p>
              </div>
            </div>
          </div>

          {/* Sub-tab pills */}
          <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 self-start md:self-auto">
            <button
              onClick={() => setActiveSubTab('acreditacion')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeSubTab === 'acreditacion'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <Users className="w-4 h-4" />
              Acreditación de Atletas ({checkedInCount}/{totalSwimmers})
            </button>
            <button
              onClick={() => setActiveSubTab('taquilla')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeSubTab === 'taquilla'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <Ticket className="w-4 h-4" />
              Taquilla de Gradas (${grandTotalIncome.toLocaleString()} MXN)
            </button>
          </div>
        </div>

        {/* Global KPIs Header */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Check-in Realizado</p>
            <p className="text-xl font-black text-emerald-400 mt-1">
              {checkedInCount} <span className="text-xs text-slate-500 font-normal">/ {totalSwimmers}</span>
            </p>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-emerald-400 h-full rounded-full transition-all"
                style={{ width: `${(checkedInCount / totalSwimmers) * 100}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Kits Oficiales Entregados</p>
            <p className="text-xl font-black text-cyan-400 mt-1">
              {kitDeliveredCount} <span className="text-xs text-slate-500 font-normal">/ {totalSwimmers}</span>
            </p>
            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
              <BadgeCheck className="w-3 h-3 text-cyan-400 inline" /> Gorra, gafete y pulsera
            </p>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Cartas Médicas</p>
            <p className="text-xl font-black text-indigo-400 mt-1">
              {waiverSignedCount} <span className="text-xs text-slate-500 font-normal">firmadas</span>
            </p>
            <p className="text-[10px] text-slate-400 mt-1">
              {totalSwimmers - waiverSignedCount} pendientes
            </p>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Aforo de Gradas</p>
            <p className="text-xl font-black text-amber-400 mt-1">
              {currentSpectatorsInVenue} <span className="text-xs text-slate-500 font-normal">/ {MAX_STANDS_CAPACITY}</span>
            </p>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all ${
                  capacityPercent > 85 ? 'bg-rose-500' : capacityPercent > 60 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${capacityPercent}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Recaudación Total</p>
            <p className="text-xl font-black text-green-400 mt-1">
              ${grandTotalIncome.toLocaleString()} <span className="text-xs text-slate-500 font-normal">MXN</span>
            </p>
            <p className="text-[10px] text-slate-400 mt-1">
              Inscripciones + Taquilla
            </p>
          </div>
        </div>
      </div>

      {/* Notification Toast */}
      {regSuccessToast && (
        <div className="p-3 bg-emerald-950/90 border border-emerald-600 rounded-xl text-emerald-200 text-xs font-bold flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{regSuccessToast}</span>
          </div>
          <button onClick={() => setRegSuccessToast('')} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 1: ACREDITACIÓN DE ATLETAS Y ENTREGA DE KITS */}
      {/* ========================================================= */}
      {activeSubTab === 'acreditacion' && (
        <div className="space-y-4">
          {/* Main Action Bar for Reception */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/90 p-4 rounded-xl border border-slate-800 shadow-md">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                Mesa de Acreditación, Entrega de Kits y Registro en Vivo
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Inscribe nuevos nadadores al momento, entrega kits oficiales y valida responsivas médicas.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">

              {canEdit && (
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(true)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/30 flex items-center gap-2 transition cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>+ Registrar Participante</span>
                </button>
              )}
            </div>
          </div>

          {/* Search and Filters Toolbar */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por nombre, número o brazalete..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                <Filter className="w-3.5 h-3.5 text-cyan-400" /> Filtrar:
              </span>
              <button
                onClick={() => setFilterType('todos')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filterType === 'todos' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Todos ({records.length})
              </button>
              <button
                onClick={() => setFilterType('competidores')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filterType === 'competidores' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Competidores ({records.filter((r) => r.type === 'competidor').length})
              </button>
              <button
                onClick={() => setFilterType('profesores')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filterType === 'profesores' ? 'bg-blue-900 text-blue-200 border border-blue-600' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                ⭐ Profesores ({records.filter((r) => r.type === 'profesor').length})
              </button>
              <button
                onClick={() => setFilterType('pendientes_kit')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filterType === 'pendientes_kit' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Sin Kit ({totalSwimmers - kitDeliveredCount})
              </button>
              <button
                onClick={() => setFilterType('pendientes_firma')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filterType === 'pendientes_firma' ? 'bg-rose-700 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Sin Responsiva
              </button>
            </div>
          </div>

          {/* Records Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4"># / Atleta</th>
                    <th className="py-3 px-3">Categoría / Edad</th>
                    <th className="py-3 px-3">Brazalete</th>
                    <th className="py-3 px-3 text-center">Check-in</th>
                    <th className="py-3 px-3 text-center">Kit Oficial</th>
                    <th className="py-3 px-3 text-center">Pago Inscripción</th>
                    <th className="py-3 px-3 text-center">Carta Médica</th>
                    <th className="py-3 px-4 text-right">Acreditación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredRecords.map((rec) => {
                    const isProfessor = rec.type === 'profesor';

                    return (
                      <tr 
                        key={rec.id}
                        className={`hover:bg-slate-850/60 transition-colors ${
                          isProfessor ? 'bg-blue-950/30' : ''
                        }`}
                      >
                        {/* Swimmer Name and number */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-slate-300 text-xs">
                              {rec.swimmerNumber}
                            </span>
                            <div>
                              <p className="font-bold text-slate-100 flex items-center gap-1.5">
                                {rec.swimmerName}
                                {isProfessor && (
                                  <span className="px-2 py-0.5 text-[9px] font-black uppercase rounded bg-blue-900 text-blue-200 border border-blue-600 shadow-sm">
                                    PROFESOR
                                  </span>
                                )}
                              </p>
                              <p className="text-[10px] text-slate-400 font-mono">
                                ID: {rec.swimmerId}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Age and Gender */}
                        <td className="py-3 px-3">
                          <span className="text-slate-300 font-medium">{rec.age} años</span>
                          <span className="text-slate-500 mx-1">•</span>
                          <span className="text-slate-400 capitalize">{rec.gender}</span>
                        </td>

                        {/* Bracelet code */}
                        <td className="py-3 px-3 font-mono">
                          <span className={`px-2 py-1 rounded text-[10px] font-bold border ${
                            isProfessor 
                              ? 'bg-blue-900/60 border-blue-700 text-blue-300' 
                              : 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                          }`}>
                            {rec.braceletCode}
                          </span>
                        </td>

                        {/* Check-in toggle */}
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => handleToggleCheckIn(rec)}
                            disabled={!canEdit}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                              rec.checkedIn
                                ? 'bg-emerald-950 border border-emerald-700 text-emerald-300 hover:bg-emerald-900'
                                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
                            }`}
                            title={canEdit ? 'Clic para alternar check-in' : undefined}
                          >
                            {rec.checkedIn ? (
                              <>
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{rec.checkedInAt || 'Ingresó'}</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5" />
                                <span>Pendiente</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Kit toggle */}
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => handleToggleKit(rec)}
                            disabled={!canEdit}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                              rec.kitDelivered
                                ? 'bg-cyan-950 border border-cyan-700 text-cyan-300 hover:bg-cyan-900'
                                : 'bg-amber-950/60 border border-amber-800 text-amber-300 hover:bg-amber-900'
                            }`}
                            title={canEdit ? 'Gorra, gafete, pulsera y chip' : undefined}
                          >
                            {rec.kitDelivered ? (
                              <>
                                <BadgeCheck className="w-3.5 h-3.5 text-cyan-400" />
                                <span>Entregado</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>Por Entregar</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Payment toggle */}
                        <td className="py-3 px-3 text-center">
                          {isProfessor ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-900/60 border border-blue-700 text-blue-200">
                              <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
                              Exento Profesor
                            </span>
                          ) : (
                            <button
                              onClick={() => handleTogglePayment(rec)}
                              disabled={!canEdit}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                                rec.paymentStatus === 'pagado'
                                  ? 'bg-emerald-950 border border-emerald-700 text-emerald-300 hover:bg-emerald-900'
                                  : 'bg-rose-950 border border-rose-800 text-rose-300 hover:bg-rose-900'
                              }`}
                            >
                              <DollarSign className="w-3 h-3" />
                              <span>{rec.paymentStatus === 'pagado' ? '$450 Pagado' : 'Pendiente $450'}</span>
                            </button>
                          )}
                        </td>

                        {/* Medical Waiver toggle */}
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => handleToggleWaiver(rec)}
                            disabled={!canEdit}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                              rec.medicalWaiverSigned
                                ? 'bg-indigo-950 border border-indigo-700 text-indigo-300 hover:bg-indigo-900'
                                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <FileCheck className="w-3.5 h-3.5" />
                            <span>{rec.medicalWaiverSigned ? 'Firmada ✓' : 'Falta Firma'}</span>
                          </button>
                        </td>

                        {/* Credential Modal button */}
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setCredentialRecord(rec)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-cyan-600 hover:text-white text-slate-300 border border-slate-700 transition text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <QrCode className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Gafete</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-14 text-center">
                        <div className="max-w-md mx-auto space-y-3">
                          <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-cyan-400">
                            <Ticket className="w-6 h-6" />
                          </div>
                          <h4 className="font-black text-white text-base">
                            Sin Registros en Recepción
                          </h4>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            La base de datos está limpia. Puedes registrar atletas para entregar kits de bienvenida (gorra, gafete, pulsera) y seleccionar sus estilos (Crol, Dorso, Pecho, Mariposa, Perrito, Patada con Tabla).
                          </p>
                          {canEdit && onAddSwimmer && (
                            <div className="pt-2">
                              <button
                                onClick={() => setShowRegisterModal(true)}
                                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 font-bold text-xs text-white shadow-md transition cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <UserPlus className="w-3.5 h-3.5" /> Registrar Atleta en Recepción
                              </button>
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
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 2: TAQUILLA DE PÚBLICO Y AFORO DE GRADAS */}
      {/* ========================================================= */}
      {activeSubTab === 'taquilla' && (
        <div className="space-y-6">
          {/* Capacity and Sales Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Live Capacity Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-white text-base">Aforo de Gradas en Vivo</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800">
                  {capacityPercent}% Ocupado
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-black text-white">{currentSpectatorsInVenue}</span>
                  <span className="text-xs text-slate-400 font-mono">Capacidad Máx: {MAX_STANDS_CAPACITY} personas</span>
                </div>
                
                <div className="w-full bg-slate-950 h-3 rounded-full border border-slate-800 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      capacityPercent > 90 ? 'bg-rose-500' : capacityPercent > 70 ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${capacityPercent}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 text-slate-400">
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                    <p className="text-[10px] uppercase">Asientos Disponibles</p>
                    <p className="font-bold text-emerald-400 text-sm mt-0.5">{MAX_STANDS_CAPACITY - currentSpectatorsInVenue}</p>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                    <p className="text-[10px] uppercase">Boletos Emitidos</p>
                    <p className="font-bold text-cyan-400 text-sm mt-0.5">{totalTicketsSold} personas</p>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                  Protección civil y reglamento interno de la alberca autoriza acceso únicamente a portadores de brazalete oficial con color correspondiente a la jornada.
                </p>
              </div>
            </div>

            {/* Ticket Tariffs Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-white text-base">Tarifas de Boletos de Grada</h3>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                    <div>
                      <p className="font-bold text-slate-200 text-xs">Jornada 1 (Día 1)</p>
                      <p className="text-[10px] text-cyan-400">Brazalete Azul Neón</p>
                    </div>
                    <span className="font-mono font-bold text-white text-sm">$100 MXN</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                    <div>
                      <p className="font-bold text-slate-200 text-xs">Jornada 2 (Día 2)</p>
                      <p className="text-[10px] text-rose-400">Brazalete Rojo Neón</p>
                    </div>
                    <span className="font-mono font-bold text-white text-sm">$100 MXN</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-lg border border-amber-800/40 bg-amber-950/20">
                    <div>
                      <p className="font-bold text-amber-200 text-xs">Pase Completo (2 Días)</p>
                      <p className="text-[10px] text-amber-400">Brazalete Dorado VIP</p>
                    </div>
                    <span className="font-mono font-bold text-amber-300 text-sm">$180 MXN</span>
                  </div>
                </div>
              </div>

              {canEdit && (
                <button
                  onClick={() => setShowNewTicketModal(true)}
                  className="mt-4 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Ticket className="w-4 h-4" />
                  Vender Boleto en Taquilla
                </button>
              )}
            </div>

            {/* Income Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <h3 className="font-bold text-white text-base">Corte de Caja en Taquilla</h3>
                </div>

                <div className="space-y-3">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Boletos de Grada Vendidos</p>
                    <p className="text-2xl font-black text-green-400 mt-1">${totalAudienceIncome.toLocaleString()} MXN</p>
                    <p className="text-[11px] text-slate-400 mt-1">{totalTicketsSold} brazaletes emitidos</p>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Inscripciones de Atletas</p>
                    <p className="text-xl font-bold text-slate-200 mt-0.5">${totalCompetitorIncome.toLocaleString()} MXN</p>
                    <p className="text-[11px] text-slate-400">51 competidores (profesores exentos)</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Total Recaudado en Fosa:</span>
                <span className="font-bold text-green-300 font-mono">${grandTotalIncome.toLocaleString()} MXN</span>
              </div>
            </div>
          </div>

          {/* Sold Tickets History Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Ticket className="w-4 h-4 text-cyan-400" />
                Historial de Ventas y Emisión de Brazaletes
              </h3>
              <span className="text-xs text-slate-400">{audienceTickets.length} transacciones registradas</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Folio</th>
                    <th className="py-3 px-3">Comprador / Familiar</th>
                    <th className="py-3 px-3">Tipo de Entrada</th>
                    <th className="py-3 px-3">Brazalete Asignado</th>
                    <th className="py-3 px-3 text-center">Cant.</th>
                    <th className="py-3 px-3 text-center">Método</th>
                    <th className="py-3 px-3 text-right">Total</th>
                    <th className="py-3 px-4 text-right">Hora</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {audienceTickets.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-850/50 transition">
                      <td className="py-3 px-4 font-mono font-bold text-cyan-400">{t.folio}</td>
                      <td className="py-3 px-3 font-semibold text-slate-200">{t.buyerName}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          t.ticketType === 'pase_completo' 
                            ? 'bg-amber-950 text-amber-300 border border-amber-800' 
                            : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                        }`}>
                          {t.ticketType === 'pase_completo' ? 'Pase 2 Días' : t.ticketType === 'dia1' ? 'Día 1' : 'Día 2'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-300 text-[11px]">{t.wristbandColor}</td>
                      <td className="py-3 px-3 text-center font-bold text-white">{t.quantity}</td>
                      <td className="py-3 px-3 text-center capitalize text-slate-400">{t.paymentMethod}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-green-400">${t.total} MXN</td>
                      <td className="py-3 px-4 text-right text-slate-500 font-mono">{t.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 1: GAFETE / CREDENCIAL OFICIAL DE ACREDITACIÓN */}
      {/* ========================================================= */}
      {credentialRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-slate-200">
            <button
              onClick={() => setCredentialRecord(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pb-4 border-b border-slate-800">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                COPA SWIMCONTROL 2026 • CREDENCIAL OFICIAL
              </span>
              <h3 className="text-lg font-black text-white mt-1">Acreditación de Cancha Acuática</h3>
            </div>

            {/* Credential Printable Card Preview */}
            <div className="my-5 p-5 rounded-2xl border-2 border-dashed border-cyan-500/40 bg-slate-950 relative overflow-hidden shadow-inner text-slate-100">
              {/* Professor Strong Dark Blue Header */}
              {credentialRecord.type === 'profesor' ? (
                <div className="bg-blue-900 text-blue-100 p-3 -m-5 mb-4 text-center border-b-2 border-blue-600 font-black tracking-wider shadow-md">
                  <p className="text-xs uppercase flex items-center justify-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-300" />
                    PROFESOR QUE COMPITE
                  </p>
                  <p className="text-[10px] text-blue-200 font-normal">Acceso a fosa, zona técnica y vestidores de profesores</p>
                </div>
              ) : (
                <div className="bg-cyan-950 text-cyan-300 p-2.5 -m-5 mb-4 text-center border-b border-cyan-800 font-bold text-xs tracking-wider">
                  ATLETA COMPETIDOR
                </div>
              )}

              {/* Photo placeholder, Number and Details */}
              <div className="flex items-center gap-4 mt-2">
                <div className={`w-20 h-24 rounded-xl flex flex-col items-center justify-center border-2 ${
                  credentialRecord.type === 'profesor'
                    ? 'bg-blue-900/60 border-blue-500 text-blue-200'
                    : 'bg-slate-900 border-cyan-500/50 text-cyan-400'
                }`}>
                  <Users className="w-8 h-8 opacity-80" />
                  <span className="text-[9px] uppercase font-mono mt-1">OFICIAL</span>
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xl font-black text-cyan-400">
                      #{credentialRecord.swimmerNumber}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      credentialRecord.type === 'profesor' ? 'bg-blue-900 text-blue-100' : 'bg-emerald-950 text-emerald-300'
                    }`}>
                      {credentialRecord.braceletCode}
                    </span>
                  </div>

                  <h4 className="text-base font-black text-white leading-tight mt-1">
                    {credentialRecord.swimmerName}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {credentialRecord.age} años • {credentialRecord.gender === 'mujer' ? 'Femenil' : 'Varonil'}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">
                    Club SwimControl • Matrícula 2026
                  </p>
                </div>
              </div>

              {/* Enrolled Styles List */}
              {activeSwimmer && activeSwimmer.styles.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-800">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Estilos Inscritos y Tiempos de Siembra:
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                    {activeSwimmer.styles.map((st) => (
                      <div key={st.styleId} className="bg-slate-900 px-2 py-1 rounded border border-slate-800 flex items-center justify-between">
                        <span className="text-slate-300 font-medium truncate max-w-[90px]">{st.styleName}</span>
                        <span className="font-mono font-bold text-cyan-400">{st.entryTime}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Barcode/QR visual */}
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <div className="flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-slate-300" />
                  <span>SWIMCTRL-{credentialRecord.swimmerId}</span>
                </div>
                <span>Fosa 6 Carriles</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 mt-4">
              <button
                onClick={() => setCredentialRecord(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold transition cursor-pointer"
              >
                Cerrar
              </button>
              <FizzyDownloadButton
                label="Descargar Credencial"
                onDownload={() =>
                  downloadCredentialPdf(
                    credentialRecord,
                    swimmers.find((s) => s.id === credentialRecord.swimmerId)
                  )
                }
                icon={<Printer className="w-4 h-4 shrink-0 text-cyan-400" />}
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: VENTA RÁPIDA DE BOLETO EN TAQUILLA */}
      {/* ========================================================= */}
      {showNewTicketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowNewTicketModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <Ticket className="w-5 h-5 text-cyan-400" />
              <h3 className="font-bold text-white text-base">Nueva Venta de Entrada a Gradas</h3>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nombre del Comprador o Familia:</label>
                <input
                  type="text"
                  required
                  placeholder="ej. Familia Gutiérrez Ruiz"
                  value={ticketBuyer}
                  onChange={(e) => setTicketBuyer(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Tipo de Entrada:</label>
                  <select
                    value={ticketType}
                    onChange={(e) => setTicketType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="dia1">Día 1 ($100 MXN)</option>
                    <option value="dia2">Día 2 ($100 MXN)</option>
                    <option value="pase_completo">Pase 2 Días ($180 MXN)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Cantidad de Personas:</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={ticketQty}
                    onChange={(e) => setTicketQty(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Forma de Pago:</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['efectivo', 'tarjeta', 'transferencia'] as const).map((method) => (
                    <button
                      type="button"
                      key={method}
                      onClick={() => setTicketPayMethod(method)}
                      className={`py-1.5 rounded-lg border text-center font-bold capitalize transition cursor-pointer ${
                        ticketPayMethod === method
                          ? 'bg-cyan-600 border-cyan-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Observaciones / Familiar de:</label>
                <input
                  type="text"
                  placeholder="ej. Grada Preferente Norte"
                  value={ticketNotes}
                  onChange={(e) => setTicketNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Total Calculation */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-semibold">Total a Cobrar:</span>
                <span className="text-lg font-black text-green-400 font-mono">
                  ${(ticketType === 'pase_completo' ? 180 : 100) * ticketQty} MXN
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTicketModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold transition shadow-lg shadow-cyan-600/30 cursor-pointer"
                >
                  Emitir Brazaletes y Cobrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: REGISTRO DE NUEVO PARTICIPANTE EN RECEPCIÓN */}
      {/* ========================================================= */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto text-slate-100 space-y-5">
            <button
              onClick={() => setShowRegisterModal(false)}
              className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Registrar e Inscribir Nuevo Participante
                </h3>
                <p className="text-xs text-slate-400">
                  Módulo de Recepción: Asigna número de competidor, siembra en GITs y entrega brazalete oficial.
                </p>
              </div>
            </div>

            <form onSubmit={handleRegisterSwimmer} className="space-y-5 text-xs">
              {/* Participant Category: Competitor vs Professor */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <label className="block text-slate-300 font-bold uppercase tracking-wider text-[10px]">
                  Tipo de Participante
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRegType('competidor')}
                    className={`p-3 rounded-xl border text-left font-bold transition flex items-center gap-2 cursor-pointer ${
                      regType === 'competidor'
                        ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Users className="w-4 h-4 text-cyan-400" />
                    <div>
                      <p className="text-xs">Atleta Competidor</p>
                      <p className="text-[10px] font-normal text-slate-400">Inscripción regular $450 MXN</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegType('profesor')}
                    className={`p-3 rounded-xl border text-left font-bold transition flex items-center gap-2 cursor-pointer ${
                      regType === 'profesor'
                        ? 'bg-blue-900 border-blue-500 text-blue-100 shadow-lg shadow-blue-900/50 ring-2 ring-blue-500/40'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Award className="w-4 h-4 text-amber-300" />
                    <div>
                      <p className="text-xs text-blue-200">Profesor que Compite</p>
                      <p className="text-[10px] font-normal text-blue-300">Azul Fuerte (#1e3a8a) • Exento</p>
                    </div>
                  </button>
                </div>

                {regType === 'profesor' && (
                  <div className="p-2.5 rounded-xl bg-blue-950 border border-blue-600/80 text-blue-200 text-[11px] flex items-center gap-2 mt-2">
                    <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>
                      <strong>Aviso de Identidad Oficial:</strong> Los profesores que compiten se destacarán automáticamente en <strong>AZUL FUERTE (#1e3a8a)</strong> en todas las listas, series, reportes y cabina de locución.
                    </span>
                  </div>
                )}
              </div>

              {/* Matched Historical Athlete Dynamic Auto-Detection Banner in Reception */}
              {matchedRecHistorical && (
                <div className="p-3 rounded-xl bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 border border-cyan-500/70 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-700 shrink-0 mt-0.5 sm:mt-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-white text-xs flex items-center gap-1.5 flex-wrap">
                        <span>¡Atleta detectado en chequeos previos!</span>
                        <span className="text-cyan-300 font-black">{matchedRecHistorical.fullName}</span>
                        <span className="text-slate-400">({matchedRecHistorical.age} años)</span>
                      </p>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        Últimos tiempos en <strong>{matchedRecHistorical.lastMeetName || 'chequeo previo'}</strong>:{' '}
                        <span className="text-cyan-300 font-mono font-semibold">
                          {Object.entries(matchedRecHistorical.bestTimes).map(([s, t]) => `${s}: ${t}`).join(' • ')}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLoadRecHistoricalTimes(matchedRecHistorical)}
                    className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shrink-0 cursor-pointer shadow-md flex items-center gap-1.5 transition active:scale-95"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Cargar Tiempos Automáticos</span>
                  </button>
                </div>
              )}

              {/* Feedback toast when loaded automatically */}
              {regAutoNotice && (
                <div className="p-2.5 rounded-lg bg-emerald-950/90 border border-emerald-600 text-emerald-200 text-xs font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{regAutoNotice}</span>
                </div>
              )}

              {/* Personal Data */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-400 font-semibold text-xs">Datos Personales del Atleta:</span>
                <button
                  type="button"
                  onClick={handleClearRecForm}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                  title="Borrar todos los campos para ingresar desde cero"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Borrar datos para ingresar de cero</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Nombre(s) *</label>
                  <input
                    type="text"
                    required
                    placeholder="ej. Mateo Alejandro"
                    value={regFirstName}
                    onChange={(e) => setRegFirstName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Apellidos *</label>
                  <input
                    type="text"
                    required
                    placeholder="ej. Valenzuela Ramos"
                    value={regLastName}
                    onChange={(e) => setRegLastName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1 flex items-center justify-between">
                    <span>Edad Numérica *</span>
                    <span className="text-[10px] text-slate-400">Solamente edad en años (no cumpleaños)</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={4}
                    max={99}
                    value={regAge}
                    onChange={(e) => setRegAge(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 font-mono font-bold focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Sexo *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRegGender('mujer')}
                      className={`py-2 rounded-xl border text-center font-bold capitalize transition cursor-pointer ${
                        regGender === 'mujer'
                          ? 'bg-rose-950/80 border-rose-500 text-rose-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      Mujer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegGender('hombre')}
                      className={`py-2 rounded-xl border text-center font-bold capitalize transition cursor-pointer ${
                        regGender === 'hombre'
                          ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      Hombre
                    </button>
                  </div>
                </div>
              </div>

              {/* Styles Selection and Entry Times */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px]">
                    Estilos Inscritos y Tiempos de Siembra
                  </span>
                  <span className="text-[10px] text-cyan-400">Formato mm:ss.cc (ej. 00:32.40)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Crol */}
                  <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      id="rec_crol"
                      checked={regCrol}
                      onChange={(e) => setRegCrol(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 rounded"
                    />
                    <label htmlFor="rec_crol" className="text-slate-200 font-semibold flex-1 cursor-pointer">
                      Crol
                    </label>
                    {regCrol && (
                      <input
                        type="text"
                        value={regCrolTime}
                        onChange={(e) => setRegCrolTime(e.target.value)}
                        className="w-24 px-2 py-1 bg-slate-950 border border-slate-700 rounded font-mono text-cyan-300 text-center text-xs"
                      />
                    )}
                  </div>

                  {/* Dorso */}
                  <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      id="rec_dorso"
                      checked={regDorso}
                      onChange={(e) => setRegDorso(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 rounded"
                    />
                    <label htmlFor="rec_dorso" className="text-slate-200 font-semibold flex-1 cursor-pointer">
                      Dorso
                    </label>
                    {regDorso && (
                      <input
                        type="text"
                        value={regDorsoTime}
                        onChange={(e) => setRegDorsoTime(e.target.value)}
                        className="w-24 px-2 py-1 bg-slate-950 border border-slate-700 rounded font-mono text-cyan-300 text-center text-xs"
                      />
                    )}
                  </div>

                  {/* Pecho */}
                  <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      id="rec_pecho"
                      checked={regPecho}
                      onChange={(e) => setRegPecho(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 rounded"
                    />
                    <label htmlFor="rec_pecho" className="text-slate-200 font-semibold flex-1 cursor-pointer">
                      Pecho
                    </label>
                    {regPecho && (
                      <input
                        type="text"
                        value={regPechoTime}
                        onChange={(e) => setRegPechoTime(e.target.value)}
                        className="w-24 px-2 py-1 bg-slate-950 border border-slate-700 rounded font-mono text-cyan-300 text-center text-xs"
                      />
                    )}
                  </div>

                  {/* Mariposa */}
                  <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      id="rec_mariposa"
                      checked={regMariposa}
                      onChange={(e) => setRegMariposa(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 rounded"
                    />
                    <label htmlFor="rec_mariposa" className="text-slate-200 font-semibold flex-1 cursor-pointer">
                      Mariposa
                    </label>
                    {regMariposa && (
                      <input
                        type="text"
                        value={regMariposaTime}
                        onChange={(e) => setRegMariposaTime(e.target.value)}
                        className="w-24 px-2 py-1 bg-slate-950 border border-slate-700 rounded font-mono text-cyan-300 text-center text-xs"
                      />
                    )}
                  </div>

                  {/* Especial: Perrito */}
                  <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      id="rec_perrito"
                      checked={regPerrito}
                      onChange={(e) => setRegPerrito(e.target.checked)}
                      className="w-4 h-4 text-amber-500 rounded"
                    />
                    <label htmlFor="rec_perrito" className="text-amber-200 font-semibold flex-1 cursor-pointer flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" /> Perrito (Esp.)
                    </label>
                    {regPerrito && (
                      <input
                        type="text"
                        value={regPerritoTime}
                        onChange={(e) => setRegPerritoTime(e.target.value)}
                        className="w-24 px-2 py-1 bg-slate-950 border border-slate-700 rounded font-mono text-amber-300 text-center text-xs"
                      />
                    )}
                  </div>

                  {/* Especial: Patada Crol */}
                  <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      id="rec_patada"
                      checked={regPatada}
                      onChange={(e) => setRegPatada(e.target.checked)}
                      className="w-4 h-4 text-amber-500 rounded"
                    />
                    <label htmlFor="rec_patada" className="text-amber-200 font-semibold flex-1 cursor-pointer flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" /> Patada Crol
                    </label>
                    {regPatada && (
                      <input
                        type="text"
                        value={regPatadaTime}
                        onChange={(e) => setRegPatadaTime(e.target.value)}
                        className="w-24 px-2 py-1 bg-slate-950 border border-slate-700 rounded font-mono text-amber-300 text-center text-xs"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Reception Desk Check-in Checklist */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px] block">
                  Acreditación Inmediata en Mesa
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2.5 p-2 bg-slate-900 rounded-xl border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={regKitDelivered}
                      onChange={(e) => setRegKitDelivered(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 rounded"
                    />
                    <div>
                      <p className="text-slate-200 font-semibold">Entregar Kit Oficial Ahora</p>
                      <p className="text-[10px] text-slate-400">Gorra silicón, gafete QR y pulsera</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-2 bg-slate-900 rounded-xl border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={regWaiverSigned}
                      onChange={(e) => setRegWaiverSigned(e.target.checked)}
                      className="w-4 h-4 text-indigo-500 rounded"
                    />
                    <div>
                      <p className="text-slate-200 font-semibold">Carta Responsiva Médica</p>
                      <p className="text-[10px] text-slate-400">Firmada en mesa de recepción</p>
                    </div>
                  </label>
                </div>

                {/* Payment Option */}
                {regType === 'competidor' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-slate-400 mb-1">Estado del Pago ($450 MXN):</label>
                      <select
                        value={regPaymentStatus}
                        onChange={(e) => setRegPaymentStatus(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-200"
                      >
                        <option value="pagado">Pagado en Ventanilla ($450)</option>
                        <option value="pendiente">Pago Pendiente</option>
                      </select>
                    </div>

                    {regPaymentStatus === 'pagado' && (
                      <div>
                        <label className="block text-slate-400 mb-1">Método de Cobro:</label>
                        <select
                          value={regPaymentMethod}
                          onChange={(e) => setRegPaymentMethod(e.target.value as any)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-200"
                        >
                          <option value="efectivo">Efectivo en Caja</option>
                          <option value="tarjeta">Terminal Bancaria / Tarjeta</option>
                          <option value="transferencia">Transferencia SPEI</option>
                        </select>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-blue-900/60 border border-blue-700 text-blue-200 flex items-center justify-between">
                    <span className="font-semibold">Cuota de Inscripción:</span>
                    <span className="font-bold text-amber-300">EXENTO (Profesor que compite)</span>
                  </div>
                )}

                {/* Emergency Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-slate-400 mb-1">Contacto de Emergencia:</label>
                    <input
                      type="text"
                      placeholder="ej. María Ramos (Madre)"
                      value={regEmergencyName}
                      onChange={(e) => setRegEmergencyName(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Teléfono de Emergencia:</label>
                    <input
                      type="tel"
                      placeholder="ej. 55-1234-5678"
                      value={regEmergencyPhone}
                      onChange={(e) => setRegEmergencyPhone(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold shadow-lg shadow-cyan-600/30 flex items-center gap-2 transition cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Inscribir y Acreditar Nadador</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
