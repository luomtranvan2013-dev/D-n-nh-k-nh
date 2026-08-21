import React, { useState } from 'react';
import { 
  Zone, 
  PlantProfile, 
  SensorData, 
  ActuatorDevice, 
  CropBatch, 
  FertigationMixMode,
  IrrigationBrainDecision
} from '../types';
import { 
  Layers, 
  Droplets, 
  Thermometer, 
  Wind, 
  Sun, 
  Activity, 
  Cpu, 
  Camera, 
  AlertTriangle, 
  CheckCircle2, 
  Power, 
  HelpCircle, 
  ArrowUpRight, 
  Sparkles, 
  Flame, 
  Zap, 
  Eye, 
  Maximize2
} from 'lucide-react';
import { evaluateIrrigationDecisionBrain } from '../services/irrigationDecisionBrain';
import { DecisionEngineExplainModal } from './DecisionEngineExplainModal';

interface DigitalTwinViewProps {
  zones: Zone[];
  plantProfiles: PlantProfile[];
  sensorData: SensorData;
  actuators: ActuatorDevice[];
  cropBatches: CropBatch[];
  onToggleActuator: (id: string) => void;
  onWaterZone: (zoneId: string, volumeMl: number) => void;
  isSimulating: boolean;
}

export const DigitalTwinView: React.FC<DigitalTwinViewProps> = ({
  zones,
  plantProfiles,
  sensorData,
  actuators,
  cropBatches,
  onToggleActuator,
  onWaterZone,
  isSimulating
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>(zones[0]?.id || 'zone-a');
  const [activeExplainDecision, setActiveExplainDecision] = useState<IrrigationBrainDecision | null>(null);
  const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);
  const [activeNutrientFilter, setActiveNutrientFilter] = useState<FertigationMixMode>('BALANCED_AB');

  const mainPump = actuators.find(a => a.type === 'pump' || a.type === 'PUMP');
  const exhaustFan = actuators.find(a => a.type === 'fan' || a.type === 'FAN');
  const mistSystem = actuators.find(a => a.type === 'mist' || a.type === 'MIST');
  const growLight = actuators.find(a => a.type === 'light' || a.type === 'LIGHT');

  const selectedZone = zones.find(z => z.id === selectedZoneId) || zones[0];
  const selectedProfile = plantProfiles.find(p => p.id === selectedZone?.plantProfileId);
  const selectedBatch = cropBatches.find(b => b.zoneId === selectedZoneId);

  // Compute live explanation decision for selected zone
  const handleOpenExplain = (zone: Zone) => {
    const profile = plantProfiles.find(p => p.id === zone.plantProfileId) || plantProfiles[0];
    const batch = cropBatches.find(b => b.zoneId === zone.id);
    const decision = evaluateIrrigationDecisionBrain(zone, profile, sensorData, batch);
    setActiveExplainDecision(decision);
    setIsExplainModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Digital Twin Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Digital Twin — Bản Sao Số Nhà Kính Thông Minh
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Live 3D Blueprint
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-2xl">
              Sơ đồ kiến trúc không gian thực tế theo thời gian thực: Giám sát 4 phân khu (Zone A/B/C/D), lưu lượng van điện từ, trạm bơm áp lực, giàn châm phân A/B và quạt thông gió.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
              <div className="text-slate-400 text-[11px]">Bồn Chứa Nước</div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-blue-400" />
                <span>{sensorData.waterTankLevel}%</span>
                <span className="text-[10px] text-slate-400">({(sensorData.waterTankLevel * 10).toFixed(0)}L)</span>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
              <div className="text-slate-400 text-[11px]">Lưu Lượng Dòng Chảy</div>
              <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                <span>{(sensorData.waterFlowRate * 0.06).toFixed(1)} L/phút</span>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
              <div className="text-slate-400 text-[11px]">Bơm Chính</div>
              <div className={`font-bold flex items-center gap-1.5 ${mainPump?.state ? 'text-emerald-400' : 'text-slate-400'}`}>
                <Power className="w-3.5 h-3.5" />
                <span>{mainPump?.state ? 'ĐANG CHẠY' : 'ĐANG CHỜ'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Greenhouse Interactive Blueprint Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left / Center: Blueprint Visual Map (8 Cols) */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Maximize2 className="w-4 h-4 text-emerald-400" />
              Sơ Đồ Mặt Bằng Nhà Kính Phân Khu (Interactive Layout)
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Hệ thống thủy lực áp suất cao</span>
            </div>
          </div>

          {/* Central Infrastructure Pipe Header */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
              {/* Water & Nutrients Hub */}
              <div className="flex items-center gap-4">
                {/* Main Water Tank */}
                <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-950/30 border border-blue-800/50">
                  <div className="w-8 h-8 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                    H2O
                  </div>
                  <div>
                    <div className="font-semibold text-slate-200">Bồn Nước Sạch</div>
                    <div className="text-[11px] text-blue-400">{sensorData.waterTankLevel}% (1,000L)</div>
                  </div>
                </div>

                {/* Nutrient Tank A */}
                <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-950/30 border border-emerald-800/50">
                  <div className="w-8 h-8 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                    A
                  </div>
                  <div>
                    <div className="font-semibold text-slate-200">Dinh Dưỡng A</div>
                    <div className="text-[11px] text-emerald-400">88% (Đạm & Ca)</div>
                  </div>
                </div>

                {/* Nutrient Tank B */}
                <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-950/30 border border-amber-800/50">
                  <div className="w-8 h-8 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                    B
                  </div>
                  <div>
                    <div className="font-semibold text-slate-200">Dinh Dưỡng B</div>
                    <div className="text-[11px] text-amber-400">92% (Lân & K)</div>
                  </div>
                </div>
              </div>

              {/* Pump & Flow Station */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => mainPump && onToggleActuator(mainPump.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 border transition-all ${
                    mainPump?.state
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/30 animate-pulse'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>Bơm Chính: {mainPump?.state ? 'ON' : 'OFF'}</span>
                </button>

                <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs">
                  Flow: <strong className="text-emerald-400">{(sensorData.waterFlowRate * 0.06).toFixed(1)} LPM</strong>
                </div>
              </div>
            </div>

            {/* Piping animation bar */}
            <div className="mt-3 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className={`h-full bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-400 rounded-full ${
                mainPump?.state ? 'animate-pulse w-full' : 'w-0'
              } transition-all duration-500`}></div>
            </div>
          </div>

          {/* Zones 2x2 Interactive Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {zones.map((zone) => {
              const profile = plantProfiles.find(p => p.id === zone.plantProfileId);
              const batch = cropBatches.find(b => b.zoneId === zone.id);
              const isSelected = zone.id === selectedZoneId;
              const isWatering = zone.isWatering || (mainPump?.state && isSelected);

              return (
                <div
                  key={zone.id}
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`cursor-pointer relative p-5 rounded-2xl border transition-all duration-200 ${
                    isSelected
                      ? 'bg-slate-800/90 border-emerald-500 shadow-xl shadow-emerald-500/10 ring-2 ring-emerald-500/20'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  {/* Zone Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{zone.name}</span>
                        {isWatering && (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">
                            <Droplets className="w-3 h-3" /> ĐANG TƯỚI
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2">
                        <span>{profile?.name || 'Cây trồng'}</span>
                        {batch && (
                          <span className="text-emerald-400 font-mono">
                            • {batch.currentAgeDays} ngày tuổi ({batch.currentStage})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quick Explain Button on Card */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenExplain(zone);
                      }}
                      title="Xem giải thích quyết định tưới cho khu này"
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 transition-colors"
                    >
                      <HelpCircle className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Soil Moisture Progress */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-blue-400" /> Độ ẩm đất
                      </span>
                      <div className="font-mono text-xs">
                        <strong className={
                          zone.soilMoisture < (profile?.minSoilMoisture || 40)
                            ? 'text-rose-400'
                            : zone.soilMoisture > (profile?.maxSoilMoisture || 80)
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }>
                          {zone.soilMoisture}%
                        </strong>
                        <span className="text-slate-500"> / Target {profile?.targetSoilMoisture || 65}%</span>
                      </div>
                    </div>

                    <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          zone.soilMoisture < (profile?.minSoilMoisture || 40)
                            ? 'bg-rose-500'
                            : zone.soilMoisture > (profile?.maxSoilMoisture || 80)
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, zone.soilMoisture)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Zone Micro Stats Bar */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
                    <div className="text-slate-400">
                      Nhiệt độ: <strong className="text-slate-200">{zone.soilTemp || sensorData.airTemp}°C</strong>
                    </div>
                    <div className="text-slate-400">
                      Số gốc: <strong className="text-slate-200">{zone.potCount} bầu</strong>
                    </div>
                    <div className="text-slate-400 text-right">
                      Van: <strong className={isWatering ? 'text-emerald-400' : 'text-slate-400'}>
                        {isWatering ? 'MỞ (3.2 LPM)' : 'ĐÓNG'}
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Microclimate Environmental Controllers Footer */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 font-medium text-slate-300">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Thiết Bị Môi Trường Vi Khí Hậu:</span>
            </div>

            <div className="flex items-center gap-3">
              {/* Fan */}
              {exhaustFan && (
                <button
                  onClick={() => onToggleActuator(exhaustFan.id)}
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 font-medium transition-colors ${
                    exhaustFan.state
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Wind className={`w-3.5 h-3.5 ${exhaustFan.state ? 'animate-spin' : ''}`} />
                  <span>Quạt Đối Lưu ({exhaustFan.state ? 'ON' : 'OFF'})</span>
                </button>
              )}

              {/* Mist */}
              {mistSystem && (
                <button
                  onClick={() => onToggleActuator(mistSystem.id)}
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 font-medium transition-colors ${
                    mistSystem.state
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>Phun Sương ({mistSystem.state ? 'ON' : 'OFF'})</span>
                </button>
              )}

              {/* Light */}
              {growLight && (
                <button
                  onClick={() => onToggleActuator(growLight.id)}
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 font-medium transition-colors ${
                    growLight.state
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Đèn Quang Hợp ({growLight.state ? 'ON' : 'OFF'})</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Selected Zone Live Inspector Panel (4 Cols) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-5">
            {/* Inspector Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="space-y-0.5">
                <div className="text-xs text-emerald-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" /> Bảng Điều Khiển Chi Tiết
                </div>
                <h3 className="text-lg font-bold text-white">{selectedZone?.name}</h3>
              </div>
              <button
                onClick={() => selectedZone && handleOpenExplain(selectedZone)}
                className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Tại sao làm vậy?
              </button>
            </div>

            {/* Plant & Batch Meta */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Giống cây trồng:</span>
                <span className="font-semibold text-white">{selectedProfile?.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Mã lô vụ mùa:</span>
                <span className="font-mono text-emerald-400">{selectedBatch?.batchCode || 'LOT-2026-ACTIVE'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Tuổi cây / Giai đoạn:</span>
                <span className="font-semibold text-slate-200">
                  {selectedBatch?.currentAgeDays || 35} ngày tuổi ({selectedBatch?.currentStage || selectedProfile?.stage})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Định mức nước chuẩn:</span>
                <span className="font-semibold text-slate-200">{selectedProfile?.baseWaterMl || 250} ml / cây</span>
              </div>
            </div>

            {/* Soil & Environment Realtime Gauges */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                <div className="text-slate-400 flex items-center gap-1 text-[11px]">
                  <Droplets className="w-3.5 h-3.5 text-blue-400" /> Độ ẩm đất
                </div>
                <div className="text-xl font-bold text-white">{selectedZone?.soilMoisture}%</div>
                <div className="text-[10px] text-slate-400">Mục tiêu: {selectedProfile?.targetSoilMoisture}%</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                <div className="text-slate-400 flex items-center gap-1 text-[11px]">
                  <Thermometer className="w-3.5 h-3.5 text-amber-400" /> Nhiệt độ lá / đất
                </div>
                <div className="text-xl font-bold text-white">{selectedZone?.soilTemp || sensorData.airTemp}°C</div>
                <div className="text-[10px] text-slate-400">Không khí: {sensorData.airTemp}°C</div>
              </div>
            </div>

            {/* Fertigation Dosing Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Chế độ dinh dưỡng châm phân (Fertigation)
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => setActiveNutrientFilter('BALANCED_AB')}
                  className={`p-2.5 rounded-lg border text-left font-medium transition-colors ${
                    activeNutrientFilter === 'BALANCED_AB'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  <div className="font-semibold text-slate-200">A+B Cân Bằng</div>
                  <div className="text-[10px] text-slate-400">EC: 2.2 mS/cm, pH: 6.0</div>
                </button>

                <button
                  onClick={() => setActiveNutrientFilter('WATER_ONLY')}
                  className={`p-2.5 rounded-lg border text-left font-medium transition-colors ${
                    activeNutrientFilter === 'WATER_ONLY'
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                      : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  <div className="font-semibold text-slate-200">Nước Sạch 100%</div>
                  <div className="text-[10px] text-slate-400">Tưới xả muối gốc</div>
                </button>
              </div>
            </div>
          </div>

          {/* Action Footer for Selected Zone */}
          <div className="space-y-2 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const vol = (selectedProfile?.baseWaterMl || 250) * (selectedZone?.potCount || 30);
                  onWaterZone(selectedZoneId, vol);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
              >
                <Droplets className="w-4 h-4" />
                <span>Kích Hoạt Tưới Khu Này ({(selectedProfile?.baseWaterMl || 250) * (selectedZone?.potCount || 30)} ml)</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-400 text-center">
              Cảm biến lưu lượng tự ngắt khi đạt đích. Có bảo vệ chống bơm chạy khô.
            </p>
          </div>
        </div>
      </div>

      {/* Decision Engine Explain Modal */}
      <DecisionEngineExplainModal
        decision={activeExplainDecision}
        isOpen={isExplainModalOpen}
        onClose={() => setIsExplainModalOpen(false)}
        onManualTrigger={onWaterZone}
      />
    </div>
  );
};
