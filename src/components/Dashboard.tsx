import React, { useState } from 'react';
import { 
  SensorData, 
  Zone, 
  PlantProfile, 
  ActuatorDevice, 
  PulseWateringState, 
  UserRole 
} from '../types';
import { calculateRecommendedWaterMl } from '../services/irrigationEngine';
import { evaluatePestAndDiseaseRisks } from '../services/pestRiskEngine';
import { 
  Thermometer, 
  Droplets, 
  Sprout, 
  Container, 
  Sun, 
  Wind, 
  CloudRain, 
  Lightbulb, 
  Play, 
  Square, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Timer, 
  FlaskConical, 
  Sparkles,
  RefreshCw,
  SlidersHorizontal,
  Flame,
  Volume2,
  ShieldAlert,
  Bug,
  ArrowRight
} from 'lucide-react';

interface DashboardProps {
  sensorData: SensorData;
  zones: Zone[];
  selectedZoneId: string;
  setSelectedZoneId: (id: string) => void;
  plantProfiles: PlantProfile[];
  devices: ActuatorDevice[];
  pulseState: PulseWateringState;
  onTriggerWatering: (zoneId: string, volumeMl: number, isManual: boolean) => void;
  onStopWatering: (zoneId: string) => void;
  onToggleDevice: (deviceId: string) => void;
  onSetDeviceMode: (deviceId: string, mode: 'AUTO' | 'MANUAL') => void;
  userRole: UserRole;
  currentDayLabel: string;
  nextScheduleTime: string;
  onOpenAiAssistant: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  sensorData,
  zones,
  selectedZoneId,
  setSelectedZoneId,
  plantProfiles,
  devices,
  pulseState,
  onTriggerWatering,
  onStopWatering,
  onToggleDevice,
  onSetDeviceMode,
  userRole,
  currentDayLabel,
  nextScheduleTime,
  onOpenAiAssistant
}) => {
  const [manualWaterType, setManualWaterType] = useState<'volume' | 'duration'>('volume');
  const [selectedVolume, setSelectedVolume] = useState<number>(250);
  const [selectedDuration, setSelectedDuration] = useState<number>(10);

  const selectedZone = zones.find(z => z.id === selectedZoneId) || zones[0];
  const currentProfile = plantProfiles.find(p => p.id === selectedZone?.plantProfileId) || plantProfiles[0];
  
  // Calculate smart decision for selected zone
  const decision = calculateRecommendedWaterMl(selectedZone, currentProfile, sensorData);

  // Evaluate Live Pest Risk Engine
  const pestAnalysis = evaluatePestAndDiseaseRisks(sensorData, zones, plantProfiles);
  const topThreat = pestAnalysis.threats[0];

  const mainPump = devices.find(d => d.type === 'pump') || devices[0];
  const fanDevice = devices.find(d => d.type === 'fan');
  const mistDevice = devices.find(d => d.type === 'mist');
  const lightDevice = devices.find(d => d.type === 'light');
  const nutrientADevice = devices.find(d => d.type === 'nutrientA');
  const nutrientBDevice = devices.find(d => d.type === 'nutrientB');

  const isReadOnly = userRole === 'viewer';

  const handleQuickWater = () => {
    if (isReadOnly) return;
    const targetMl = manualWaterType === 'volume' ? selectedVolume : selectedDuration * 25; // approx 25ml/sec
    onTriggerWatering(selectedZone.id, targetMl, true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Overview */}
      <div className="bg-gradient-to-r from-emerald-900/80 via-slate-900 to-teal-950 rounded-2xl p-4 sm:p-6 border border-emerald-800/40 shadow-xl text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {currentDayLabel}
              </span>
              <span className="text-xs text-slate-300">
                • Lần tưới tiếp theo: <strong className="text-emerald-400 font-semibold">{nextScheduleTime}</strong>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              Giám Sát & Điều Khiển Tưới Tiêu Thông Minh
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Khu vực đang chọn: <strong className="text-white">{selectedZone.name}</strong> ({currentProfile.name} - Giai đoạn: {currentProfile.stage})
            </p>
          </div>

          {/* Quick AI Advisor & Pulse Summary */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenAiAssistant}
              className="px-4 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white font-medium text-xs sm:text-sm rounded-xl shadow-lg shadow-teal-500/20 flex items-center gap-2 transition transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Hỏi AI Cố Vấn Nông Nghiệp</span>
            </button>
          </div>
        </div>
      </div>

      {/* 1. Environmental Sensor Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Nhiệt độ */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Nhiệt Độ Không Khí</span>
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-400 flex items-center justify-center">
              <Thermometer className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{sensorData.airTemp.toFixed(1)}°C</span>
            <span className="text-[11px] text-slate-400">Tối ưu: {currentProfile.idealTempMin}-{currentProfile.idealTempMax}°C</span>
          </div>
          <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div 
              className={`h-1.5 rounded-full transition-all ${
                sensorData.airTemp > currentProfile.idealTempMax ? 'bg-rose-500' : 'bg-orange-400'
              }`}
              style={{ width: `${Math.min(100, (sensorData.airTemp / 45) * 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Độ ẩm không khí */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Độ Ẩm Không Khí</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{sensorData.airHumidity}%</span>
            <span className="text-[11px] text-slate-400">Tối ưu: {currentProfile.idealHumidityMin}-{currentProfile.idealHumidityMax}%</span>
          </div>
          <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-1.5 bg-cyan-400 rounded-full transition-all"
              style={{ width: `${sensorData.airHumidity}%` }}
            ></div>
          </div>
        </div>

        {/* Độ ẩm đất Zone chọn */}
        <div className={`bg-slate-900/90 border rounded-xl p-4 shadow-sm relative overflow-hidden ${
          selectedZone.soilMoisture < currentProfile.minSoilMoisture 
            ? 'border-amber-500/50 bg-amber-950/10' 
            : selectedZone.soilMoisture > currentProfile.maxSoilMoisture
            ? 'border-rose-500/50 bg-rose-950/10'
            : 'border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Độ Ẩm Đất ({selectedZone.name.split('-')[0].trim()})</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{selectedZone.soilMoisture}%</span>
            <span className="text-[11px] text-slate-400">Mục tiêu: {currentProfile.targetSoilMoisture}%</span>
          </div>
          {/* Target bracket visualizer */}
          <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 relative overflow-hidden">
            <div 
              className={`h-1.5 rounded-full transition-all ${
                selectedZone.soilMoisture < currentProfile.minSoilMoisture 
                  ? 'bg-amber-400' 
                  : selectedZone.soilMoisture > currentProfile.maxSoilMoisture
                  ? 'bg-rose-500'
                  : 'bg-emerald-400'
              }`}
              style={{ width: `${selectedZone.soilMoisture}%` }}
            ></div>
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>Min {currentProfile.minSoilMoisture}%</span>
            <span className="text-emerald-400 font-semibold">Tối ưu {currentProfile.targetSoilMoisture}%</span>
            <span>Max {currentProfile.maxSoilMoisture}%</span>
          </div>
        </div>

        {/* Mực nước bồn */}
        <div className={`bg-slate-900/90 border rounded-xl p-4 shadow-sm relative overflow-hidden ${
          sensorData.waterTankLevel < 20 ? 'border-rose-500 bg-rose-950/20' : 'border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Mực Nước Bồn Chứa</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Container className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl sm:text-3xl font-bold tracking-tight ${
              sensorData.waterTankLevel < 20 ? 'text-rose-400 animate-pulse' : 'text-white'
            }`}>
              {sensorData.waterTankLevel}%
            </span>
            <span className="text-[11px] text-slate-400">
              {sensorData.waterTankLevel < 20 ? 'Cảnh báo cạn!' : 'Đầy đủ'}
            </span>
          </div>
          <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div 
              className={`h-1.5 rounded-full transition-all ${
                sensorData.waterTankLevel < 20 ? 'bg-rose-500' : 'bg-blue-400'
              }`}
              style={{ width: `${sensorData.waterTankLevel}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* AI Early Pest & Microclimate Warning Banner */}
      <div className={`border rounded-2xl p-4 sm:p-5 shadow-sm transition ${
        pestAnalysis.overallRiskScore >= 75
          ? 'bg-rose-950/20 border-rose-500/50'
          : pestAnalysis.overallRiskScore >= 45
          ? 'bg-amber-950/20 border-amber-500/50'
          : 'bg-slate-900/90 border-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              pestAnalysis.overallRiskScore >= 75
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                : pestAnalysis.overallRiskScore >= 45
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
            }`}>
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm text-white">
                  {pestAnalysis.overallRiskScore >= 45
                    ? `⚠️ Cảnh Báo Sớm: ${topThreat?.name || 'Nguy Cơ Sâu Bệnh'}`
                    : '🛡️ Hệ Thống Giám Sát Sâu Bệnh & Vi Khí Hậu Sớm'}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  pestAnalysis.overallRiskScore >= 75 
                    ? 'bg-rose-500 text-white' 
                    : pestAnalysis.overallRiskScore >= 45 
                    ? 'bg-amber-500/30 text-amber-300' 
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  Rủi ro: {pestAnalysis.overallRiskScore}%
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  VPD: <strong className="text-slate-200">{pestAnalysis.vpdKpa} kPa</strong> • Điểm sương: <strong className="text-slate-200">{pestAnalysis.dewPoint}°C</strong>
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {topThreat?.currentMatchReason || pestAnalysis.summary}
              </p>
            </div>
          </div>

          <button
            onClick={onOpenAiAssistant}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs rounded-xl border border-slate-700 transition flex items-center justify-center gap-1.5 shrink-0"
          >
            <Bug className="w-3.5 h-3.5 text-rose-400" />
            <span>Xem Ma Trận Sâu Bệnh & Phác Đồ Sinh Học</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Multi-Zone Selector Tabs */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Các Khu Vực Canh Tác (Multi-Zone)
          </span>
          <span className="text-xs text-slate-400">Chọn khu vực để xem & điều khiển riêng biệt</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {zones.map((zone) => {
            const profile = plantProfiles.find(p => p.id === zone.plantProfileId) || plantProfiles[0];
            const isSelected = zone.id === selectedZoneId;
            const isDry = zone.soilMoisture < profile.minSoilMoisture;
            const isWet = zone.soilMoisture > profile.maxSoilMoisture;

            return (
              <button
                key={zone.id}
                onClick={() => setSelectedZoneId(zone.id)}
                className={`p-3.5 rounded-xl text-left transition border relative ${
                  isSelected 
                    ? 'bg-slate-800/90 border-emerald-500 ring-2 ring-emerald-500/20 shadow-md' 
                    : 'bg-slate-900/40 border-slate-800 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-white">{zone.name}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    isDry 
                      ? 'bg-amber-500/20 text-amber-300' 
                      : isWet 
                      ? 'bg-rose-500/20 text-rose-300' 
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}>
                    {isDry ? 'Cần Tưới' : isWet ? 'Quá Ẩm' : 'Tối Ưu'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{profile.name} • {zone.potCount} chậu</p>
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Độ ẩm đất:</span>
                  <span className="font-bold text-white">{zone.soilMoisture}% / {profile.targetSoilMoisture}%</span>
                </div>
                {zone.isWatering && (
                  <div className="mt-2 text-[11px] text-cyan-300 flex items-center gap-1.5 font-medium animate-pulse">
                    <Droplets className="w-3.5 h-3.5" />
                    <span>Đang tưới nước...</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. ACTIVE SMART PULSE/SOAK IRRIGATION ENGINE VISUALIZER */}
      {pulseState.isActive && (
        <div className="bg-gradient-to-r from-cyan-950/90 via-slate-900 to-blue-950/90 border border-cyan-500/40 rounded-2xl p-5 shadow-2xl animate-fade-in text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cyan-800/40 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center animate-spin">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-cyan-200">
                  Chu Kỳ Tưới Ngắt Quãng Thông Minh Đang Chạy (Pulse & Soak)
                </h3>
                <p className="text-xs text-slate-300">
                  Chống tưới quá đà: Bơm ngắn đợt → Chờ nước thấm rễ → Đo lại cảm biến → Hoàn tất
                </p>
              </div>
            </div>
            {!isReadOnly && (
              <button
                onClick={() => onStopWatering(pulseState.zoneId)}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Dừng Ngay</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4 text-xs">
            {/* Phase 1: Pumping */}
            <div className={`p-3 rounded-xl border ${
              pulseState.phase === 'pumping' 
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100 ring-2 ring-cyan-500/30' 
                : 'bg-slate-800/40 border-slate-700 text-slate-400'
            }`}>
              <div className="font-semibold flex items-center gap-1.5 mb-1">
                <Droplets className="w-4 h-4 text-cyan-400" />
                <span>Đợt Bơm {pulseState.currentPulse}/{pulseState.maxPulses}</span>
              </div>
              <p className="text-[11px]">Bơm nước nhẹ 10-15s</p>
            </div>

            {/* Phase 2: Soaking */}
            <div className={`p-3 rounded-xl border ${
              pulseState.phase === 'soaking' 
                ? 'bg-amber-500/20 border-amber-400 text-amber-100 ring-2 ring-amber-500/30' 
                : 'bg-slate-800/40 border-slate-700 text-slate-400'
            }`}>
              <div className="font-semibold flex items-center gap-1.5 mb-1">
                <Timer className="w-4 h-4 text-amber-400" />
                <span>Thấm Nước (Soaking)</span>
              </div>
              <p className="text-[11px]">Chờ 60-90s nước ngấm sâu</p>
            </div>

            {/* Phase 3: Verifying */}
            <div className={`p-3 rounded-xl border ${
              pulseState.phase === 'verifying' 
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100 ring-2 ring-emerald-500/30' 
                : 'bg-slate-800/40 border-slate-700 text-slate-400'
            }`}>
              <div className="font-semibold flex items-center gap-1.5 mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Đọc Lại Cảm Biến</span>
              </div>
              <p className="text-[11px]">Kiểm tra độ ẩm đạt ngưỡng</p>
            </div>

            {/* Progress status */}
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex flex-col justify-center">
              <span className="text-slate-400 text-[11px]">Lượng nước thực tế:</span>
              <span className="font-bold text-sm text-cyan-300">
                {pulseState.deliveredVolumeMl} / {pulseState.targetVolumeMl} ml
              </span>
              <span className="text-[10px] text-slate-400 mt-1">Đếm ngược: {pulseState.phaseTimeRemainingSec}s</span>
            </div>
          </div>

          <div className="mt-4 w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
              className="h-2 bg-gradient-to-r from-cyan-400 to-teal-400 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, (pulseState.deliveredVolumeMl / (pulseState.targetVolumeMl || 1)) * 100)}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* 4. SMART ALGORITHM DECISION BOX */}
      <div className={`rounded-2xl p-4 sm:p-5 border shadow-sm ${
        decision.statusType === 'danger'
          ? 'bg-rose-950/20 border-rose-800/60 text-rose-200'
          : decision.statusType === 'warning'
          ? 'bg-amber-950/20 border-amber-800/60 text-amber-200'
          : decision.statusType === 'success'
          ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-200'
          : 'bg-slate-900/90 border-slate-800 text-slate-200'
      }`}>
        <div className="flex items-start gap-3">
          <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${
            decision.statusType === 'danger'
              ? 'bg-rose-500/20 text-rose-400'
              : decision.statusType === 'warning'
              ? 'bg-amber-500/20 text-amber-400'
              : decision.statusType === 'success'
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-blue-500/20 text-blue-400'
          }`}>
            {decision.statusType === 'danger' || decision.statusType === 'warning' ? (
              <AlertTriangle className="w-5 h-5" />
            ) : decision.statusType === 'success' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <Info className="w-5 h-5" />
            )}
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="font-bold text-sm sm:text-base text-white">
                Thuật Toán Ra Quyết Định Tưới Thông Minh (Smart Decision Engine)
              </h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                decision.shouldWater ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-300'
              }`}>
                {decision.shouldWater ? `KHUYẾN NGHỊ TƯỚI: ${decision.recommendedVolumeMl} ml` : 'KHÔNG CẦN TƯỚI'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {decision.reason}
            </p>
            
            {/* Algorithmic factors breakdown */}
            <div className="pt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-400 border-t border-slate-800/80">
              <span>Độ hụt ẩm: <strong>{decision.factors.deficitFactor}x</strong></span>
              <span>Nhiệt độ phòng: <strong>{decision.factors.tempFactor}x</strong></span>
              <span>Độ ẩm KK: <strong>{decision.factors.humidityFactor}x</strong></span>
              <span>Giai đoạn sinh trưởng: <strong>{decision.factors.stageFactor}x</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. QUICK MANUAL CONTROLS & ACTUATORS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Quick Watering Action */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-base text-white">Tưới Tức Thì ({selectedZone.name.split('-')[0].trim()})</h3>
            </div>
            <span className="text-[11px] text-slate-400">Thủ công</span>
          </div>

          {/* Toggle Volume vs Duration */}
          <div className="flex rounded-lg bg-slate-800 p-1 text-xs">
            <button
              onClick={() => setManualWaterType('volume')}
              className={`flex-1 py-1.5 rounded-md font-medium transition ${
                manualWaterType === 'volume' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Theo Thể Tích (ml)
            </button>
            <button
              onClick={() => setManualWaterType('duration')}
              className={`flex-1 py-1.5 rounded-md font-medium transition ${
                manualWaterType === 'duration' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Theo Thời Gian (Giây)
            </button>
          </div>

          {/* Presets buttons */}
          {manualWaterType === 'volume' ? (
            <div className="grid grid-cols-3 gap-2">
              {[100, 250, 500].map((vol) => (
                <button
                  key={vol}
                  onClick={() => setSelectedVolume(vol)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    selectedVolume === vol 
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' 
                      : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {vol} ml
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {[5, 10, 30].map((sec) => (
                <button
                  key={sec}
                  onClick={() => setSelectedDuration(sec)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    selectedDuration === sec 
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' 
                      : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {sec} Giây
                </button>
              ))}
            </div>
          )}

          {/* Trigger button */}
          <div className="pt-2">
            <button
              onClick={handleQuickWater}
              disabled={isReadOnly || pulseState.isActive || sensorData.waterTankLevel < 15}
              className={`w-full py-3 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-lg ${
                isReadOnly || pulseState.isActive || sensorData.waterTankLevel < 15
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {pulseState.isActive ? 'Đang Thực Hiện Tưới...' : `Kích Hoạt Tưới ${manualWaterType === 'volume' ? `${selectedVolume} ml` : `${selectedDuration}s`}`}
              </span>
            </button>
          </div>
        </div>

        {/* Middle & Right: Climate Actuators & Nutrient Dosing */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-teal-400" />
              <h3 className="font-bold text-base text-white">Thiết Bị Chấp Hành & Dinh Dưỡng</h3>
            </div>
            <span className="text-xs text-slate-400">
              Chế độ: <strong className="text-slate-200">AUTO / MANUAL</strong> (Tự quay về Auto sau 30 phút)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Quạt thông gió */}
            {fanDevice && (
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    fanDevice.state === 'ON' ? 'bg-cyan-500/20 text-cyan-300 animate-spin' : 'bg-slate-800 text-slate-400'
                  }`}>
                    <Wind className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-white">{fanDevice.name}</h4>
                    <span className="text-[10px] text-slate-400">Chế độ: {fanDevice.mode}</span>
                  </div>
                </div>
                {!isReadOnly && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSetDeviceMode(fanDevice.id, fanDevice.mode === 'AUTO' ? 'MANUAL' : 'AUTO')}
                      className={`px-2 py-1 rounded text-[10px] font-semibold border ${
                        fanDevice.mode === 'AUTO' ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' : 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      }`}
                    >
                      {fanDevice.mode}
                    </button>
                    <button
                      onClick={() => onToggleDevice(fanDevice.id)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        fanDevice.state === 'ON' ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {fanDevice.state}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Phun sương */}
            {mistDevice && (
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    mistDevice.state === 'ON' ? 'bg-teal-500/20 text-teal-300' : 'bg-slate-800 text-slate-400'
                  }`}>
                    <CloudRain className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-white">{mistDevice.name}</h4>
                    <span className="text-[10px] text-slate-400">Chế độ: {mistDevice.mode}</span>
                  </div>
                </div>
                {!isReadOnly && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSetDeviceMode(mistDevice.id, mistDevice.mode === 'AUTO' ? 'MANUAL' : 'AUTO')}
                      className={`px-2 py-1 rounded text-[10px] font-semibold border ${
                        mistDevice.mode === 'AUTO' ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' : 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      }`}
                    >
                      {mistDevice.mode}
                    </button>
                    <button
                      onClick={() => onToggleDevice(mistDevice.id)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        mistDevice.state === 'ON' ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {mistDevice.state}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Đèn quang hợp */}
            {lightDevice && (
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    lightDevice.state === 'ON' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'
                  }`}>
                    <Lightbulb className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-white">{lightDevice.name}</h4>
                    <span className="text-[10px] text-slate-400">Chế độ: {lightDevice.mode}</span>
                  </div>
                </div>
                {!isReadOnly && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSetDeviceMode(lightDevice.id, lightDevice.mode === 'AUTO' ? 'MANUAL' : 'AUTO')}
                      className={`px-2 py-1 rounded text-[10px] font-semibold border ${
                        lightDevice.mode === 'AUTO' ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' : 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      }`}
                    >
                      {lightDevice.mode}
                    </button>
                    <button
                      onClick={() => onToggleDevice(lightDevice.id)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        lightDevice.state === 'ON' ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {lightDevice.state}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Bơm Dinh dưỡng A / B với khóa an toàn */}
            <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-xs text-white">Châm Dinh Dưỡng A & B</h4>
                  <span className="text-[10px] text-purple-300">Khóa liên động chống mở cùng lúc</span>
                </div>
              </div>
              {!isReadOnly && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => nutrientADevice && onToggleDevice(nutrientADevice.id)}
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      nutrientADevice?.state === 'ON' ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    Dung Dịch A
                  </button>
                  <button
                    onClick={() => nutrientBDevice && onToggleDevice(nutrientBDevice.id)}
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      nutrientBDevice?.state === 'ON' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    Dung Dịch B
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
