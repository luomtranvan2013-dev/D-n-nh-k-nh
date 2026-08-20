import React from 'react';
import { SensorData, Zone, PlantProfile } from '../types';
import { calculateRecommendedWaterMl } from '../services/irrigationEngine';
import { 
  Sliders, 
  Thermometer, 
  Droplets, 
  Sprout, 
  Container, 
  Sun, 
  AlertTriangle, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  Zap,
  CheckCircle2,
  AlertOctagon,
  Flame,
  CloudRain
} from 'lucide-react';

interface SimulationControllerProps {
  sensorData: SensorData;
  onUpdateSensorData: (newData: Partial<SensorData>) => void;
  zones: Zone[];
  onUpdateZoneMoisture: (zoneId: string, moisture: number) => void;
  plantProfiles: PlantProfile[];
  simulatedTime: string;
  onSetSimulatedTime: (time: string) => void;
  isSimRunning: boolean;
  onToggleSimRunning: () => void;
  simSpeed: number;
  onSetSimSpeed: (speed: number) => void;
  onResetDefaults: () => void;
}

export const SimulationController: React.FC<SimulationControllerProps> = ({
  sensorData,
  onUpdateSensorData,
  zones,
  onUpdateZoneMoisture,
  plantProfiles,
  simulatedTime,
  onSetSimulatedTime,
  isSimRunning,
  onToggleSimRunning,
  simSpeed,
  onSetSimSpeed,
  onResetDefaults
}) => {
  // Test presets
  const applyPreset = (type: 'heatwave' | 'rainy' | 'dry' | 'lowTank' | 'sensorFault' | 'optimal') => {
    switch (type) {
      case 'heatwave':
        onUpdateSensorData({ airTemp: 36.5, airHumidity: 42, lightLux: 82000, sensorFault: false });
        onUpdateZoneMoisture('zone-a', 38);
        onUpdateZoneMoisture('zone-b', 45);
        onUpdateZoneMoisture('zone-c', 35);
        break;
      case 'rainy':
        onUpdateSensorData({ airTemp: 22.0, airHumidity: 94, lightLux: 15000, sensorFault: false });
        onUpdateZoneMoisture('zone-a', 84);
        onUpdateZoneMoisture('zone-b', 86);
        onUpdateZoneMoisture('zone-c', 82);
        break;
      case 'dry':
        onUpdateSensorData({ airTemp: 31.0, airHumidity: 50, sensorFault: false });
        onUpdateZoneMoisture('zone-a', 32);
        onUpdateZoneMoisture('zone-b', 36);
        onUpdateZoneMoisture('zone-c', 28);
        break;
      case 'lowTank':
        onUpdateSensorData({ waterTankLevel: 10, sensorFault: false });
        break;
      case 'sensorFault':
        onUpdateSensorData({ sensorFault: true });
        break;
      case 'optimal':
        onUpdateSensorData({ airTemp: 26.0, airHumidity: 68, waterTankLevel: 85, sensorFault: false });
        onUpdateZoneMoisture('zone-a', 65);
        onUpdateZoneMoisture('zone-b', 72);
        onUpdateZoneMoisture('zone-c', 68);
        break;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                Phòng Thí Nghiệm & Giả Lập Môi Trường (Hardware Simulator Lab)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Kiểm thử toàn diện thuật toán tưới thông minh, phản ứng bảo vệ úng, cạn bồn, và sự cố cảm biến trước khi triển khai phần cứng ESP32 thực tế.
            </p>
          </div>

          {/* Clock & Speed controls */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={onToggleSimRunning}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                isSimRunning ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
              }`}
            >
              {isSimRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isSimRunning ? 'Tạm Dừng Giả Lập' : 'Chạy Tự Động'}</span>
            </button>

            <div className="flex rounded-lg bg-slate-800 p-1 text-xs border border-slate-700">
              {[1, 5, 60].map((s) => (
                <button
                  key={s}
                  onClick={() => onSetSimSpeed(s)}
                  className={`px-2 py-1 rounded font-semibold transition ${
                    simSpeed === s ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            <button
              onClick={onResetDefaults}
              title="Khôi phục mặc định"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Scenario Presets Strip */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
          Tình Huống Thử Nghiệm Nhanh (Scenario Presets):
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <button
            onClick={() => applyPreset('heatwave')}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-orange-950/40 border border-slate-700 hover:border-orange-500 text-left transition"
          >
            <Flame className="w-4 h-4 text-orange-400 mb-1" />
            <strong className="text-xs text-white block">Trưa Nắng Gắt</strong>
            <span className="text-[10px] text-slate-400">36.5°C, đất khô 35%</span>
          </button>

          <button
            onClick={() => applyPreset('rainy')}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-cyan-950/40 border border-slate-700 hover:border-cyan-500 text-left transition"
          >
            <CloudRain className="w-4 h-4 text-cyan-400 mb-1" />
            <strong className="text-xs text-white block">Mưa Dầm Quá Ẩm</strong>
            <span className="text-[10px] text-slate-400">94% RH, đất 85% (Úng)</span>
          </button>

          <button
            onClick={() => applyPreset('dry')}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-amber-950/40 border border-slate-700 hover:border-amber-500 text-left transition"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400 mb-1" />
            <strong className="text-xs text-white block">Đất Khô Hạn</strong>
            <span className="text-[10px] text-slate-400">Độ ẩm đất &lt; 30%</span>
          </button>

          <button
            onClick={() => applyPreset('lowTank')}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-rose-950/40 border border-slate-700 hover:border-rose-500 text-left transition"
          >
            <Container className="w-4 h-4 text-rose-400 mb-1" />
            <strong className="text-xs text-white block">Bồn Cạn Nước</strong>
            <span className="text-[10px] text-slate-400">Mực nước 10%</span>
          </button>

          <button
            onClick={() => applyPreset('sensorFault')}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-purple-950/40 border border-slate-700 hover:border-purple-500 text-left transition"
          >
            <AlertOctagon className="w-4 h-4 text-purple-400 mb-1" />
            <strong className="text-xs text-white block">Lỗi Cảm Biến</strong>
            <span className="text-[10px] text-slate-400">Khóa Failsafe Safe</span>
          </button>

          <button
            onClick={() => applyPreset('optimal')}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-emerald-950/40 border border-slate-700 hover:border-emerald-500 text-left transition"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mb-1" />
            <strong className="text-xs text-white block">Điều Kiện Chuẩn</strong>
            <span className="text-[10px] text-slate-400">26°C, đất 65%</span>
          </button>
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Climate Sliders */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-orange-400" />
            <span>Thông Số Vi Khí Hậu Không Khí</span>
          </h3>

          {/* Temp */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Nhiệt độ phòng (°C):</span>
              <strong className="text-orange-400 font-bold text-sm">{sensorData.airTemp.toFixed(1)}°C</strong>
            </div>
            <input
              type="range"
              min={15}
              max={45}
              step={0.5}
              value={sensorData.airTemp}
              onChange={(e) => onUpdateSensorData({ airTemp: Number(e.target.value) })}
              className="w-full accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Humidity */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Độ ẩm không khí (%RH):</span>
              <strong className="text-cyan-400 font-bold text-sm">{sensorData.airHumidity}%</strong>
            </div>
            <input
              type="range"
              min={20}
              max={95}
              step={1}
              value={sensorData.airHumidity}
              onChange={(e) => onUpdateSensorData({ airHumidity: Number(e.target.value) })}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>

          {/* Water Tank */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Mực nước bồn tưới (%):</span>
              <strong className={`font-bold text-sm ${sensorData.waterTankLevel < 15 ? 'text-rose-400 animate-pulse' : 'text-blue-400'}`}>
                {sensorData.waterTankLevel}% {sensorData.waterTankLevel < 15 && '(Khóa cạn)'}
              </strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={sensorData.waterTankLevel}
              onChange={(e) => onUpdateSensorData({ waterTankLevel: Number(e.target.value) })}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          {/* Light */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Cường độ ánh sáng (Lux):</span>
              <strong className="text-amber-400 font-bold text-sm">{sensorData.lightLux.toLocaleString()} Lux</strong>
            </div>
            <input
              type="range"
              min={5000}
              max={90000}
              step={1000}
              value={sensorData.lightLux}
              onChange={(e) => onUpdateSensorData({ lightLux: Number(e.target.value) })}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Multi-Zone Soil Moisture Sliders */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Sprout className="w-4 h-4 text-emerald-400" />
            <span>Độ Ẩm Đất Từng Khu Vực Trồng (% VWC)</span>
          </h3>

          {zones.map((zone) => {
            const profile = plantProfiles.find(p => p.id === zone.plantProfileId) || plantProfiles[0];
            const decision = calculateRecommendedWaterMl(zone, profile, sensorData);

            return (
              <div key={zone.id} className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <strong className="text-white text-xs">{zone.name}</strong>
                    <span className="text-[11px] text-slate-400 block">{profile.name}</span>
                  </div>
                  <strong className={`text-base font-bold ${
                    zone.soilMoisture < profile.minSoilMoisture 
                      ? 'text-amber-400' 
                      : zone.soilMoisture > profile.maxSoilMoisture 
                      ? 'text-rose-400' 
                      : 'text-emerald-400'
                  }`}>
                    {zone.soilMoisture}%
                  </strong>
                </div>

                <input
                  type="range"
                  min={10}
                  max={95}
                  step={1}
                  value={zone.soilMoisture}
                  onChange={(e) => onUpdateZoneMoisture(zone.id, Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />

                {/* Instant Algorithm Feedback */}
                <div className="text-[11px] flex items-center justify-between pt-1 border-t border-slate-700/60">
                  <span className="text-slate-400">Phản hồi thuật toán:</span>
                  <span className={`font-semibold ${
                    decision.shouldWater ? 'text-emerald-300' : 'text-slate-300'
                  }`}>
                    {decision.shouldWater ? `Tưới ${decision.recommendedVolumeMl} ml` : 'Không tưới'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
