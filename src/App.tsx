import React, { useState, useEffect } from 'react';
import { 
  CompetitionConfig, 
  GIT, 
  InventoryItem, 
  PoolInspectionReport, 
  Swimmer, 
  UserAccount, 
  AttendanceStatus,
  ReceptionRecord,
  AudienceTicket,
  MaintenanceEquipment,
  MaintenanceWorkOrder,
  PastCompetition,
  DiscardedItem,
  HistoricalSwimmerRecord
} from './types/swimControl';
import { 
  INITIAL_CONFIG, 
  INITIAL_INVENTORY, 
  INITIAL_POOL_INSPECTION, 
  INITIAL_SPECIAL_STYLES, 
  INITIAL_USERS, 
  generateDemoSwimmers,
  generateDemoReceptionRecords,
  INITIAL_AUDIENCE_TICKETS,
  INITIAL_MAINTENANCE_EQUIPMENT,
  INITIAL_MAINTENANCE_ORDERS,
  INITIAL_PAST_COMPETITIONS,
  INITIAL_DISCARDED_ITEMS
} from './data/demoData';
import { generateCompetitionGits } from './utils/swimMeetEngine';
import { INITIAL_ATHLETE_HISTORY, updateAthleteHistoryWithTimes, batchUpdateAthleteHistoryFromMeet } from './utils/historicalTimesStore';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { ParticipantsView } from './components/ParticipantsView';
import { SeriesView } from './components/SeriesView';
import { AttendanceView } from './components/AttendanceView';
import { ChronometerView } from './components/ChronometerView';
import { ResultsView } from './components/ResultsView';
import { AnnouncerView } from './components/AnnouncerView';
import { ProgramReportsView } from './components/ProgramReportsView';
import { PoolInspectionView } from './components/PoolInspectionView';
import { InventoryView } from './components/InventoryView';
import { SqlExportView } from './components/SqlExportView';
import { ConfigView } from './components/ConfigView';
import { ReceptionView } from './components/ReceptionView';
import { MaintenanceView } from './components/MaintenanceView';
import { HistoryCompetitionsView } from './components/HistoryCompetitionsView';

import { LoginView } from './components/LoginView';
import { LogoModal } from './components/LogoModal';
import { Footer } from './components/Footer';
import { Shield, Eye } from 'lucide-react';

export default function App() {
  // Persistence keys
  const STORAGE_KEY_SWIMMERS = 'swimcontrol_swimmers_clean_v1';
  const STORAGE_KEY_CONFIG = 'swimcontrol_config_v1';
  const STORAGE_KEY_GITS = 'swimcontrol_gits_clean_v1';
  const STORAGE_KEY_INVENTORY = 'swimcontrol_inventory_v1';
  const STORAGE_KEY_INSPECTION = 'swimcontrol_inspection_v1';
  const STORAGE_KEY_SESSION = 'swimcontrol_session_user_v1';
  const STORAGE_KEY_USERS = 'swimcontrol_users_v1';
  const STORAGE_KEY_RECEPTION = 'swimcontrol_reception_clean_v1';
  const STORAGE_KEY_TICKETS = 'swimcontrol_tickets_clean_v1';
  const STORAGE_KEY_EQUIPMENT = 'swimcontrol_equipment_v1';
  const STORAGE_KEY_ORDERS = 'swimcontrol_orders_v1';
  const STORAGE_KEY_PAST_COMPETITIONS = 'swimcontrol_past_competitions_v1';
  const STORAGE_KEY_DISCARDED = 'swimcontrol_discarded_inventory_v1';
  const STORAGE_KEY_ATHLETE_HISTORY = 'swimcontrol_athletes_history_v1';

  // State: Users
  const [users, setUsers] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USERS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_USERS;
  });

  // State: Session User (null = show Login screen)
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SESSION);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return null; // Prompt begins on the Login screen!
  });

  // State: Administrator Preview Mode (Allows previewing other roles without losing admin session)
  const [previewUser, setPreviewUser] = useState<UserAccount | null>(null);

  // State: Swimmers (Clean empty database - all competitors and recorded times cleared)
  const [swimmers, setSwimmers] = useState<Swimmer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SWIMMERS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return []; // Clean empty competitors database
  });

  // State: Competition Config (Keeps all styles: dorso, pecho, crol, mariposa, perrito, patada)
  const [config, setConfig] = useState<CompetitionConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_CONFIG;
  });

  // State: Generated GITs (Generated dynamically when swimmers are registered)
  const [gits, setGits] = useState<GIT[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_GITS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return []; // Clean empty series & times
  });

  // State: Pool Inspection (Preserved technical parameters)
  const [inspection, setInspection] = useState<PoolInspectionReport>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_INSPECTION);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_POOL_INSPECTION;
  });

  // State: Inventory (Preserved pool supply inventory)
  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_INVENTORY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_INVENTORY;
  });

  // State: Reception Records (Clean empty reception records)
  const [receptionRecords, setReceptionRecords] = useState<ReceptionRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RECEPTION);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return []; // Clean empty reception records
  });

  // State: Audience Tickets
  const [audienceTickets, setAudienceTickets] = useState<AudienceTicket[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TICKETS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return []; // Clean empty audience tickets
  });

  // State: Maintenance Equipment
  const [equipment, setEquipment] = useState<MaintenanceEquipment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EQUIPMENT);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MAINTENANCE_EQUIPMENT;
  });

  // State: Maintenance Work Orders
  const [orders, setOrders] = useState<MaintenanceWorkOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ORDERS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MAINTENANCE_ORDERS;
  });

  // State: Past Competitions and Time Checks
  const [pastCompetitions, setPastCompetitions] = useState<PastCompetition[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PAST_COMPETITIONS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_PAST_COMPETITIONS;
  });

  // State: Discarded Inventory Items ("Cosas que ya no sirvan" - bajas y desechos)
  const [discardedItems, setDiscardedItems] = useState<DiscardedItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DISCARDED);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_DISCARDED_ITEMS;
  });

  // State: Athlete History Memory for Auto-Pickup of previous times
  const [athleteHistory, setAthleteHistory] = useState<HistoricalSwimmerRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ATHLETE_HISTORY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_ATHLETE_HISTORY;
  });

  // State: Special styles catalog
  const [specialStyles, setSpecialStyles] = useState(INITIAL_SPECIAL_STYLES);

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // State: Logo Modal
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);

  // Handle Save Logo (Updates both main and login logos and persists to localStorage)
  const handleSaveLogo = (newLogoUrl: string) => {
    setConfig((prev) => ({
      ...prev,
      logoMain: newLogoUrl,
      logoLogin: newLogoUrl,
    }));
  };

  // Handle Login
  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    try {
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
    // Set appropriate initial tab per role
    if (user.role === 'admin') setActiveTab('dashboard');
    else if (user.role === 'oficina') setActiveTab('asistencia');
    else if (user.role === 'recepcion') setActiveTab('recepcion');
    else if (user.role === 'mantenimiento') setActiveTab('mantenimiento');
    else if (user.role === 'microfono') setActiveTab('microfono');
    else if (user.role.startsWith('crono')) setActiveTab('cronos');
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    setPreviewUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY_SESSION);
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Preview User selection (Administrator only - preserves admin session)
  const handleSelectPreviewUser = (user: UserAccount | null) => {
    if (currentUser?.role !== 'admin') return;
    if (!user || user.role === 'admin') {
      setPreviewUser(null);
      setActiveTab('dashboard');
      return;
    }
    setPreviewUser(user);
    // Set appropriate initial tab for the previewed role
    if (user.role === 'oficina') setActiveTab('asistencia');
    else if (user.role === 'recepcion') setActiveTab('recepcion');
    else if (user.role === 'mantenimiento') setActiveTab('mantenimiento');
    else if (user.role === 'microfono') setActiveTab('microfono');
    else if (user.role.startsWith('crono')) setActiveTab('cronos');
  };

  // Exit preview mode and return to full admin dashboard
  const handleExitPreview = () => {
    setPreviewUser(null);
    setActiveTab('dashboard');
  };

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SWIMMERS, JSON.stringify(swimmers));
    } catch (e) {
      console.error(e);
    }
  }, [swimmers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
    } catch (e) {
      console.error(e);
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_GITS, JSON.stringify(gits));
    } catch (e) {
      console.error(e);
    }
  }, [gits]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_INVENTORY, JSON.stringify(inventory));
    } catch (e) {
      console.error(e);
    }
  }, [inventory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_INSPECTION, JSON.stringify(inspection));
    } catch (e) {
      console.error(e);
    }
  }, [inspection]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECEPTION, JSON.stringify(receptionRecords));
    } catch (e) {
      console.error(e);
    }
  }, [receptionRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(audienceTickets));
    } catch (e) {
      console.error(e);
    }
  }, [audienceTickets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EQUIPMENT, JSON.stringify(equipment));
    } catch (e) {
      console.error(e);
    }
  }, [equipment]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(orders));
    } catch (e) {
      console.error(e);
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PAST_COMPETITIONS, JSON.stringify(pastCompetitions));
    } catch (e) {
      console.error(e);
    }
  }, [pastCompetitions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DISCARDED, JSON.stringify(discardedItems));
    } catch (e) {
      console.error(e);
    }
  }, [discardedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ATHLETE_HISTORY, JSON.stringify(athleteHistory));
    } catch (e) {
      console.error(e);
    }
  }, [athleteHistory]);

  // Handler: Archive current meet to PastCompetitions and update athlete times memory
  const handleArchiveCurrentMeet = (name: string, type: 'competencia' | 'chequeo', notes?: string) => {
    let recordedTimesCount = 0;
    const bestTimesSummary: { swimmerName: string; styleName: string; time: string; category?: string }[] = [];

    gits.forEach((git) => {
      git.lanes.forEach((lane) => {
        if (lane.officialTime && !lane.isNS) {
          recordedTimesCount++;
          if (bestTimesSummary.length < 6) {
            bestTimesSummary.push({
              swimmerName: lane.swimmerName,
              styleName: git.styleName,
              time: lane.officialTime,
              category: git.categoryName || git.ageRange,
            });
          }
        }
      });
    });

    const currentDateStr = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' });

    const newPastComp: PastCompetition = {
      id: `past-${Date.now()}`,
      name,
      date: currentDateStr,
      type,
      poolName: inspection.poolName || 'Fosa Oficial 6 Carriles 25m',
      totalParticipants: swimmers.length,
      competitorsCount: swimmers.filter((s) => s.type === 'competidor').length,
      professorsCount: swimmers.filter((s) => s.type === 'profesor').length,
      totalGits: gits.length,
      recordedTimesCount,
      summaryBestTimes: bestTimesSummary,
      notes: notes || undefined,
    };

    setPastCompetitions((prev) => [newPastComp, ...prev]);

    // Update athlete history memory with all times recorded
    const updatedHistory = batchUpdateAthleteHistoryFromMeet(athleteHistory, name, currentDateStr, swimmers, gits);
    setAthleteHistory(updatedHistory);
    try {
      localStorage.setItem(STORAGE_KEY_ATHLETE_HISTORY, JSON.stringify(updatedHistory));
    } catch (e) {
      console.error(e);
    }

    // Reset active meet so user can immediately register new check-up or competition
    handleClearCompetitorsAndTimes();
  };

  const handleAddPastCompetition = (newMeet: PastCompetition) => {
    setPastCompetitions((prev) => [newMeet, ...prev]);
  };

  // Handler: Update Reception Record
  const handleUpdateReceptionRecord = (updatedRecord: ReceptionRecord) => {
    setReceptionRecords((prev) =>
      prev.map((r) => (r.id === updatedRecord.id ? updatedRecord : r))
    );
  };

  // Handler: Add Audience Ticket
  const handleAddAudienceTicket = (newTicket: AudienceTicket) => {
    setAudienceTickets((prev) => [newTicket, ...prev]);
  };

  // Handler: Regenerate GITs
  const handleRegenerateGits = () => {
    const { gits: newGits } = generateCompetitionGits(swimmers, config.useSpecialGitInterleaved);
    setGits(newGits);
  };

  // Handler: Toggle Special GIT Interleaving
  const handleToggleSpecialInterleaved = (enabled: boolean) => {
    const updatedConfig = { ...config, useSpecialGitInterleaved: enabled };
    setConfig(updatedConfig);
    const { gits: newGits } = generateCompetitionGits(swimmers, enabled);
    setGits(newGits);
  };

  // Handler: Swimmers CRUD
  const handleAddSwimmer = (newSwimmer: Swimmer, receptionData?: Partial<ReceptionRecord>) => {
    const updated = [newSwimmer, ...swimmers];
    setSwimmers(updated);
    const { gits: newGits } = generateCompetitionGits(updated, config.useSpecialGitInterleaved);
    setGits(newGits);

    // Also automatically create reception record for this new swimmer!
    const isProf = newSwimmer.type === 'profesor';
    const newRecord: ReceptionRecord = {
      id: `rec-${newSwimmer.id}`,
      swimmerId: newSwimmer.id,
      swimmerNumber: newSwimmer.number,
      swimmerName: `${newSwimmer.firstName} ${newSwimmer.lastName}`,
      age: newSwimmer.age,
      gender: newSwimmer.gender,
      type: newSwimmer.type,
      braceletCode: isProf ? `PROF-${String(newSwimmer.number).padStart(2, '0')}` : `AZ-${100 + newSwimmer.number}`,
      checkedIn: receptionData?.checkedIn ?? false,
      checkedInAt: receptionData?.checkedIn ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined,
      kitDelivered: receptionData?.kitDelivered ?? false,
      kitDeliveredAt: receptionData?.kitDelivered ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined,
      kitItems: {
        siliconeCap: receptionData?.kitDelivered ?? false,
        credentialsBadge: receptionData?.kitDelivered ?? false,
        poolAccessWristband: receptionData?.kitDelivered ?? false,
        timingChipOrTattoo: receptionData?.kitDelivered ?? false,
      },
      paymentStatus: isProf ? 'exento_profesor' : (receptionData?.paymentStatus ?? 'pagado'),
      paymentAmount: isProf ? 0 : 450,
      paymentMethod: isProf ? undefined : (receptionData?.paymentMethod ?? 'efectivo'),
      paymentFolio: isProf ? undefined : `REC-${Date.now().toString().slice(-6)}`,
      medicalWaiverSigned: receptionData?.medicalWaiverSigned ?? true,
      medicalWaiverDate: new Date().toISOString().split('T')[0],
      emergencyContactName: receptionData?.emergencyContactName || 'Contacto Familiar',
      emergencyContactPhone: receptionData?.emergencyContactPhone || '555-0100',
    };

    setReceptionRecords((prev) => [newRecord, ...prev]);
  };

  const handleUpdateSwimmer = (updatedSwimmer: Swimmer) => {
    const updated = swimmers.map((s) => (s.id === updatedSwimmer.id ? updatedSwimmer : s));
    setSwimmers(updated);
    const { gits: newGits } = generateCompetitionGits(updated, config.useSpecialGitInterleaved);
    setGits(newGits);
  };

  const handleDeleteSwimmer = (id: string) => {
    const updated = swimmers.filter((s) => s.id !== id);
    setSwimmers(updated);
    const { gits: newGits } = generateCompetitionGits(updated, config.useSpecialGitInterleaved);
    setGits(newGits);
  };

  // Handler: Clear all competitors, times, and reception records (Leaves styles/incisos intact)
  const handleClearCompetitorsAndTimes = () => {
    setSwimmers([]);
    setGits([]);
    setReceptionRecords([]);
    setAudienceTickets([]);
    try {
      localStorage.setItem(STORAGE_KEY_SWIMMERS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEY_GITS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEY_RECEPTION, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
  };

  // Handler: Load 76 demo competitors and their series
  const handleLoadDemoCompetitors = () => {
    const demoSwimmers = generateDemoSwimmers();
    setSwimmers(demoSwimmers);
    const { gits: newGits } = generateCompetitionGits(demoSwimmers, config.useSpecialGitInterleaved);
    setGits(newGits);
    const demoRecords = generateDemoReceptionRecords(demoSwimmers);
    setReceptionRecords(demoRecords);
    setAudienceTickets(INITIAL_AUDIENCE_TICKETS);
    try {
      localStorage.setItem(STORAGE_KEY_SWIMMERS, JSON.stringify(demoSwimmers));
      localStorage.setItem(STORAGE_KEY_GITS, JSON.stringify(newGits));
      localStorage.setItem(STORAGE_KEY_RECEPTION, JSON.stringify(demoRecords));
      localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(INITIAL_AUDIENCE_TICKETS));
    } catch (e) {
      console.error(e);
    }
  };

  // Handler: Update Attendance
  const handleUpdateAttendance = (gitId: string, swimmerId: string, status: AttendanceStatus) => {
    setGits((prev) =>
      prev.map((git) => {
        if (git.id !== gitId) return git;
        return {
          ...git,
          lanes: git.lanes.map((l) => {
            if (l.swimmerId !== swimmerId) return l;
            return {
              ...l,
              attendance: status,
              isNS: status === 'ns',
              officialTime: status === 'ns' ? '' : l.officialTime,
            };
          }),
        };
      })
    );
  };

  // Handler: Save Official Time from Chronometer
  const handleSaveOfficialTime = (
    gitId: string,
    laneNumber: number,
    timeStr: string,
    isNS: boolean
  ) => {
    setGits((prev) =>
      prev.map((git) => {
        if (git.id !== gitId) return git;
        return {
          ...git,
          lanes: git.lanes.map((l) => {
            if (l.lane !== laneNumber) return l;
            return {
              ...l,
              officialTime: isNS ? '' : timeStr,
              isNS,
              attendance: isNS ? 'ns' : l.attendance === 'ns' ? 'presente' : l.attendance,
              updatedAt: new Date().toISOString(),
            };
          }),
        };
      })
    );
  };

  // Handler: Move swimmer between GITs or change lane (Oficina Mayor / Admin)
  const handleMoveSwimmer = (
    swimmerId: string,
    sourceGitId: string,
    targetGitId: string,
    targetLane: number
  ) => {
    let swimmerToMove: any = null;

    // Find swimmer
    for (const g of gits) {
      if (g.id === sourceGitId) {
        swimmerToMove = g.lanes.find((l) => l.swimmerId === swimmerId);
        break;
      }
    }

    if (!swimmerToMove) return;

    setGits((prev) =>
      prev.map((g) => {
        if (g.id === sourceGitId && sourceGitId === targetGitId) {
          // Same GIT lane swap
          return {
            ...g,
            lanes: g.lanes.map((l) => (l.swimmerId === swimmerId ? { ...l, lane: targetLane } : l)),
          };
        } else if (g.id === sourceGitId) {
          // Remove from source
          return {
            ...g,
            lanes: g.lanes.filter((l) => l.swimmerId !== swimmerId),
          };
        } else if (g.id === targetGitId) {
          // Add to target with new lane
          const filteredTarget = g.lanes.filter((l) => l.lane !== targetLane);
          return {
            ...g,
            lanes: [...filteredTarget, { ...swimmerToMove, lane: targetLane }],
          };
        }
        return g;
      })
    );
  };

  // Handler: Update User Password
  const handleUpdateUserPassword = (username: string, newPass: string) => {
    const updatedUsers = users.map((u) => (u.username === username ? { ...u, password: newPass } : u));
    setUsers(updatedUsers);
    try {
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updatedUsers));
    } catch (e) {
      console.error(e);
    }
  };

  // Handler: Add Special Style
  const handleAddSpecialStyle = (name: string, description: string) => {
    const id = name.toLowerCase().replace(/\s+/g, '_');
    setSpecialStyles((prev) => [...prev, { id, name, isSpecial: true, description }]);
  };

  // If no user is logged in, show the Login Screen
  if (!currentUser) {
    return (
      <LoginView
        users={users}
        onLoginSuccess={handleLoginSuccess}
        competitionName={config.name}
        logoUrl={config.logoLogin}
      />
    );
  }

  // Check if real authenticated session is Administrator
  const isActualAdmin = currentUser.role === 'admin';
  const isPreviewMode = isActualAdmin && previewUser !== null;
  const effectiveUser = isPreviewMode && previewUser ? previewUser : currentUser;
  const effectiveRole = effectiveUser.role;

  // Permissions check strictly by role (or previewed role)
  const isAdmin = !isPreviewMode && effectiveRole === 'admin';
  const isOficina = effectiveRole === 'oficina';
  const isRecepcion = effectiveRole === 'recepcion';
  const isMantenimiento = effectiveRole === 'mantenimiento';
  const isMicrofono = effectiveRole === 'microfono';
  const isCrono = effectiveRole.startsWith('crono');

  // Verify tab permission for effective role; fallback if tab is forbidden
  let effectiveTab = activeTab;
  if (isCrono && activeTab !== 'cronos' && activeTab !== 'resultados') {
    effectiveTab = 'cronos';
  } else if (isMicrofono && activeTab !== 'microfono' && activeTab !== 'series' && activeTab !== 'resultados') {
    effectiveTab = 'microfono';
  } else if (isRecepcion && activeTab !== 'recepcion' && activeTab !== 'participantes' && activeTab !== 'series' && activeTab !== 'resultados') {
    effectiveTab = 'recepcion';
  } else if (isMantenimiento && activeTab !== 'mantenimiento' && activeTab !== 'chequeo' && activeTab !== 'inventario') {
    effectiveTab = 'mantenimiento';
  } else if (isOficina && (activeTab === 'config' || activeTab === 'chequeo' || activeTab === 'mantenimiento' || activeTab === 'inventario' || activeTab === 'sql' || activeTab === 'cronos' || activeTab === 'dashboard')) {
    effectiveTab = 'asistencia';
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-cyan-500 selection:text-slate-950">
      {/* Administrator Preview Mode Persistent Banner */}
      {isPreviewMode && previewUser && (
        <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-orange-700 text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2 shadow-lg border-b border-amber-400/50 sticky top-0 z-50 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
            </span>
            <span className="font-black tracking-wider uppercase text-amber-200">
              Modo Vista Previa de Administrador:
            </span>
            <span className="text-amber-100">
              Estás visualizando el sistema como <strong className="text-white underline underline-offset-2">{previewUser.name}</strong> ({previewUser.role.toUpperCase()}{previewUser.lane ? ` - Carril ${previewUser.lane}` : ''})
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-amber-200 hidden md:inline">
              ✓ Tu sesión de Administrador sigue activa
            </span>
            <button
              onClick={handleExitPreview}
              className="px-3 py-1.5 bg-slate-950 hover:bg-slate-900 text-amber-300 hover:text-white rounded-lg font-bold text-xs border border-amber-400/60 shadow-md transition flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span>Volver a Mi Panel de Administrador</span>
            </button>
          </div>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        activeTab={effectiveTab}
        setActiveTab={setActiveTab}
        currentUser={effectiveUser}
        isActualAdmin={isActualAdmin}
        isPreviewMode={isPreviewMode}
        previewUser={previewUser}
        onSelectPreviewUser={handleSelectPreviewUser}
        onExitPreview={handleExitPreview}
        allUsers={isActualAdmin ? users : undefined}
        onLogout={handleLogout}
        competitionName={config.name}
        logoUrl={config.logoMain}
        onOpenLogoModal={isActualAdmin ? () => setIsLogoModalOpen(true) : undefined}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {effectiveTab === 'dashboard' && isAdmin && (
          <DashboardView
            swimmers={swimmers}
            gits={gits}
            inspection={inspection}
            inventory={inventory}
            useSpecialGitInterleaved={config.useSpecialGitInterleaved}
            onNavigate={setActiveTab}
            day1Name={config.day1Name}
            day2Name={config.day2Name}
            onLoadDemoSwimmers={handleLoadDemoCompetitors}
            onClearSwimmers={handleClearCompetitorsAndTimes}
          />
        )}

        {effectiveTab === 'participantes' && (isAdmin || isOficina || isRecepcion) && (
          <ParticipantsView
            swimmers={swimmers}
            onAddSwimmer={handleAddSwimmer}
            onUpdateSwimmer={handleUpdateSwimmer}
            onDeleteSwimmer={handleDeleteSwimmer}
            canEdit={isAdmin || isOficina || isRecepcion} // Admin, Oficina and Reception can register/edit participants
            onClearSwimmers={handleClearCompetitorsAndTimes}
            onLoadDemoSwimmers={handleLoadDemoCompetitors}
            athleteHistory={athleteHistory}
          />
        )}

        {effectiveTab === 'recepcion' && (isAdmin || isOficina || isRecepcion) && (
          <ReceptionView
            records={receptionRecords}
            onUpdateRecord={handleUpdateReceptionRecord}
            audienceTickets={audienceTickets}
            onAddAudienceTicket={handleAddAudienceTicket}
            swimmers={swimmers}
            canEdit={isAdmin || isOficina || isRecepcion}
            onAddSwimmer={handleAddSwimmer}
            athleteHistory={athleteHistory}
          />
        )}

        {effectiveTab === 'series' && (isAdmin || isOficina || isMicrofono || isRecepcion) && (
          <SeriesView
            gits={gits}
            useSpecialGitInterleaved={config.useSpecialGitInterleaved}
            onToggleSpecialInterleaved={handleToggleSpecialInterleaved}
            onRegenerateGits={handleRegenerateGits}
            onMoveSwimmer={handleMoveSwimmer}
            canEdit={isAdmin || isOficina} // Admin and Oficina can reassign GITs and change lanes
            swimmers={swimmers}
          />
        )}

        {effectiveTab === 'asistencia' && (isAdmin || isOficina) && (
          <AttendanceView
            gits={gits}
            onUpdateAttendance={handleUpdateAttendance}
            canEdit={isAdmin || isOficina}
          />
        )}

        {effectiveTab === 'cronos' && (isAdmin || isCrono) && (
          <ChronometerView
            currentUser={effectiveUser}
            gits={gits}
            onSaveOfficialTime={handleSaveOfficialTime}
            canOperateAllLanes={isAdmin} // Cronos only can operate their assigned lane!
          />
        )}

        {effectiveTab === 'resultados' && <ResultsView gits={gits} />}

        {effectiveTab === 'microfono' && (isAdmin || isMicrofono) && (
          <AnnouncerView 
            gits={gits} 
            onSaveOfficialTime={handleSaveOfficialTime} 
          />
        )}

        {effectiveTab === 'reportes' && (isAdmin || isOficina) && (
          <ProgramReportsView config={config} gits={gits} />
        )}

        {effectiveTab === 'historial' && (isAdmin || isOficina) && (
          <HistoryCompetitionsView
            pastCompetitions={pastCompetitions}
            onArchiveCurrentMeet={handleArchiveCurrentMeet}
            onAddPastCompetition={handleAddPastCompetition}
            currentSwimmers={swimmers}
            currentGits={gits}
            currentMeetName={config.name}
            athleteHistory={athleteHistory}
            canEdit={isAdmin || isOficina}
          />
        )}

        {effectiveTab === 'mantenimiento' && (isAdmin || isMantenimiento) && (
          <MaintenanceView
            equipment={equipment}
            onUpdateEquipment={setEquipment}
            orders={orders}
            onUpdateOrders={setOrders}
            canEdit={isAdmin || isMantenimiento}
          />
        )}

        {effectiveTab === 'chequeo' && (isAdmin || isMantenimiento) && (
          <PoolInspectionView
            inspection={inspection}
            onUpdateInspection={setInspection}
            canEdit={isAdmin || isMantenimiento}
          />
        )}

        {effectiveTab === 'inventario' && (isAdmin || isMantenimiento) && (
          <InventoryView
            inventory={inventory}
            onUpdateInventory={setInventory}
            discardedItems={discardedItems}
            onUpdateDiscardedItems={setDiscardedItems}
            canEdit={isAdmin || isMantenimiento}
          />
        )}

        {effectiveTab === 'sql' && isAdmin && <SqlExportView swimmers={swimmers} />}

        {effectiveTab === 'config' && isAdmin && (
          <ConfigView
            config={config}
            onUpdateConfig={setConfig}
            users={users}
            onUpdateUserPassword={handleUpdateUserPassword}
            canEdit={isAdmin}
            specialStyles={specialStyles}
            onAddSpecialStyle={handleAddSpecialStyle}
            onClearSwimmers={handleClearCompetitorsAndTimes}
            onLoadDemoSwimmers={handleLoadDemoCompetitors}
          />
        )}
      </main>

      {/* Semantic Footer with 6 Lanes Status, Schedule, DB Indicator and Navigation */}
      <Footer
        competitionName={config.name}
        day1Name={config.day1Name}
        day2Name={config.day2Name}
        currentUser={effectiveUser}
        onNavigateTab={setActiveTab}
      />

      {/* Global Logo Modal (Only accessible to Administrator) */}
      {isActualAdmin && (
        <LogoModal
          isOpen={isLogoModalOpen}
          onClose={() => setIsLogoModalOpen(false)}
          currentLogo={config.logoMain}
          onSaveLogo={handleSaveLogo}
          competitionName={config.name}
        />
      )}
    </div>
  );
}
