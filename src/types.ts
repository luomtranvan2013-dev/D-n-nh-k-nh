export type UserRole = 'owner' | 'manager' | 'viewer';

export type GrowthStage = 'seedling' | 'vegetative' | 'flowering' | 'fruiting' | 'harvesting';

export interface PlantProfile {
  id: string;
  name: string;
  scientificName?: string;
  variety: string;
  stage: GrowthStage;
  minSoilMoisture: number; // % e.g. 45
  targetSoilMoisture: number; // % e.g. 65
  maxSoilMoisture: number; // % e.g. 80
  idealTempMin: number; // °C e.g. 20
  idealTempMax: number; // °C e.g. 30
  idealHumidityMin: number; // % e.g. 60
  idealHumidityMax: number; // % e.g. 80
  baseWaterMl: number; // ml per watering event (e.g. 250)
  minRestMinutes: number; // Min wait between waterings (e.g. 120 mins)
  recommendedWateringsPerDay: number;
  fertilizerPlan?: string;
  notes?: string;
  // National Agricultural Standard Fields
  nationalStandardRef?: string; // e.g. "TCVN 11892-1:2017 & TT Khuyến Nông Quốc Gia"
  targetVpdMin?: number; // kPa (e.g. 0.8)
  targetVpdMax?: number; // kPa (e.g. 1.2)
  idealEc?: string; // mS/cm (e.g. "1.8 - 2.4 mS/cm")
  idealPh?: string; // e.g. "5.8 - 6.5"
  cycleDays?: number; // e.g. 75-90 ngày
  diseaseResistance?: string[];
  lastNationalAudit?: {
    auditedAt: string;
    healthScore: number; // 0..100
    status: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
    summary: string;
    recommendation: string;
    standardRef: string;
  };
}

export interface NationalCropLookupResult {
  name: string;
  scientificName: string;
  variety: string;
  stage: GrowthStage;
  minSoilMoisture: number;
  targetSoilMoisture: number;
  maxSoilMoisture: number;
  idealTempMin: number;
  idealTempMax: number;
  idealHumidityMin: number;
  idealHumidityMax: number;
  targetVpdMin: number;
  targetVpdMax: number;
  baseWaterMl: number;
  recommendedWateringsPerDay: number;
  minRestMinutes: number;
  fertilizerPlan: string;
  idealEc: string;
  idealPh: string;
  cycleDays: number;
  nationalStandardRef: string;
  agronomicHighlights: string[];
  keyPestsAndDiseases: string[];
  cultivationMethod: string;
}

export interface NationalPlantAuditResult {
  plantName: string;
  zoneName: string;
  healthScore: number; // 0..100
  complianceStatus: 'DAT_CHUAN' | 'CAN_HIEU_CHINH' | 'CANH_BAO_NGUY_CO';
  growthEvaluation: string;
  metricsComparison: {
    metric: string;
    actual: string;
    standard: string;
    status: 'OPTIMAL' | 'SLIGHT_DEV' | 'CRITICAL';
    evaluation: string;
  }[];
  nationalStandardRef: string;
  immediateInterventions: string[];
  longTermAdvice: string;
  auditedAt: string;
}

export interface Zone {
  id: string;
  name: string;
  description: string;
  plantProfileId: string;
  potCount: number; // number of pots or sq meters
  valvePin: number;
  soilMoisture: number; // current %
  soilTemp: number; // °C
  lastWateredTime: string; // ISO string
  isWatering: boolean;
  status: 'optimal' | 'dry' | 'wet' | 'warning';
  mode?: 'AUTO' | 'MANUAL' | 'OFF';
}

export type DeviceMode = 'AUTO' | 'MANUAL';
export type DeviceState = 'ON' | 'OFF' | boolean;

export interface ActuatorDevice {
  id: string;
  name: string;
  type: 'pump' | 'valve' | 'fan' | 'mist' | 'light' | 'shading' | 'nutrientA' | 'nutrientB' | 'fertilizer' | 'PUMP' | 'VALVE' | 'FAN' | 'MIST' | 'LIGHT' | 'NUTRIENT';
  mode: DeviceMode;
  state: boolean;
  manualTimerEnd?: number | null; // timestamp when to auto shut off or return to AUTO
  autoRevertToAutoMinutes?: number; // default 30 mins
  maxRuntimeSeconds: number; // Failsafe cutoff
  currentRuntimeSeconds?: number;
  zoneId?: string;
  isLocked?: boolean;
}

export interface PulseState {
  active: boolean;
  zoneId: string | null;
  totalVolumeMl: number;
  deliveredVolumeMl: number;
  currentPulse: number;
  totalPulses: number;
  phase: 'IDLE' | 'PULSING' | 'SOAKING';
  secondsLeftInPhase: number;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  type: 'IRRIGATION' | 'SCHEDULE' | 'ACTUATOR' | 'FAILSAFE' | 'ALERT' | 'SYSTEM';
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  waterAmountMl?: number;
}

export interface SystemAlert {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  resolved?: boolean;
}

export type PestRiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export interface PestThreat {
  id: string;
  name: string;
  scientificName: string;
  targetHost: string;
  riskLevel: PestRiskLevel;
  riskScore: number; // 0 to 100%
  category: 'FUNGAL' | 'BACTERIAL' | 'INSECT' | 'PHYSIOLOGICAL';
  favorableConditions: string;
  currentMatchReason: string;
  symptoms: string[];
  preventiveActions: string[];
  organicRemedy: string;
  actuatorIntervention?: {
    action: 'FAN_ON' | 'MIST_OFF' | 'DELAY_WATERING' | 'MIST_PULSE' | 'DEHUMIDIFY';
    description: string;
  };
}

export interface AiPestAnalysisResult {
  overallRiskLevel: PestRiskLevel;
  overallRiskScore: number;
  vpdKpa: number; // Vapor Pressure Deficit in kPa
  dewPoint: number; // Dew Point in °C
  condensationRisk: boolean;
  summary: string;
  threats: PestThreat[];
  automatedMitigationStatus: string;
  timestamp: string;
}

export type ActionType = 
  | 'WATER'
  | 'NUTRIENT_A'
  | 'NUTRIENT_B'
  | 'MIST'
  | 'FAN'
  | 'LIGHT'
  | 'CHECK_ONLY';

export interface ScheduleAction {
  id: string;
  dayIndex: number; // 0 to 6 (Day 1 to Day 7)
  time: string; // "06:00"
  type: ActionType;
  zoneId: string;
  targetVolumeMl?: number;
  durationSeconds?: number;
  onlyIfSoilMoistureBelow?: number; // e.g. 60%
  stopWhenSoilMoistureAbove?: number; // e.g. 68%
  maxRuntimeSeconds: number; // safety cutoff (e.g. 60s)
  enabled: boolean;
  description?: string;
}

export interface DaySchedule {
  dayIndex: number; // 0..6
  dayLabel: string; // "Thứ Hai (Ngày 1)"
  actions: ScheduleAction[];
}

export type ScheduleRepeatMode = 'INFINITE' | 'FIXED_WEEKS' | 'ODD_EVEN_WEEKS' | 'CUSTOM_DAYS';

export interface ScheduleRepeatConfig {
  enabled: boolean;
  mode: ScheduleRepeatMode;
  totalWeeks: number; // e.g. 4, 8, 12 weeks
  currentWeek: number; // e.g. 1
  startDayIndex: number; // 0..6 (Day to start cycle from)
  completedCycles: number; // Count of completed 7-day cycles
  skipOnHighMoistureOrRain: boolean; // Auto-skip if rain/humidity > 85%
  autoWeatherCompensation: boolean; // Auto +15% water on hot days
  selectedActiveDays: number[]; // e.g. [0,1,2,3,4,5,6] or [0,2,4,6]
  oddWeekFactor: number; // 1.0 (100%)
  evenWeekFactor: number; // 0.85 (85% for lower water weeks)
  lastCycleCompletionDate?: string;
}

export interface RuleCondition {
  sensor: 'soilMoisture' | 'airTemp' | 'airHumidity' | 'waterTank' | 'lightLux' | 'soilTemp' | 'co2';
  operator: '<' | '<=' | '>' | '>=' | '==';
  value: number;
}

export interface CustomRule {
  id: string;
  name: string;
  zoneId: string;
  conditions: RuleCondition[];
  logic: 'AND' | 'OR';
  actionType: ActionType;
  actionParam: number; // ml or seconds
  enabled: boolean;
  priority: number;
}

export interface SensorData {
  airTemp: number; // °C
  airHumidity: number; // %
  soilMoisture: number; // %
  soilTemp: number; // °C
  waterTankLevel: number; // % (0-100)
  lightLux: number; // lux
  co2Ppm: number; // ppm
  waterFlowRate: number; // ml/s
  waterFlowRateLpm?: number; // Liters per minute
  flowVolumeToday: number; // ml
  sensorFault: boolean;
  lastHeartbeat: string;
}

// ----------------------------------------------------
// 1. CROP BATCH / SEASON LOGS (Nhật ký cây trồng / mùa vụ)
// ----------------------------------------------------
export interface CareLogEntry {
  id: string;
  timestamp: string;
  type: 'WATER' | 'FERTILIZE' | 'PRUNE' | 'PEST_TREATMENT' | 'NOTE' | 'STAGE_CHANGE' | 'HARVEST';
  title: string;
  description: string;
  performer: string;
  waterAmountMl?: number;
  nutrientFormula?: string;
  photoUrl?: string;
}

export interface CropBatch {
  id: string;
  batchCode: string; // e.g. "LOT-2026-TM01"
  zoneId: string;
  plantProfileId: string;
  name: string;
  variety: string;
  plantCount: number;
  sowingDate: string; // Ngày gieo hạt
  transplantDate: string; // Ngày cấy/trồng vào bầu
  currentAgeDays: number; // Tuổi cây tính theo ngày
  currentStage: GrowthStage;
  expectedHarvestDate: string; // Dự kiến thu hoạch
  targetYieldKg: number;
  actualHarvestKg?: number;
  status: 'ACTIVE' | 'HARVESTING' | 'COMPLETED' | 'CANCELLED';
  careLogs: CareLogEntry[];
  nutrientFormula: string;
  notes?: string;
}

// ----------------------------------------------------
// 2. FERTIGATION (Tưới Dinh Dưỡng Thông Minh A/B/Flush)
// ----------------------------------------------------
export type FertigationMixMode = 'WATER_ONLY' | 'NUTRIENT_A' | 'NUTRIENT_B' | 'BALANCED_AB' | 'FLUSH_LINE';

export interface FertigationChannelState {
  channel: 'WATER' | 'A' | 'B' | 'FLUSH';
  name: string;
  active: boolean;
  flowRateLpm: number;
  ratioPercent: number; // e.g. 50% A, 50% B
}

export interface FertigationRecipe {
  id: string;
  name: string;
  targetEc: number; // mS/cm
  targetPh: number; // e.g. 6.0
  ratioA: number; // %
  ratioB: number; // %
  flushDurationSec: number; // Thời gian xả sạch ống sau khi tưới dinh dưỡng
  description: string;
}

// ----------------------------------------------------
// 3. IRRIGATION DECISION ENGINE & EXPLAINABILITY ("Tại sao hệ thống làm vậy?")
// ----------------------------------------------------
export interface DecisionFactorTree {
  criterion: string;
  status: 'PASS' | 'RESTRICT' | 'BLOCK' | 'BOOST';
  weight: number;
  details: string;
  measuredValue: string | number;
  threshold: string | number;
}

export interface IrrigationBrainDecision {
  timestamp: string;
  zoneId: string;
  zoneName: string;
  plantName: string;
  cropAgeDays?: number;
  stage: GrowthStage;
  shouldWater: boolean;
  actionType: 'WATER' | 'FERTIGATE_AB' | 'MIST' | 'SKIP_DELAY' | 'FAILSAFE_HALT';
  mode: 'AUTO' | 'SCHEDULE_ENFORCED' | 'MANUAL';
  targetVolumeMl: number;
  volumePerPlantMl: number;
  pulsePlan: {
    enabled: boolean;
    pulsesCount: number;
    pulseVolumeMl: number;
    soakTimeMinutes: number;
  };
  humanExplanation: string; // "06:00 có lịch 500ml, nhưng độ ẩm đất đang 72% > 65%..."
  decisionFactors: DecisionFactorTree[];
  weatherInfluence: {
    forecastSummary: string;
    temperatureAdjustment: number;
    humidityAdjustment: number;
  };
  failsafeTriggered: boolean;
  failsafeReason?: string;
}

// ----------------------------------------------------
// 4. DIGITAL TWIN (Bản sao số nhà kính)
// ----------------------------------------------------
export interface DigitalTwinZoneNode {
  id: string;
  code: string; // 'Zone A'
  name: string;
  plantName: string;
  stage: GrowthStage;
  ageDays: number;
  soilMoisture: number;
  targetMoisture: number;
  soilTemp: number;
  valveState: boolean;
  valveFlowLpm: number;
  alertLevel: 'NORMAL' | 'WARNING' | 'CRITICAL';
  activeNutrient: FertigationMixMode;
  lastWateredAgo: string;
  cameraAvailable: boolean;
  x: number; // percentage in blueprint
  y: number;
  width: number;
  height: number;
}

// ----------------------------------------------------
// 5. HARDWARE HEALTH & FAILSAFE
// ----------------------------------------------------
export interface HardwareComponentHealth {
  id: string;
  name: string;
  category: 'MCU' | 'SENSOR' | 'PUMP' | 'VALVE' | 'FILTER' | 'DOSING';
  status: 'HEALTHY' | 'DEGRADED' | 'FAULT' | 'OFFLINE';
  lastPing: string;
  rssi?: number;
  uptimeHours?: number;
  operatingHoursTotal?: number;
  maintenanceCycleHours?: number;
  maintenanceDue: boolean;
  batteryPercent?: number;
  details: string;
}

// ----------------------------------------------------
// 6. ZONE CAMERA & AI VISION (Giám sát ảnh + Human Confirmation)
// ----------------------------------------------------
export interface CameraAnomalyDetection {
  id: string;
  zoneId: string;
  zoneName: string;
  timestamp: string;
  imageUrl: string;
  issueTitle: string;
  issueCategory: 'YELLOWING' | 'WILTING' | 'LEAF_SPOT' | 'PEST' | 'HEALTHY';
  confidencePercent: number; // 0..100%
  aiAnalysis: string;
  suggestedAction: string;
  userConfirmation: 'PENDING' | 'CONFIRMED_ACTION' | 'FALSE_ALARM';
  confirmedAt?: string;
  confirmedBy?: string;
}

// ----------------------------------------------------
// 7. FARM ECONOMICS & EFFICIENCY ANALYTICS
// ----------------------------------------------------
export interface FarmEfficiencyAnalytics {
  dailyWaterUsedLiters: number;
  waterPerPlantMlDaily: number;
  waterPerKgYieldEstimated: number; // Lít / kg
  electricityConsumptionKwh: number;
  estimatedElectricityCostVnd: number;
  nutrientAConsumedMl: number;
  nutrientBConsumedMl: number;
  nutrientCostVnd: number;
  totalOperatingCostTodayVnd: number;
  microclimateComplianceRate: number; // % of time within optimal range
  pumpTotalRuntimeMinutes: number;
  yieldForecastKg: number;
}

// ----------------------------------------------------
// 8. NATURAL LANGUAGE CHECKBOT WITH PREVIEW & CONFIRM
// ----------------------------------------------------
export interface BotActionPreview {
  actionType: 'TRIGGER_WATER' | 'UPDATE_SCHEDULE' | 'CHANGE_MODE' | 'TRIGGER_FERTIGATION' | 'SET_PROFILE';
  targetZoneId: string;
  targetZoneName: string;
  parameters: Record<string, any>;
  previewMessage: string;
  requiresConfirmation: boolean;
  isConfirmed?: boolean;
}

export interface PulseWateringState {
  isActive: boolean;
  zoneId: string;
  targetVolumeMl: number;
  deliveredVolumeMl: number;
  currentPulse: number;
  maxPulses: number;
  pulseDurationSec: number;
  soakDurationSec: number;
  phase: 'idle' | 'pumping' | 'soaking' | 'verifying' | 'completed' | 'aborted';
  phaseTimeRemainingSec: number;
  reason?: string;
}

export interface CommandLog {
  id: string;
  timestamp: string;
  issuer: string; // "Auto Rule", "Schedule Day 2", "User (Owner)", "Emergency Failsafe"
  device: string;
  command: string;
  mode: DeviceMode;
  result: 'SUCCESS' | 'SKIPPED' | 'FAILED' | 'EMERGENCY_STOP';
  details: string;
}

export interface AlertNotification {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'danger';
  title: string;
  message: string;
  read: boolean;
  zoneId?: string;
}

export interface HistoryDataPoint {
  time: string;
  airTemp: number;
  airHumidity: number;
  soilMoistureZoneA: number;
  soilMoistureZoneB: number;
  soilMoistureZoneC: number;
  waterUsedMl: number;
  pumpActive: boolean;
}

export interface SoakComparisonData {
  timeOffsetMin: number; // -10, -5, 0 (water), +5, +10, +20, +30
  soilMoisture: number;
  eventDescription: string;
}

export interface MqttMessage {
  id: string;
  topic: string;
  payload: string;
  timestamp: string;
  qos: 0 | 1 | 2;
}
