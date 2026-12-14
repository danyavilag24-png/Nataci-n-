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
import { generateCompetitionGits, calculateGitRanks } from './utils/swimMeetEngine';
import {
  LiveLaneChangeNotice,
  consolidateGitIntoTarget,
  getNextNonEmptyGitId,
  getOrderedGits,
  isGitComplete,
  moveSwimmerBetweenGits,
  resetMeetTimesForLiveRun,
  resolveActiveGitId,
} from './utils/gitSequenceRules';
import { buildCompleteTwoDayCompetitionData } from './utils/fullCompetitionSeed';
import { INITIAL_ATHLETE_HISTORY, updateAthleteHistoryWithTimes, batchUpdateAthleteHistoryFromMeet } from './utils/historicalTimesStore';
import {
  hashPasswordWithSalt,
  verifyPasswordHash,
  checkLoginThrottle,
  recordLoginFailure,
  clearLoginFailures,
  loadThrottleStore,
  isSessionExpired,
  isAdminRole,
  isSuperAdminRole,
  canUpdateTargetPassword,
  syncAndMigrateSeedUsers,
  PBKDF2_ITERATIONS,
  SESSION_IDLE_TIMEOUT_MS,
  ThrottleEntry,
} from './utils/security';
import {
  ThemeMode,
  loadStoredThemeMode,
  saveThemeMode,
  applyThemeToDocument,
  toggleThemeMode,
} from './utils/theme';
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
import { ConfigView } from './components/ConfigView';
import { ReceptionView } from './components/ReceptionView';
import { MaintenanceView } from './components/MaintenanceView';
import { HistoryCompetitionsView } from './components/HistoryCompetitionsView';

import { LoginView } from './components/LoginView';
import { Footer } from './components/Footer';
import { BlobButton } from './components/AnimatedButtons';
import { Shield, Eye } from 'lucide-react';

export default function App() {
  // Persistence keys (v2 seeds full 2-day competition data across all modules)
  const STORAGE_KEY_SWIMMERS = 'swimcontrol_swimmers_full_v2';
  const STORAGE_KEY_CONFIG = 'swimcontrol_config_v1';
  const STORAGE_KEY_GITS = 'swimcontrol_gits_full_v2';
  const STORAGE_KEY_INVENTORY = 'swimcontrol_inventory_v1';
  const STORAGE_KEY_INSPECTION = 'swimcontrol_inspection_v1';
  const STORAGE_KEY_SESSION = 'swimcontrol_session_user_v1';
  const STORAGE_KEY_USERS = 'swimcontrol_users_v1';
  const STORAGE_KEY_RECEPTION = 'swimcontrol_reception_full_v2';
  const STORAGE_KEY_TICKETS = 'swimcontrol_tickets_full_v2';
  const STORAGE_KEY_EQUIPMENT = 'swimcontrol_equipment_v1';
  const STORAGE_KEY_ORDERS = 'swimcontrol_orders_v1';
  const STORAGE_KEY_PAST_COMPETITIONS = 'swimcontrol_past_competitions_v1';
  const STORAGE_KEY_DISCARDED = 'swimcontrol_discarded_inventory_v1';
  const STORAGE_KEY_ATHLETE_HISTORY = 'swimcontrol_athletes_history_full_v2';
  const STORAGE_KEY_ACTIVE_GIT = 'swimcontrol_active_git_id_v1';
  const STORAGE_KEY_LIVE_CHANGE = 'swimcontrol_live_lane_change_v1';

  const initialFullSeedRef = React.useRef<ReturnType<typeof buildCompleteTwoDayCompetitionData> | null>(null);
  const getInitialFullSeed = () => {
    if (!initialFullSeedRef.current) {
      initialFullSeedRef.current = buildCompleteTwoDayCompetitionData(true);
    }
    return initialFullSeedRef.current;
  };

  // State: Users (migrated automatically to salted PBKDF2 hashes + Super Usuario/admin1 seed sync)
  const [users, setUsers] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USERS);
      if (saved) {
        const parsed = JSON.parse(saved) as UserAccount[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return syncAndMigrateSeedUsers(parsed, INITIAL_USERS).users;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_USERS;
  });

  // Security: Migrate legacy plaintext user records to salted PBKDF2 hashes, promote admin -> superadmin, inject missing seed accounts (admin1), and clear legacy session tokens
  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEY_SESSION);
    } catch {
      // ignore storage errors
    }

    let cancelled = false;
    const migrateUsersToHashed = async () => {
      let savedList: UserAccount[] | null = null;
      try {
        const rawSaved = localStorage.getItem(STORAGE_KEY_USERS);
        if (rawSaved) {
          const parsed = JSON.parse(rawSaved) as UserAccount[];
          if (Array.isArray(parsed) && parsed.length > 0) savedList = parsed;
        }
      } catch {
        // ignore parse errors
      }

      const baseList = savedList || users;
      const { users: syncedUsers, changed: seedChanged } = syncAndMigrateSeedUsers(
        baseList,
        INITIAL_USERS
      );
      const needsHashMigration = syncedUsers.some((u) => !u.passwordHash || Boolean(u.password));
      if (!needsHashMigration && !seedChanged) return;

      const hashedUsers = await Promise.all(
        syncedUsers.map(async (u) => {
          if (u.passwordHash && u.passwordSalt) {
            const { password: _unused, ...cleanUser } = u;
            return cleanUser;
          }
          if (u.password) {
            const { hash, salt, iterations } = await hashPasswordWithSalt(u.password);
            const { password: _unused, ...cleanUser } = u;
            return {
              ...cleanUser,
              passwordHash: hash,
              passwordSalt: salt,
              passwordIterations: iterations,
            };
          }
          const seedRecord = INITIAL_USERS.find((init) => init.username === u.username);
          const { password: _unused, ...cleanUser } = u;
          return {
            ...cleanUser,
            passwordHash: seedRecord?.passwordHash,
            passwordSalt: seedRecord?.passwordSalt,
            passwordIterations: seedRecord?.passwordIterations || PBKDF2_ITERATIONS,
          };
        })
      );

      if (!cancelled) {
        setUsers(hashedUsers);
        try {
          localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(hashedUsers));
        } catch (e) {
          console.error(e);
        }
      }
    };

    migrateUsersToHashed();
    return () => {
      cancelled = true;
    };
  }, []);

  // State: In-memory authenticated session user (never persisted in localStorage)
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isGuestPreview, setIsGuestPreview] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => loadStoredThemeMode());
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string>('');
  const lastActivityRef = React.useRef<number>(Date.now());

  useEffect(() => {
    applyThemeToDocument(theme);
    saveThemeMode(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => toggleThemeMode(prev));
  };

  // Isolated ephemeral sandbox state for Vista Previa (strictly zero real data, never saved to localStorage)
  const [sandboxSwimmers, setSandboxSwimmers] = useState<Swimmer[]>([]);
  const [sandboxGits, setSandboxGits] = useState<GIT[]>([]);
  const [sandboxActiveGitId, setSandboxActiveGitId] = useState<string>('');
  const [sandboxLiveChange, setSandboxLiveChange] = useState<LiveLaneChangeNotice | null>(null);
  const [sandboxReception, setSandboxReception] = useState<ReceptionRecord[]>([]);
  const [sandboxTickets, setSandboxTickets] = useState<AudienceTicket[]>([]);
  const [sandboxInventory, setSandboxInventory] = useState<InventoryItem[]>([]);
  const [sandboxDiscarded, setSandboxDiscarded] = useState<DiscardedItem[]>([]);
  const [sandboxPastCompetitions, setSandboxPastCompetitions] = useState<PastCompetition[]>([]);
  const [sandboxEquipment, setSandboxEquipment] = useState<MaintenanceEquipment[]>([]);
  const [sandboxOrders, setSandboxOrders] = useState<MaintenanceWorkOrder[]>([]);
  const [sandboxInspection, setSandboxInspection] = useState<PoolInspectionReport>({
    id: 'preview-inspection',
    date: new Date().toISOString().split('T')[0],
    poolName: 'Alberca de Prueba (6 Carriles)',
    inspectorName: 'Vista Previa',
    inspectorRole: 'Modo Demostración',
    competitionReady: true,
    waterTemp: '—',
    waterPh: '—',
    chlorinePpm: '—',
    items: [],
    observations: '',
  });

  // Security: Progressive brute-force rate limiter per username (persisted across reloads in sessionStorage)
  const loginThrottleRef = React.useRef<Map<string, ThrottleEntry>>(loadThrottleStore());

  // State: Administrator Preview Mode (Allows previewing other roles without losing admin session)
  const [previewUser, setPreviewUser] = useState<UserAccount | null>(null);

  // State: Swimmers (Populated with complete 2-day competition roster: 51 competitors + 25 professors)
  const [swimmers, setSwimmers] = useState<Swimmer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SWIMMERS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return getInitialFullSeed().swimmers;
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

  // State: Generated GITs (Full Day 1 + Day 2 heats with attendance, official times & podium ranks)
  const [gits, setGits] = useState<GIT[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_GITS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return getInitialFullSeed().gits;
  });

  // State: Global synchronized Active GIT (Strict sequential rule: starts at GIT 1 for all roles)
  const [activeMeetGitId, setActiveMeetGitId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVE_GIT);
      if (saved) return saved;
    } catch (e) {
      console.error(e);
    }
    return '';
  });

  // State: Live lane/GIT reassignment notification synced to Chronos & Series
  const [liveLaneChange, setLiveLaneChange] = useState<LiveLaneChangeNotice | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LIVE_CHANGE);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return null;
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

  // State: Reception Records (Complete check-ins, kits, waivers & credentials)
  const [receptionRecords, setReceptionRecords] = useState<ReceptionRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RECEPTION);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return getInitialFullSeed().receptionRecords;
  });

  // State: Audience Tickets (Day 1, Day 2 & full-pass tickets)
  const [audienceTickets, setAudienceTickets] = useState<AudienceTicket[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TICKETS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return getInitialFullSeed().audienceTickets;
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
    return getInitialFullSeed().athleteHistory;
  });

  // State: Special styles catalog
  const [specialStyles, setSpecialStyles] = useState(INITIAL_SPECIAL_STYLES);

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Scroll cleanly to top when switching views or authentication state
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab, currentUser?.username]);

  // Security: Automatic inactivity session lock (15 minutes)
  useEffect(() => {
    if (!currentUser) return;
    lastActivityRef.current = Date.now();

    const refreshActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, refreshActivity, { passive: true }));

    const intervalId = window.setInterval(() => {
      if (isSessionExpired(lastActivityRef.current, Date.now(), SESSION_IDLE_TIMEOUT_MS)) {
        setCurrentUser(null);
        setPreviewUser(null);
        setSessionExpiredNotice(
          'Tu sesión se cerró automáticamente tras 15 minutos de inactividad por protocolo de seguridad.'
        );
      }
    }, 30_000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, refreshActivity));
      window.clearInterval(intervalId);
    };
  }, [currentUser]);

  // Handle Login (session kept strictly in React memory; never persists credentials to localStorage)
  const handleLoginSuccess = (user: UserAccount) => {
    const {
      password: _p,
      passwordHash: _h,
      passwordSalt: _s,
      passwordIterations: _i,
      ...safeSessionUser
    } = user;
    setSessionExpiredNotice('');
    lastActivityRef.current = Date.now();
    setCurrentUser(safeSessionUser);
    // Set appropriate initial tab per role
    if (isAdminRole(user.role)) setActiveTab('dashboard');
    else if (user.role === 'oficina') setActiveTab('asistencia');
    else if (user.role === 'recepcion') setActiveTab('recepcion');
    else if (user.role === 'mantenimiento') setActiveTab('mantenimiento');
    else if (user.role === 'microfono') setActiveTab('microfono');
    else if (user.role.startsWith('crono')) setActiveTab('cronos');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Authenticate user against PBKDF2 salted hash with progressive brute-force lockout protection
  const handleAuthenticate = async (
    rawUsername: string,
    rawPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanUsername = rawUsername.trim().toLowerCase();
    if (!cleanUsername || !rawPassword) {
      return { ok: false, error: 'Ingresa tu usuario y contraseña.' };
    }

    const throttle = checkLoginThrottle(loginThrottleRef.current, cleanUsername);
    if (!throttle.allowed) {
      return {
        ok: false,
        error: `Demasiados intentos fallidos. Espera ${throttle.retryAfterSec} segundos antes de intentar nuevamente.`,
      };
    }

    const found = users.find((u) => u.username.toLowerCase() === cleanUsername);
    let verified = false;

    if (found && found.passwordHash && found.passwordSalt) {
      verified = await verifyPasswordHash(
        rawPassword,
        found.passwordHash,
        found.passwordSalt,
        found.passwordIterations
      );
    }

    if (!found || !verified) {
      const failResult = recordLoginFailure(loginThrottleRef.current, cleanUsername);
      if (failResult.locked) {
        return {
          ok: false,
          error: `Acceso bloqueado temporalmente (${failResult.retryAfterSec}s) por múltiples intentos fallidos.`,
        };
      }
      return {
        ok: false,
        error: `Credenciales incorrectas. Te quedan ${failResult.remainingAttempts} intento(s).`,
      };
    }

    // Transparently upgrade legacy 100k PBKDF2 hashes to 150k on successful login
    if ((found.passwordIterations || 0) < PBKDF2_ITERATIONS) {
      const { hash, salt, iterations } = await hashPasswordWithSalt(rawPassword);
      const upgradedUsers = users.map((u) => {
        if (u.username !== found.username) return u;
        const { password: _unused, ...cleanUser } = u;
        return { ...cleanUser, passwordHash: hash, passwordSalt: salt, passwordIterations: iterations };
      });
      setUsers(upgradedUsers);
      try {
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(upgradedUsers));
      } catch (e) {
        console.error(e);
      }
    }

    clearLoginFailures(loginThrottleRef.current, cleanUsername);
    handleLoginSuccess(found);
    return { ok: true };
  };

  // Handle Enter / Exit Guest Preview Sandbox (strictly isolated, zero real data)
  const handleEnterGuestPreview = () => {
    setSandboxSwimmers([]);
    setSandboxGits([]);
    setSandboxReception([]);
    setSandboxTickets([]);
    setSandboxInventory([]);
    setSandboxDiscarded([]);
    setSandboxPastCompetitions([]);
    setSandboxEquipment([]);
    setSandboxOrders([]);
    setSandboxInspection({
      id: 'preview-inspection',
      date: new Date().toISOString().split('T')[0],
      poolName: 'Alberca de Prueba (6 Carriles)',
      inspectorName: 'Vista Previa',
      inspectorRole: 'Modo Demostración',
      competitionReady: true,
      waterTemp: '—',
      waterPh: '—',
      chlorinePpm: '—',
      items: [],
      observations: '',
    });
    setActiveTab('dashboard');
    setIsGuestPreview(true);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleExitGuestPreview = () => {
    setIsGuestPreview(false);
    setSandboxSwimmers([]);
    setSandboxGits([]);
    setSandboxReception([]);
    setSandboxTickets([]);
    setSandboxInventory([]);
    setSandboxDiscarded([]);
    setSandboxPastCompetitions([]);
    setSandboxEquipment([]);
    setSandboxOrders([]);
    setActiveTab('dashboard');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    setPreviewUser(null);
    setIsGuestPreview(false);
    setSessionExpiredNotice('');
    try {
      localStorage.removeItem(STORAGE_KEY_SESSION);
    } catch (e) {
      console.error(e);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Handle Preview User selection (Super Usuario / Administrator - prevents privilege escalation)
  const handleSelectPreviewUser = (user: UserAccount | null) => {
    if (!isAdminRole(currentUser?.role)) return;
    if (
      !user ||
      user.username === currentUser!.username ||
      isSuperAdminRole(user.role) ||
      (!isSuperAdminRole(currentUser?.role) && isAdminRole(user.role))
    ) {
      setPreviewUser(null);
      setActiveTab('dashboard');
      return;
    }
    setPreviewUser(user);
    // Set appropriate initial tab for the previewed role
    if (user.role === 'admin') setActiveTab('dashboard');
    else if (user.role === 'oficina') setActiveTab('asistencia');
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
    setActiveMeetGitId((prev) => resolveActiveGitId(gits, prev));
  }, [gits]);

  useEffect(() => {
    if (!activeMeetGitId) return;
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE_GIT, activeMeetGitId);
    } catch (e) {
      console.error(e);
    }
  }, [activeMeetGitId]);

  useEffect(() => {
    try {
      if (liveLaneChange) {
        localStorage.setItem(STORAGE_KEY_LIVE_CHANGE, JSON.stringify(liveLaneChange));
      } else {
        localStorage.removeItem(STORAGE_KEY_LIVE_CHANGE);
      }
    } catch (e) {
      console.error(e);
    }
  }, [liveLaneChange]);

  // Cross-tab real-time sync so changes in Oficina Mayor / Series immediately update all Crono tabs
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      try {
        if (e.key === STORAGE_KEY_GITS && e.newValue) {
          setGits(JSON.parse(e.newValue));
        } else if (e.key === STORAGE_KEY_ACTIVE_GIT && e.newValue) {
          setActiveMeetGitId(e.newValue);
        } else if (e.key === STORAGE_KEY_LIVE_CHANGE) {
          setLiveLaneChange(e.newValue ? JSON.parse(e.newValue) : null);
        }
      } catch (err) {
        console.error(err);
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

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
    setActiveMeetGitId(resolveActiveGitId(newGits, null));
    setLiveLaneChange(null);
  };

  // Handler: Toggle Special GIT Interleaving
  const handleToggleSpecialInterleaved = (enabled: boolean) => {
    const updatedConfig = { ...config, useSpecialGitInterleaved: enabled };
    setConfig(updatedConfig);
    const { gits: newGits } = generateCompetitionGits(swimmers, enabled);
    setGits(newGits);
    setActiveMeetGitId(resolveActiveGitId(newGits, null));
    setLiveLaneChange(null);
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
    setActiveMeetGitId('');
    setLiveLaneChange(null);
    setReceptionRecords([]);
    setAudienceTickets([]);
    try {
      localStorage.setItem(STORAGE_KEY_SWIMMERS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEY_GITS, JSON.stringify([]));
      localStorage.removeItem(STORAGE_KEY_ACTIVE_GIT);
      localStorage.removeItem(STORAGE_KEY_LIVE_CHANGE);
      localStorage.setItem(STORAGE_KEY_RECEPTION, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
  };

  // Handler: Load complete 2-day competition dataset (76 participants, Day 1 & Day 2 GITs, times, podiums, reception & history)
  const handleLoadDemoCompetitors = () => {
    const fullSeed = buildCompleteTwoDayCompetitionData(config.useSpecialGitInterleaved);
    setSwimmers(fullSeed.swimmers);
    setGits(fullSeed.gits);
    setActiveMeetGitId(resolveActiveGitId(fullSeed.gits, null));
    setLiveLaneChange(null);
    setReceptionRecords(fullSeed.receptionRecords);
    setAudienceTickets(fullSeed.audienceTickets);
    setInspection(fullSeed.inspection);
    setInventory(fullSeed.inventory);
    setEquipment(fullSeed.equipment);
    setOrders(fullSeed.orders);
    setPastCompetitions(fullSeed.pastCompetitions);
    setDiscardedItems(fullSeed.discardedItems);
    setAthleteHistory(fullSeed.athleteHistory);
    try {
      localStorage.setItem(STORAGE_KEY_SWIMMERS, JSON.stringify(fullSeed.swimmers));
      localStorage.setItem(STORAGE_KEY_GITS, JSON.stringify(fullSeed.gits));
      localStorage.setItem(STORAGE_KEY_RECEPTION, JSON.stringify(fullSeed.receptionRecords));
      localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(fullSeed.audienceTickets));
      localStorage.setItem(STORAGE_KEY_ATHLETE_HISTORY, JSON.stringify(fullSeed.athleteHistory));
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

  // Handler: Save Official Time from Chronometer (auto-advances active GIT in strict order when last pending lane finishes)
  const handleSaveOfficialTime = (
    gitId: string,
    laneNumber: number,
    timeStr: string,
    isNS: boolean
  ) => {
    const safeActiveId = resolveActiveGitId(gits, activeMeetGitId);
    const prevTargetGit = gits.find((g) => g.id === gitId);
    const wasIncomplete = prevTargetGit ? !isGitComplete(prevTargetGit) : false;

    const nextGits = gits.map((git) => {
      if (git.id !== gitId) return git;
      const hasValidTime = !isNS && Boolean(timeStr) && timeStr !== '00:00.00';
      const updatedLanes = git.lanes.map((l) => {
        if (l.lane !== laneNumber) return l;
        return {
          ...l,
          officialTime: isNS ? '' : timeStr,
          isNS,
          attendance: isNS ? ('ns' as const) : hasValidTime ? ('presente' as const) : l.attendance,
          updatedAt: new Date().toISOString(),
        };
      });
      return {
        ...git,
        lanes: calculateGitRanks(updatedLanes),
      };
    });

    setGits(nextGits);

    // If the currently active GIT just finished its final pending lane, advance cleanly to the next GIT in strict order
    if (gitId === safeActiveId && wasIncomplete) {
      const updatedActive = nextGits.find((g) => g.id === gitId);
      if (updatedActive && isGitComplete(updatedActive)) {
        const nextId = getNextNonEmptyGitId(nextGits, gitId);
        if (nextId) {
          setActiveMeetGitId(nextId);
        }
      }
    }
  };

  // Handler: Safely move swimmer between GITs or swap lane (auto-deletes emptied GIT & alerts Chronos in real time)
  const handleMoveSwimmer = (
    swimmerId: string,
    sourceGitId: string,
    targetGitId: string,
    targetLane: number
  ) => {
    const res = moveSwimmerBetweenGits(gits, swimmerId, sourceGitId, targetGitId, targetLane);
    if (!res.moved || res.movedLane === null) return;

    setGits(res.gits);
    setActiveMeetGitId((prev) => resolveActiveGitId(res.gits, prev));

    const deletedSuffix = res.sourceBecameEmpty
      ? ` y ${res.sourceGitName} quedó vacío y fue eliminado automáticamente`
      : '';
    setLiveLaneChange({
      id: `move-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      targetGitId,
      targetGitName: res.targetGitName,
      sourceGitName: res.sourceGitName,
      affectedLanes: [res.movedLane],
      message: `${res.movedSwimmerName} fue acomodado de ${res.sourceGitName} a ${res.targetGitName} (Carril ${res.movedLane})${deletedSuffix}. Cronómetro listo para capturar tiempo.`,
    });
  };

  // Handler: 1-click delete & consolidate an entire GIT (e.g. GIT 10) into an earlier GIT (e.g. GIT 9)
  const handleConsolidateGit = (sourceGitId: string, targetGitId: string) => {
    const res = consolidateGitIntoTarget(gits, sourceGitId, targetGitId);
    if (res.movedCount === 0) return;

    setGits(res.gits);
    setActiveMeetGitId((prev) => resolveActiveGitId(res.gits, prev));

    const lanesLabel = res.affectedLanes.map((l) => `C${l}`).join(', ');
    const deletedNote = res.sourceBecameEmpty
      ? `${res.sourceGitName} fue eliminado y renumerado automáticamente.`
      : `Quedaron nadadores en ${res.sourceGitName} por límite de 6 carriles.`;
    setLiveLaneChange({
      id: `consolidate-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      targetGitId,
      targetGitName: res.targetGitName,
      sourceGitName: res.sourceGitName,
      affectedLanes: res.affectedLanes,
      message: `Se reacomodaron ${res.movedCount} nadador(es) de ${res.sourceGitName} hacia ${res.targetGitName} (${lanesLabel}). ${deletedNote} Cronómetros actualizados al instante.`,
    });
  };

  // Handler: Advance strictly from current active GIT to the very next GIT (only if active GIT is complete)
  const handleAdvanceActiveGit = () => {
    const ordered = getOrderedGits(gits);
    const currentId = resolveActiveGitId(ordered, activeMeetGitId);
    const currentGit = ordered.find((g) => g.id === currentId);
    if (!currentGit || !isGitComplete(currentGit)) return;
    const nextId = getNextNonEmptyGitId(ordered, currentId);
    if (nextId) {
      setActiveMeetGitId(nextId);
    }
  };

  // Handler: Reset live meet times and start strictly from GIT 1 so all Cronos capture in order
  const handleStartFreshLiveMeet = () => {
    const cleared = resetMeetTimesForLiveRun(gits);
    setGits(cleared);
    setActiveMeetGitId(resolveActiveGitId(cleared, null));
    setLiveLaneChange({
      id: `fresh-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      targetGitId: resolveActiveGitId(cleared, null),
      targetGitName: getOrderedGits(cleared)[0]?.gitName || 'GIT 1',
      sourceGitName: '',
      affectedLanes: [1, 2, 3, 4, 5, 6],
      message: 'Competencia reiniciada en orden estricto desde GIT 1. Todos los cronómetros están listos en GIT 1.',
    });
  };

  const handleDismissLiveLaneChange = () => {
    setLiveLaneChange(null);
  };

  // Handler: Update User Password (Super Usuario can update any account; Admin can ONLY update its own)
  const handleUpdateUserPassword = async (
    username: string,
    newPass: string,
    currentAdminPassword: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const effectiveActor = previewUser || currentUser;
    if (!currentUser || !isAdminRole(currentUser.role)) {
      return { ok: false, error: 'Solo una cuenta administradora puede actualizar contraseñas.' };
    }
    if (
      !canUpdateTargetPassword(currentUser, username) ||
      !canUpdateTargetPassword(effectiveActor, username)
    ) {
      return {
        ok: false,
        error: 'Solo el Super Usuario puede cambiar la contraseña de las demás cuentas.',
      };
    }
    const adminRecord = users.find((u) => u.username === currentUser.username);
    if (!adminRecord?.passwordHash || !adminRecord?.passwordSalt) {
      return { ok: false, error: 'No se pudo verificar la cuenta actual.' };
    }
    const adminVerified = await verifyPasswordHash(
      currentAdminPassword,
      adminRecord.passwordHash,
      adminRecord.passwordSalt,
      adminRecord.passwordIterations
    );
    if (!adminVerified) {
      return {
        ok: false,
        error: isSuperAdminRole(currentUser.role)
          ? 'La contraseña actual del Super Usuario es incorrecta.'
          : 'Tu contraseña actual de Administrador es incorrecta.',
      };
    }

    const { hash, salt, iterations } = await hashPasswordWithSalt(newPass);
    const updatedUsers = users.map((u) => {
      if (u.username !== username) return u;
      const { password: _unused, ...cleanUser } = u;
      return { ...cleanUser, passwordHash: hash, passwordSalt: salt, passwordIterations: iterations };
    });
    setUsers(updatedUsers);
    try {
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updatedUsers));
    } catch (e) {
      console.error(e);
    }
    return { ok: true };
  };

  // Handler: Add Special Style
  const handleAddSpecialStyle = (name: string, description: string) => {
    const id = name.toLowerCase().replace(/\s+/g, '_');
    setSpecialStyles((prev) => [...prev, { id, name, isSpecial: true, description }]);
  };

  // If no user is logged in and not in Guest Preview Sandbox, show the redesigned landing + login page
  if (!currentUser && !isGuestPreview) {
    return (
      <LoginView
        onAuthenticate={handleAuthenticate}
        onEnterPreview={handleEnterGuestPreview}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        brandName={config.brandName || 'SWIMCONTROL'}
        competitionName={config.name}
        logoUrl={config.logoLogin}
        heroImageUrl={config.heroImageUrl}
        day1Name={config.day1Name}
        day2Name={config.day2Name}
        sessionExpiredNotice={sessionExpiredNotice}
      />
    );
  }

  // Isolated Guest Preview Sandbox Mode (ZERO real data exposed; ephemeral interactive test environment)
  if (!currentUser && isGuestPreview) {
    const guestUser: UserAccount = {
      username: 'vista-previa',
      name: 'Vista Previa (Prueba)',
      role: 'admin',
    };
    const guestTab = activeTab === 'sql' || activeTab === 'config' ? 'dashboard' : activeTab;

    const handleSandboxAddSwimmer = (newSwimmer: Swimmer) => {
      const updated = [newSwimmer, ...sandboxSwimmers];
      setSandboxSwimmers(updated);
      const { gits: nextGits } = generateCompetitionGits(updated, true);
      setSandboxGits(nextGits);
      const isProf = newSwimmer.type === 'profesor';
      const newRec: ReceptionRecord = {
        id: `preview-rec-${newSwimmer.id}`,
        swimmerId: newSwimmer.id,
        swimmerNumber: newSwimmer.number,
        swimmerName: `${newSwimmer.firstName} ${newSwimmer.lastName}`,
        age: newSwimmer.age,
        gender: newSwimmer.gender,
        type: newSwimmer.type,
        braceletCode: isProf ? `PROF-${String(newSwimmer.number).padStart(2, '0')}` : `PRU-${100 + newSwimmer.number}`,
        checkedIn: false,
        kitDelivered: false,
        kitItems: {
          siliconeCap: false,
          credentialsBadge: false,
          poolAccessWristband: false,
          timingChipOrTattoo: false,
        },
        paymentStatus: isProf ? 'exento_profesor' : 'pagado',
        paymentAmount: isProf ? 0 : 450,
        medicalWaiverSigned: true,
        emergencyContactName: 'Prueba',
        emergencyContactPhone: '000-0000',
      };
      setSandboxReception((prev) => [newRec, ...prev]);
    };

    const handleSandboxUpdateSwimmer = (updatedSwimmer: Swimmer) => {
      const updated = sandboxSwimmers.map((s) => (s.id === updatedSwimmer.id ? updatedSwimmer : s));
      setSandboxSwimmers(updated);
      const { gits: nextGits } = generateCompetitionGits(updated, true);
      setSandboxGits(nextGits);
    };

    const handleSandboxDeleteSwimmer = (id: string) => {
      const updated = sandboxSwimmers.filter((s) => s.id !== id);
      setSandboxSwimmers(updated);
      const { gits: nextGits } = generateCompetitionGits(updated, true);
      setSandboxGits(nextGits);
    };

    const handleSandboxAttendance = (gitId: string, swimmerId: string, status: AttendanceStatus) => {
      setSandboxGits((prev) =>
        prev.map((git) =>
          git.id !== gitId
            ? git
            : {
                ...git,
                lanes: git.lanes.map((l) =>
                  l.swimmerId !== swimmerId
                    ? l
                    : { ...l, attendance: status, isNS: status === 'ns', officialTime: status === 'ns' ? '' : l.officialTime }
                ),
              }
        )
      );
    };

    const handleSandboxTime = (gitId: string, laneNumber: number, timeStr: string, isNS: boolean) => {
      setSandboxGits((prev) =>
        prev.map((git) =>
          git.id !== gitId
            ? git
            : {
                ...git,
                lanes: git.lanes.map((l) =>
                  l.lane !== laneNumber
                    ? l
                    : {
                        ...l,
                        officialTime: isNS ? '' : timeStr,
                        isNS,
                        attendance: isNS ? 'ns' : l.attendance === 'ns' ? 'presente' : l.attendance,
                        updatedAt: new Date().toISOString(),
                      }
                ),
              }
        )
      );
    };

    const handleSandboxMove = (swimmerId: string, sourceGitId: string, targetGitId: string, targetLane: number) => {
      const res = moveSwimmerBetweenGits(sandboxGits, swimmerId, sourceGitId, targetGitId, targetLane);
      if (!res.moved || res.movedLane === null) return;
      setSandboxGits(res.gits);
      setSandboxActiveGitId((prev) => resolveActiveGitId(res.gits, prev));
      setSandboxLiveChange({
        id: `sb-move-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        targetGitId,
        targetGitName: res.targetGitName,
        sourceGitName: res.sourceGitName,
        affectedLanes: [res.movedLane],
        message: `${res.movedSwimmerName} movido de ${res.sourceGitName} a ${res.targetGitName} (Carril ${res.movedLane}).`,
      });
    };

    const handleSandboxConsolidate = (sourceGitId: string, targetGitId: string) => {
      const res = consolidateGitIntoTarget(sandboxGits, sourceGitId, targetGitId);
      if (res.movedCount === 0) return;
      setSandboxGits(res.gits);
      setSandboxActiveGitId((prev) => resolveActiveGitId(res.gits, prev));
      setSandboxLiveChange({
        id: `sb-cons-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        targetGitId,
        targetGitName: res.targetGitName,
        sourceGitName: res.sourceGitName,
        affectedLanes: res.affectedLanes,
        message: `${res.sourceGitName} consolidado en ${res.targetGitName}.`,
      });
    };

    const sandboxConfig: CompetitionConfig = {
      ...INITIAL_CONFIG,
      brandName: config.brandName || 'SWIMCONTROL',
      name: 'Competencia de Prueba (Vista Previa)',
      logoMain: config.logoMain,
      logoLogin: config.logoLogin,
    };

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-sky-500 selection:text-slate-950">
        {/* Guest Preview Sandbox Banner */}
        <div
          className={`px-4 py-2 flex flex-wrap items-center justify-between gap-2 border-b sticky top-0 z-50 text-xs sm:text-sm ${
            theme === 'light'
              ? 'bg-[#f0f9ff] text-[#0f172a] border-[#bae6fd]'
              : 'bg-gradient-to-r from-blue-950 via-slate-900 to-sky-950 text-white border-sky-500/40'
          }`}
        >
          <div className="flex items-center gap-2">
            <Eye className={`w-4 h-4 shrink-0 ${theme === 'light' ? 'text-[#0284c7]' : 'text-sky-400'}`} />
            <span className={`font-bold ${theme === 'light' ? 'text-[#0369a1]' : 'text-sky-300'}`}>
              Modo Vista Previa (Prueba)
            </span>
            <span className={`hidden sm:inline ${theme === 'light' ? 'text-[#475569]' : 'text-slate-300'}`}>
              · Entorno vacío sin datos reales. Puedes probar la interfaz; nada se guarda.
            </span>
          </div>
          <BlobButton
            variant="primary"
            type="button"
            onClick={handleExitGuestPreview}
            className="px-4 py-1.5 rounded-full font-semibold text-xs shadow-sm whitespace-nowrap"
          >
            Salir e Iniciar Sesión
          </BlobButton>
        </div>

        <Navbar
          activeTab={guestTab}
          setActiveTab={setActiveTab}
          currentUser={guestUser}
          isGuestPreview={true}
          onLogout={handleExitGuestPreview}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          brandName={config.brandName || 'SWIMCONTROL'}
          competitionName={sandboxConfig.name}
          logoUrl={config.logoMain}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {guestTab === 'dashboard' && (
            <DashboardView
              swimmers={sandboxSwimmers}
              gits={sandboxGits}
              inspection={sandboxInspection}
              inventory={sandboxInventory}
              useSpecialGitInterleaved={true}
              onNavigate={setActiveTab}
              day1Name={sandboxConfig.day1Name}
              day2Name={sandboxConfig.day2Name}
            />
          )}

          {guestTab === 'participantes' && (
            <section id="seccion-participantes" aria-label="Sección de Participantes (Prueba)">
              <ParticipantsView
                swimmers={sandboxSwimmers}
                onAddSwimmer={handleSandboxAddSwimmer}
                onUpdateSwimmer={handleSandboxUpdateSwimmer}
                onDeleteSwimmer={handleSandboxDeleteSwimmer}
                canEdit={true}
                onClearSwimmers={() => {
                  setSandboxSwimmers([]);
                  setSandboxGits([]);
                  setSandboxReception([]);
                }}
                athleteHistory={[]}
              />
            </section>
          )}

          {guestTab === 'recepcion' && (
            <section id="seccion-recepcion" aria-label="Sección de Recepción y Kits (Prueba)">
              <ReceptionView
                records={sandboxReception}
                onUpdateRecord={(rec) => setSandboxReception((prev) => prev.map((r) => (r.id === rec.id ? rec : r)))}
                audienceTickets={sandboxTickets}
                onAddAudienceTicket={(t) => setSandboxTickets((prev) => [t, ...prev])}
                swimmers={sandboxSwimmers}
                canEdit={true}
                onAddSwimmer={handleSandboxAddSwimmer}
                athleteHistory={[]}
              />
            </section>
          )}

          {guestTab === 'series' && (
            <section id="seccion-series" aria-label="Sección de Series y GITs (Prueba)">
              <SeriesView
                gits={sandboxGits}
                useSpecialGitInterleaved={true}
                onToggleSpecialInterleaved={() => {}}
                onRegenerateGits={() => {
                  const next = generateCompetitionGits(sandboxSwimmers, true).gits;
                  setSandboxGits(next);
                  setSandboxActiveGitId(resolveActiveGitId(next, null));
                }}
                onMoveSwimmer={handleSandboxMove}
                onConsolidateGit={handleSandboxConsolidate}
                activeMeetGitId={resolveActiveGitId(sandboxGits, sandboxActiveGitId)}
                liveLaneChange={sandboxLiveChange}
                onDismissLiveLaneChange={() => setSandboxLiveChange(null)}
                canEdit={true}
                swimmers={sandboxSwimmers}
              />
            </section>
          )}

          {guestTab === 'asistencia' && (
            <section id="seccion-asistencia" aria-label="Sección de Asistencia (Prueba)">
              <AttendanceView gits={sandboxGits} onUpdateAttendance={handleSandboxAttendance} canEdit={true} />
            </section>
          )}

          {guestTab === 'cronos' && (
            <section id="seccion-cronos" aria-label="Sección de Cronómetros (Prueba)">
              <ChronometerView
                currentUser={guestUser}
                gits={sandboxGits}
                onSaveOfficialTime={handleSandboxTime}
                canOperateAllLanes={true}
                activeMeetGitId={resolveActiveGitId(sandboxGits, sandboxActiveGitId)}
                onAdvanceActiveGit={() => {
                  const safeId = resolveActiveGitId(sandboxGits, sandboxActiveGitId);
                  const nextId = getNextNonEmptyGitId(sandboxGits, safeId);
                  if (nextId) setSandboxActiveGitId(nextId);
                }}
                onStartFreshLiveMeet={() => {
                  const cleared = resetMeetTimesForLiveRun(sandboxGits);
                  setSandboxGits(cleared);
                  setSandboxActiveGitId(resolveActiveGitId(cleared, null));
                }}
                liveLaneChange={sandboxLiveChange}
                onDismissLiveLaneChange={() => setSandboxLiveChange(null)}
              />
            </section>
          )}

          {guestTab === 'resultados' && (
            <section id="seccion-resultados" aria-label="Sección de Resultados Oficiales (Prueba)">
              <ResultsView gits={sandboxGits} />
            </section>
          )}

          {guestTab === 'microfono' && (
            <section id="seccion-microfono" aria-label="Sección de Micrófono (Prueba)">
              <AnnouncerView
                gits={sandboxGits}
                onSaveOfficialTime={handleSandboxTime}
                activeMeetGitId={resolveActiveGitId(sandboxGits, sandboxActiveGitId)}
              />
            </section>
          )}

          {guestTab === 'reportes' && (
            <section id="seccion-reportes" aria-label="Sección de Programas y Reportes (Prueba)">
              <ProgramReportsView config={sandboxConfig} gits={sandboxGits} />
            </section>
          )}

          {guestTab === 'historial' && (
            <section id="seccion-historial" aria-label="Sección de Historial (Prueba)">
              <HistoryCompetitionsView
                pastCompetitions={sandboxPastCompetitions}
                onArchiveCurrentMeet={(name, type, notes) => {
                  setSandboxPastCompetitions((prev) => [
                    {
                      id: `preview-past-${Date.now()}`,
                      name,
                      date: new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' }),
                      type,
                      poolName: sandboxInspection.poolName,
                      totalParticipants: sandboxSwimmers.length,
                      competitorsCount: sandboxSwimmers.filter((s) => s.type === 'competidor').length,
                      professorsCount: sandboxSwimmers.filter((s) => s.type === 'profesor').length,
                      totalGits: sandboxGits.length,
                      recordedTimesCount: 0,
                      summaryBestTimes: [],
                      notes,
                    },
                    ...prev,
                  ]);
                }}
                onAddPastCompetition={(m) => setSandboxPastCompetitions((prev) => [m, ...prev])}
                currentSwimmers={sandboxSwimmers}
                currentGits={sandboxGits}
                currentMeetName={sandboxConfig.name}
                athleteHistory={[]}
                canEdit={true}
              />
            </section>
          )}

          {guestTab === 'mantenimiento' && (
            <section id="seccion-mantenimiento" aria-label="Sección de Mantenimiento (Prueba)">
              <MaintenanceView
                equipment={sandboxEquipment}
                onUpdateEquipment={setSandboxEquipment}
                orders={sandboxOrders}
                onUpdateOrders={setSandboxOrders}
                canEdit={true}
              />
            </section>
          )}

          {guestTab === 'chequeo' && (
            <section id="seccion-chequeo" aria-label="Sección de Chequeo de Alberca (Prueba)">
              <PoolInspectionView
                inspection={sandboxInspection}
                onUpdateInspection={setSandboxInspection}
                canEdit={true}
              />
            </section>
          )}

          {guestTab === 'inventario' && (
            <section id="seccion-inventario" aria-label="Sección de Inventario (Prueba)">
              <InventoryView
                inventory={sandboxInventory}
                onUpdateInventory={setSandboxInventory}
                discardedItems={sandboxDiscarded}
                onUpdateDiscardedItems={setSandboxDiscarded}
                canEdit={true}
              />
            </section>
          )}
        </main>

        <Footer
          brandName={config.brandName || 'SWIMCONTROL'}
          logoUrl={config.logoMain}
          competitionName={sandboxConfig.name}
          day1Name={sandboxConfig.day1Name}
          day2Name={sandboxConfig.day2Name}
          currentUser={guestUser}
          onNavigateTab={setActiveTab}
        />
      </div>
    );
  }

  // Check if real authenticated session is Super Usuario or Administrator
  const isActualSuperAdmin = isSuperAdminRole(currentUser!.role);
  const isActualAdmin = isAdminRole(currentUser!.role);
  const isPreviewMode = isActualAdmin && previewUser !== null;
  const effectiveUser = isPreviewMode && previewUser ? previewUser : currentUser!;
  const effectiveRole = effectiveUser.role;

  // Permissions check strictly by effective role (only Super Usuario outside preview can manage other passwords)
  const isSuperAdmin = !isPreviewMode && isSuperAdminRole(effectiveRole);
  const isAdmin = isAdminRole(effectiveRole);
  const isOficina = effectiveRole === 'oficina';
  const isRecepcion = effectiveRole === 'recepcion';
  const isMantenimiento = effectiveRole === 'mantenimiento';
  const isMicrofono = effectiveRole === 'microfono';
  const isCrono = effectiveRole.startsWith('crono');

  // Verify tab permission for effective role; fallback if tab is forbidden or disabled
  let effectiveTab = activeTab === 'sql' ? 'dashboard' : activeTab;
  if (isCrono && effectiveTab !== 'cronos' && effectiveTab !== 'resultados') {
    effectiveTab = 'cronos';
  } else if (isMicrofono && effectiveTab !== 'microfono' && effectiveTab !== 'series' && effectiveTab !== 'resultados') {
    effectiveTab = 'microfono';
  } else if (isRecepcion && effectiveTab !== 'recepcion' && effectiveTab !== 'participantes' && effectiveTab !== 'series' && effectiveTab !== 'resultados') {
    effectiveTab = 'recepcion';
  } else if (isMantenimiento && effectiveTab !== 'mantenimiento' && effectiveTab !== 'chequeo' && effectiveTab !== 'inventario') {
    effectiveTab = 'mantenimiento';
  } else if (isOficina && (effectiveTab === 'config' || effectiveTab === 'chequeo' || effectiveTab === 'mantenimiento' || effectiveTab === 'inventario' || effectiveTab === 'cronos' || effectiveTab === 'dashboard')) {
    effectiveTab = 'asistencia';
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-cyan-500 selection:text-slate-950">
      {/* Administrator Preview Mode Compact Floating Card */}
      {isPreviewMode && previewUser && (
        <aside
          aria-label="Modo vista previa de administrador"
          className={`fixed bottom-5 right-5 z-50 print:hidden w-[256px] rounded-2xl p-3.5 border backdrop-blur-md transition-all ${
            theme === 'light'
              ? 'bg-[#ffffff]/95 border-[#cbd5e1] text-[#0f172a] shadow-[0_14px_32px_-10px_rgba(15,23,42,0.18)]'
              : 'bg-[#0b1222]/95 border-[#1e293b] text-[#f8fafc] shadow-[0_16px_36px_-10px_rgba(0,0,0,0.75)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
              <Eye className={`w-3.5 h-3.5 shrink-0 ${theme === 'light' ? 'text-[#d97706]' : 'text-[#fbbf24]'}`} />
              <span className={`text-[10px] font-bold uppercase tracking-wider truncate ${
                theme === 'light' ? 'text-[#b45309]' : 'text-[#fbbf24]'
              }`}>
                {isActualSuperAdmin ? 'Vista Previa Super' : 'Vista Previa Admin'}
              </span>
            </div>
            <span className={`text-[10px] font-medium shrink-0 ${
              theme === 'light' ? 'text-[#059669]' : 'text-[#34d399]'
            }`}>
              ● Activa
            </span>
          </div>

          <div className="mb-3">
            <p className={`text-xs font-bold truncate ${
              theme === 'light' ? 'text-[#0f172a]' : 'text-[#ffffff]'
            }`}>
              {previewUser.name}
            </p>
            <p className={`text-[11px] truncate ${
              theme === 'light' ? 'text-[#64748b]' : 'text-[#94a3b8]'
            }`}>
              Rol: {previewUser.role.toUpperCase()}{previewUser.lane ? ` · Carril ${previewUser.lane}` : ''}
            </p>
          </div>

          <BlobButton
            variant="primary"
            type="button"
            onClick={handleExitPreview}
            className="w-full py-1.5 px-3 rounded-xl text-xs font-semibold shadow-sm"
          >
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span>Volver a Mi Panel</span>
          </BlobButton>
        </aside>
      )}

      {/* Top Navbar */}
      <Navbar
        activeTab={effectiveTab}
        setActiveTab={setActiveTab}
        currentUser={effectiveUser}
        isActualAdmin={isActualAdmin}
        isActualSuperAdmin={isActualSuperAdmin}
        isPreviewMode={isPreviewMode}
        previewUser={previewUser}
        onSelectPreviewUser={handleSelectPreviewUser}
        onExitPreview={handleExitPreview}
        allUsers={isActualAdmin ? users : undefined}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        brandName={config.brandName || 'SWIMCONTROL'}
        competitionName={config.name}
        logoUrl={config.logoMain}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
          <section id="seccion-participantes" aria-label="Sección de Participantes">
            <ParticipantsView
              swimmers={swimmers}
              onAddSwimmer={handleAddSwimmer}
              onUpdateSwimmer={handleUpdateSwimmer}
              onDeleteSwimmer={handleDeleteSwimmer}
              canEdit={isAdmin || isOficina || isRecepcion}
              onClearSwimmers={handleClearCompetitorsAndTimes}
              onLoadDemoSwimmers={handleLoadDemoCompetitors}
              athleteHistory={athleteHistory}
            />
          </section>
        )}

        {effectiveTab === 'recepcion' && (isAdmin || isOficina || isRecepcion) && (
          <section id="seccion-recepcion" aria-label="Sección de Recepción y Kits">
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
          </section>
        )}

        {effectiveTab === 'series' && (isAdmin || isOficina || isMicrofono || isRecepcion) && (
          <section id="seccion-series" aria-label="Sección de Series y GITs">
            <SeriesView
              gits={gits}
              useSpecialGitInterleaved={config.useSpecialGitInterleaved}
              onToggleSpecialInterleaved={handleToggleSpecialInterleaved}
              onRegenerateGits={handleRegenerateGits}
              onMoveSwimmer={handleMoveSwimmer}
              onConsolidateGit={handleConsolidateGit}
              activeMeetGitId={resolveActiveGitId(gits, activeMeetGitId)}
              liveLaneChange={liveLaneChange}
              onDismissLiveLaneChange={handleDismissLiveLaneChange}
              canEdit={isAdmin || isOficina}
              swimmers={swimmers}
            />
          </section>
        )}

        {effectiveTab === 'asistencia' && (isAdmin || isOficina) && (
          <section id="seccion-asistencia" aria-label="Sección de Asistencia">
            <AttendanceView
              gits={gits}
              onUpdateAttendance={handleUpdateAttendance}
              canEdit={isAdmin || isOficina}
            />
          </section>
        )}

        {effectiveTab === 'cronos' && (isAdmin || isCrono) && (
          <section id="seccion-cronos" aria-label="Sección de Cronómetros">
            <ChronometerView
              currentUser={effectiveUser}
              gits={gits}
              onSaveOfficialTime={handleSaveOfficialTime}
              canOperateAllLanes={isAdmin}
              activeMeetGitId={resolveActiveGitId(gits, activeMeetGitId)}
              onAdvanceActiveGit={handleAdvanceActiveGit}
              onStartFreshLiveMeet={handleStartFreshLiveMeet}
              liveLaneChange={liveLaneChange}
              onDismissLiveLaneChange={handleDismissLiveLaneChange}
            />
          </section>
        )}

        {effectiveTab === 'resultados' && (
          <section id="seccion-resultados" aria-label="Sección de Resultados Oficiales">
            <ResultsView gits={gits} />
          </section>
        )}

        {effectiveTab === 'microfono' && (isAdmin || isMicrofono) && (
          <section id="seccion-microfono" aria-label="Sección de Micrófono">
            <AnnouncerView
              gits={gits}
              onSaveOfficialTime={handleSaveOfficialTime}
              activeMeetGitId={resolveActiveGitId(gits, activeMeetGitId)}
            />
          </section>
        )}

        {effectiveTab === 'reportes' && (isAdmin || isOficina) && (
          <section id="seccion-reportes" aria-label="Sección de Programas y Reportes">
            <ProgramReportsView config={config} gits={gits} />
          </section>
        )}

        {effectiveTab === 'historial' && (isAdmin || isOficina) && (
          <section id="seccion-historial" aria-label="Sección de Historial de Competencias">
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
          </section>
        )}

        {effectiveTab === 'mantenimiento' && (isAdmin || isMantenimiento) && (
          <section id="seccion-mantenimiento" aria-label="Sección de Mantenimiento">
            <MaintenanceView
              equipment={equipment}
              onUpdateEquipment={setEquipment}
              orders={orders}
              onUpdateOrders={setOrders}
              canEdit={isAdmin || isMantenimiento}
            />
          </section>
        )}

        {effectiveTab === 'chequeo' && (isAdmin || isMantenimiento) && (
          <section id="seccion-chequeo" aria-label="Sección de Chequeo de Alberca">
            <PoolInspectionView
              inspection={inspection}
              onUpdateInspection={setInspection}
              canEdit={isAdmin || isMantenimiento}
            />
          </section>
        )}

        {effectiveTab === 'inventario' && (isAdmin || isMantenimiento) && (
          <section id="seccion-inventario" aria-label="Sección de Inventario">
            <InventoryView
              inventory={inventory}
              onUpdateInventory={setInventory}
              discardedItems={discardedItems}
              onUpdateDiscardedItems={setDiscardedItems}
              canEdit={isAdmin || isMantenimiento}
            />
          </section>
        )}

        {effectiveTab === 'config' && isAdmin && (
          <section id="seccion-config" aria-label="Sección de Configuración">
            <ConfigView
              config={config}
              onUpdateConfig={setConfig}
              users={users}
              currentUser={effectiveUser}
              canManageOtherPasswords={isSuperAdmin}
              onUpdateUserPassword={handleUpdateUserPassword}
              canEdit={isAdmin}
              specialStyles={specialStyles}
              onAddSpecialStyle={handleAddSpecialStyle}
              onClearSwimmers={handleClearCompetitorsAndTimes}
              onLoadDemoSwimmers={handleLoadDemoCompetitors}
            />
          </section>
        )}
      </main>

      {/* Semantic Footer with 6 Lanes Status, Schedule and Navigation */}
      <Footer
        brandName={config.brandName || 'SWIMCONTROL'}
        logoUrl={config.logoMain}
        competitionName={config.name}
        day1Name={config.day1Name}
        day2Name={config.day2Name}
        currentUser={effectiveUser}
        onNavigateTab={setActiveTab}
      />
    </div>
  );
}
