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
  flowVolumeToday: number; // ml
  sensorFault: boolean;
  lastHeartbeat: string;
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
