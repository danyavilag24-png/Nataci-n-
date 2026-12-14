export type ParticipantType = 'competidor' | 'profesor';
export type Gender = 'mujer' | 'hombre' | 'mixto';
export type AttendanceStatus = 'pendiente' | 'presente' | 'ns';

export type UserRole = 
  | 'superadmin'
  | 'admin' 
  | 'oficina' 
  | 'microfono' 
  | 'recepcion' 
  | 'mantenimiento' 
  | 'crono1' 
  | 'crono2' 
  | 'crono3' 
  | 'crono4' 
  | 'crono5' 
  | 'crono6';

export interface UserAccount {
  username: string;
  name: string;
  role: UserRole;
  lane?: number; // 1 to 6 for crono1..crono6
  password?: string;
  passwordHash?: string;
  passwordSalt?: string;
  passwordIterations?: number;
}

export interface SwimmerStyleEntry {
  styleId: string;
  styleName: string;
  isSpecial: boolean;
  entryTime: string; // "00:00.00"
}

export interface Swimmer {
  id: string;
  number: number;
  firstName: string;
  lastName: string;
  age: number;
  gender: 'mujer' | 'hombre';
  type: ParticipantType; // 'competidor' | 'profesor' (profesores shown in strong dark blue)
  styles: SwimmerStyleEntry[];
  notes?: string;
}

export interface CompetitionConfig {
  brandName?: string;
  name: string;
  day1Date: string;
  day2Date: string;
  day1Name: string;
  day2Name: string;
  poolName: string;
  poolLengthMeters: number;
  lanesCount: number; // strictly 6
  useSpecialGitInterleaved: boolean;
  logoLogin: string;
  logoMain: string;
  heroImageUrl?: string;
}

export interface SwimEvent {
  id: string;
  day: 1 | 2;
  order: number;
  styleId: string;
  styleName: string;
  isSpecial: boolean;
  distance: string; // e.g. "25m", "50m", "100m"
  gender: Gender;
  ageMin: number;
  ageMax: number;
  startTime: string; // e.g. "09:00"
}

export interface GitLaneAssignment {
  lane: number; // 1 to 6
  swimmerId: string;
  swimmerName: string;
  swimmerType: ParticipantType;
  age: number;
  gender: 'mujer' | 'hombre';
  entryTime: string;
  attendance: AttendanceStatus;
  officialTime: string; // "00:00.00" or empty
  isNS: boolean;
  rank?: number | null; // calculated within the GIT or event
  updatedAt?: string;
}

export interface GIT {
  id: string;
  eventId: string;
  gitNumber: number; // e.g. 1, 2, ...
  gitName: string; // e.g. "GIT 1"
  styleName: string;
  isSpecial: boolean;
  day: 1 | 2;
  gender: Gender;
  ageRange: string;
  categoryName?: string; // e.g. "Infantil (9 a 12 años)"
  sequenceStep?: string; // e.g. "KIT Especial (Perrito)", "Crol Libre", "KIT Especial (Patada)", "Dorso", etc.
  lanes: GitLaneAssignment[]; // up to 6 lanes
}

export interface PoolInspectionItem {
  id: string;
  category: 'Agua y Temperatura' | 'Carriles y Señalética' | 'Bloques y Salidas' | 'Electrónica y Cronometraje' | 'Seguridad y Primeros Auxilios';
  parameter: string;
  requiredStandard: string;
  measuredValue: string;
  status: 'conforme' | 'observacion' | 'no_conforme';
  notes: string;
}

export interface PoolInspectionReport {
  id: string;
  date: string;
  poolName: string;
  inspectorName: string;
  inspectorRole: string;
  competitionReady: boolean;
  waterTemp: string; // e.g. "26.5 °C"
  waterPh: string; // e.g. "7.4"
  chlorinePpm: string; // e.g. "1.8 ppm"
  items: PoolInspectionItem[];
  observations: string;
}

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: 'Cronometraje y Equipo' | 'Seguridad y Señalización' | 'Premiación' | 'Químicos y Mantenimiento' | 'Tienda de Natación';
  stock: number;
  minStock: number;
  unit: string;
  unitPrice: number;
  location: string;
  lastUpdated: string;
}

export interface InventoryMovement {
  id: string;
  itemId: string;
  itemName: string;
  type: 'entrada' | 'salida' | 'ajuste';
  quantity: number;
  date: string;
  responsible: string;
  reason: string;
}

// ====================================================================
// RECEPCIÓN, CHECK-IN, ACREDITACIÓN Y TAQUILLA DE COMPETENCIA
// ====================================================================

export interface ReceptionRecord {
  id: string;
  swimmerId: string;
  swimmerName: string;
  swimmerNumber: number;
  type: ParticipantType; // 'competidor' | 'profesor' (profesor in strong dark blue)
  age: number;
  gender: 'mujer' | 'hombre';
  checkedIn: boolean;
  checkedInAt?: string;
  kitDelivered: boolean;
  kitDeliveredAt?: string;
  kitItems: {
    siliconeCap: boolean;
    credentialsBadge: boolean;
    poolAccessWristband: boolean;
    timingChipOrTattoo: boolean;
  };
  paymentStatus: 'pagado' | 'pendiente' | 'exento_profesor';
  paymentAmount: number;
  paymentMethod?: 'efectivo' | 'tarjeta' | 'transferencia' | 'exento';
  paymentFolio?: string;
  medicalWaiverSigned: boolean;
  medicalWaiverDate?: string;
  braceletCode: string; // e.g. "AZ-1049"
  emergencyContactName: string;
  emergencyContactPhone: string;
  notes?: string;
}

export interface AudienceTicket {
  id: string;
  folio: string;
  buyerName: string;
  ticketType: 'dia1' | 'dia2' | 'pase_completo';
  price: number;
  quantity: number;
  total: number;
  paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia';
  date: string;
  time: string;
  wristbandColor: string;
  notes?: string;
}

// ====================================================================
// MANTENIMIENTO TÉCNICO DE FOSA, CALDERAS, BOMBAS Y EQUIPO
// ====================================================================

export interface MaintenanceEquipment {
  id: string;
  code: string;
  name: string;
  category: 
    | 'Bombeo y Recirculación' 
    | 'Filtración y Lecho Filtrante' 
    | 'Caldera y Climatización' 
    | 'Químicos y Dosificación' 
    | 'Carriles y Fosa de 6 Carriles' 
    | 'Iluminación y Eléctrico';
  brandModel: string;
  location: string;
  status: 'optimo' | 'en_servicio' | 'atencion_requerida' | 'fuera_de_servicio';
  operationalMetric: string; // e.g. "Presión: 2.1 bar", "Temp: 26.6 °C", "Flujo: 85 m³/h"
  lastMaintenance: string;
  nextMaintenance: string;
  hoursRun: number;
  notes: string;
}

export interface MaintenanceWorkOrder {
  id: string;
  folio: string;
  equipmentId?: string;
  equipmentName: string;
  title: string;
  type: 'preventivo' | 'correctivo' | 'urgente' | 'rutinario';
  priority: 'baja' | 'media' | 'alta' | 'critica';
  technician: string;
  date: string;
  estimatedCost: number;
  status: 'pendiente' | 'en_proceso' | 'completado' | 'cancelado';
  description: string;
  resolutionNotes?: string;
  completedAt?: string;
}

// ====================================================================
// HISTORIAL DE COMPETENCIAS Y CHEQUEOS ANTERIORES
// ====================================================================

export interface HistoricalSwimmerRecord {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  age: number;
  gender: 'mujer' | 'hombre';
  type: ParticipantType;
  lastMeetName?: string;
  lastMeetDate?: string;
  bestTimes: { [styleId: string]: string }; // styleId -> "00:29.40"
  history: Array<{
    meetId: string;
    meetName: string;
    date: string;
    styleId: string;
    styleName: string;
    officialTime: string;
    rank?: number | null;
  }>;
}

export interface PastCompetition {
  id: string;
  name: string;
  type: 'competencia' | 'chequeo';
  date: string;
  day1Date?: string;
  day2Date?: string;
  poolName: string;
  totalParticipants: number;
  competitorsCount?: number;
  professorsCount: number;
  totalGits: number;
  recordedTimesCount: number;
  summaryBestTimes: Array<{
    styleName: string;
    swimmerName: string;
    time: string;
    category?: string;
  }>;
  swimmersSnapshot?: Swimmer[];
  gitsSnapshot?: GIT[];
  notes?: string;
}

// ====================================================================
// ARTÍCULOS QUE YA NO SIRVEN (BAJAS, DESECHO Y MERMA)
// ====================================================================

export interface DiscardedItem {
  id: string;
  itemId?: string;
  itemCode?: string;
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  reason: 'Roto / Dañado' | 'Deteriorado por Cloro / Químicos' | 'Vencido / Caducado' | 'Falla Electrónica Inservible' | 'Extraviado / Merma' | 'Otro';
  date: string;
  responsible: string;
  lossValue: number;
  notes?: string;
}
