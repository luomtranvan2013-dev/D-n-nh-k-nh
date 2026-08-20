import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  SensorData, 
  Zone, 
  ActuatorDevice, 
  PlantProfile, 
  DaySchedule, 
  CustomRule, 
  SystemLog, 
  SystemAlert, 
  UserRole,
  PulseState,
  ScheduleRepeatConfig
} from './types';
import { 
  initialSensorData, 
  initialZones, 
  initialActuators, 
  initialPlantProfiles, 
  initial7DaySchedule, 
  initialCustomRules, 
  initialLogs, 
  initialAlerts,
  mockHistoryData,
  mockSoakComparison
} from './mockData';
import { calculateRecommendedWaterMl } from './services/irrigationEngine';

import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { ScheduleView } from './components/ScheduleView';
import { PlantProfilesView } from './components/PlantProfilesView';
import { RuleEngineView } from './components/RuleEngineView';
import { AnalyticsChartsView } from './components/AnalyticsChartsView';
import { SimulationController } from './components/SimulationController';
import { AiAssistantView } from './components/AiAssistantView';
import { Esp32HardwareView } from './components/Esp32HardwareView';
import { LogsAlertsView } from './components/LogsAlertsView';

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<string>('ai-assistant');
  const [userRole, setUserRole] = useState<UserRole>('admin');

  // Core IoT Greenhouse States
  const [sensorData, setSensorData] = useState<SensorData>(initialSensorData);
  const [zones, setZones] = useState<Zone[]>(initialZones);
  const [devices, setDevices] = useState<ActuatorDevice[]>(initialActuators);
  const [plantProfiles, setPlantProfiles] = useState<PlantProfile[]>(initialPlantProfiles);
  const [schedule, setSchedule] = useState<DaySchedule[]>(initial7DaySchedule);
  const [rules, setRules] = useState<CustomRule[]>(initialCustomRules);
  const [logs, setLogs] = useState<SystemLog[]>(initialLogs);
  const [alerts, setAlerts] = useState<SystemAlert[]>(initialAlerts);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const [repeatConfig, setRepeatConfig] = useState<ScheduleRepeatConfig>({
    enabled: true,
    mode: 'INFINITE',
    totalWeeks: 8,
    currentWeek: 1,
    startDayIndex: 0,
    completedCycles: 0,
    skipOnHighMoistureOrRain: true,
    autoWeatherCompensation: true,
    selectedActiveDays: [0, 1, 2, 3, 4, 5, 6],
    oddWeekFactor: 1.0,
    evenWeekFactor: 0.85
  });

  // Simulation Lab State
  const [simulatedTime, setSimulatedTime] = useState<string>('08:30');
  const [isSimRunning, setIsSimRunning] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1);

  // Pulse & Active Irrigation Cycle State
  const [pulseState, setPulseState] = useState<PulseState>({
    active: false,
    zoneId: null,
    totalVolumeMl: 0,
    deliveredVolumeMl: 0,
    currentPulse: 0,
    totalPulses: 0,
    phase: 'IDLE',
    secondsLeftInPhase: 0
  });

  // Current Day of 7-Day Cycle (0 to 6)
  const [currentDayIndex, setCurrentDayIndex] = useState<number>(3); // Thứ 5

  // Helper to add system log
  const addLog = useCallback((type: SystemLog['type'], message: string, severity: SystemLog['severity'] = 'INFO', waterAmountMl?: number) => {
    const newLog: SystemLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type,
      message,
      severity,
      waterAmountMl
    };
    setLogs(prev => [newLog, ...prev.slice(0, 99)]);
  }, []);

  // Helper to trigger alert
  const triggerAlert = useCallback((title: string, message: string, severity: SystemAlert['severity']) => {
    const newAlert: SystemAlert = {
      id: `alert-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      title,
      message,
      severity,
      resolved: false
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  // Emergency Stop (E-STOP) Master Trigger
  const handleEmergencyStop = () => {
    // 1. Immediately turn off all pumps and valves
    setDevices(prev => prev.map(d => ({ ...d, state: false, isLocked: true })));
    // 2. Abort active pulse cycle
    setPulseState({
      active: false,
      zoneId: null,
      totalVolumeMl: 0,
      deliveredVolumeMl: 0,
      currentPulse: 0,
      totalPulses: 0,
      phase: 'IDLE',
      secondsLeftInPhase: 0
    });
    // 3. Log & Alert
    addLog('FAILSAFE', 'DỪNG KHẨN CẤP (E-STOP) KÍCH HOẠT: Toàn bộ máy bơm và rơ-le đã bị ngắt ngay lập tức!', 'CRITICAL');
    triggerAlert('DỪNG KHẨN CẤP (E-STOP)', 'Toàn bộ thiết bị chấp hành đã bị ngắt cưỡng bức để đảm bảo an toàn.', 'CRITICAL');
  };

  // Toggle Actuator Device (Manual Control with Safety Check)
  const handleToggleDevice = (deviceId: string) => {
    if (userRole === 'viewer') return;

    setDevices(prev => {
      return prev.map(dev => {
        if (dev.id !== deviceId) return dev;

        const nextState = !dev.state;

        // Safety verification if turning on pump
        if (nextState && (dev.type === 'PUMP' || dev.type === 'VALVE')) {
          if (sensorData.waterTankLevel < 15) {
            addLog('FAILSAFE', `Từ chối bật ${dev.name}: Mực nước bồn tưới dưới 15% (Chống cháy bơm).`, 'CRITICAL');
            triggerAlert('Cạn Bồn Nước', `Không thể kích hoạt ${dev.name} vì bồn nước quá thấp.`, 'CRITICAL');
            return dev;
          }
        }

        addLog('ACTUATOR', `Người dùng (${userRole}) chuyển trạng thái ${dev.name} sang ${nextState ? 'BẬT (ON)' : 'TẮT (OFF)'}.`, 'INFO');
        return { ...dev, state: nextState, isLocked: false };
      });
    });
  };

  // Switch Zone Mode (AUTO / MANUAL / OFF)
  const handleSetZoneMode = (zoneId: string, mode: Zone['mode']) => {
    if (userRole === 'viewer') return;
    setZones(prev => prev.map(z => z.id === zoneId ? { ...z, mode } : z));
    addLog('SYSTEM', `Chuyển chế độ vận hành khu vực ${zoneId} sang: ${mode}`, 'INFO');
  };

  // Trigger Smart Pulse Irrigation for a Zone
  const handleStartSmartIrrigation = (zoneId: string) => {
    if (userRole === 'viewer') return;

    const targetZone = zones.find(z => z.id === zoneId);
    if (!targetZone) return;
    const profile = plantProfiles.find(p => p.id === targetZone.plantProfileId) || plantProfiles[0];

    const decision = calculateRecommendedWaterMl(targetZone, profile, sensorData);

    if (!decision.shouldWater) {
      addLog('FAILSAFE', `Hủy lệnh tưới cho ${targetZone.name}: ${decision.reason}`, 'WARNING');
      triggerAlert('Từ Chối Tưới', `${targetZone.name}: ${decision.reason}`, 'WARNING');
      return;
    }

    // Initiate Pulse-Soak Cycle
    const totalMl = decision.recommendedVolumeMl;
    const pulseCount = Math.max(1, Math.ceil(totalMl / 100)); // 100ml per pulse

    setPulseState({
      active: true,
      zoneId,
      totalVolumeMl: totalMl,
      deliveredVolumeMl: 0,
      currentPulse: 1,
      totalPulses: pulseCount,
      phase: 'PULSING',
      secondsLeftInPhase: 12 // 12 seconds per pulse burst
    });

    // Turn on pump for target zone
    setDevices(prev => prev.map(d => {
      if (d.zoneId === zoneId && d.type === 'PUMP') {
        return { ...d, state: true };
      }
      return d;
    }));

    addLog('IRRIGATION', `Bắt đầu chu trình tưới ngắt quãng (Pulse-Soak) ${totalMl}ml chia ${pulseCount} đợt cho ${targetZone.name}.`, 'INFO', totalMl);
  };

  // Reset schedule repeat cycle
  const handleResetCycle = () => {
    setCurrentDayIndex(0);
    setRepeatConfig(prev => ({
      ...prev,
      currentWeek: 1,
      completedCycles: 0
    }));
    addLog('SYSTEM', 'Đã đặt lại tiến trình chu kỳ 7 ngày về Tuần 1 / Thứ Hai.', 'INFO');
  };

  // Pulse & Soak Timer Effect (Real-time seconds tick)
  useEffect(() => {
    if (!pulseState.active) return;

    const interval = setInterval(() => {
      setPulseState(prev => {
        if (!prev.active) return prev;

        if (prev.secondsLeftInPhase > 1) {
          return { ...prev, secondsLeftInPhase: prev.secondsLeftInPhase - 1 };
        }

        // Phase Transition
        if (prev.phase === 'PULSING') {
          const mlPerPulse = Math.round(prev.totalVolumeMl / prev.totalPulses);
          const newDelivered = Math.min(prev.totalVolumeMl, prev.deliveredVolumeMl + mlPerPulse);

          // Turn off pump during SOAK phase
          setDevices(devs => devs.map(d => (d.zoneId === prev.zoneId && d.type === 'PUMP' ? { ...d, state: false } : d)));

          // Increase soil moisture slightly per pulse
          if (prev.zoneId) {
            setZones(zList => zList.map(z => {
              if (z.id === prev.zoneId) {
                return { ...z, soilMoisture: Math.min(95, z.soilMoisture + Math.round(15 / prev.totalPulses)) };
              }
              return z;
            }));
          }

          if (prev.currentPulse >= prev.totalPulses) {
            // Completed all pulses
            addLog('IRRIGATION', `Hoàn thành chu trình tưới thông minh (${prev.totalVolumeMl} ml). Đất đang ngấm đều.`, 'INFO', prev.totalVolumeMl);
            return {
              active: false,
              zoneId: null,
              totalVolumeMl: 0,
              deliveredVolumeMl: prev.totalVolumeMl,
              currentPulse: 0,
              totalPulses: 0,
              phase: 'IDLE',
              secondsLeftInPhase: 0
            };
          } else {
            // Enter SOAK phase for 8 seconds
            return {
              ...prev,
              deliveredVolumeMl: newDelivered,
              phase: 'SOAKING',
              secondsLeftInPhase: 8
            };
          }
        } else if (prev.phase === 'SOAKING') {
          // Resume next PULSE
          setDevices(devs => devs.map(d => (d.zoneId === prev.zoneId && d.type === 'PUMP' ? { ...d, state: true } : d)));
          return {
            ...prev,
            currentPulse: prev.currentPulse + 1,
            phase: 'PULSING',
            secondsLeftInPhase: 12
          };
        }

        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [pulseState.active, addLog]);

  // Simulation Clock & Auto Rules Ticker Effect
  useEffect(() => {
    if (!isSimRunning) return;

    const interval = setInterval(() => {
      // Advance simulated time
      setSimulatedTime(prevTime => {
        const [h, m] = prevTime.split(':').map(Number);
        const nextMin = (m + 5 * simSpeed) % 60;
        const addHour = Math.floor((m + 5 * simSpeed) / 60);
        const nextHour = (h + addHour) % 24;

        if (nextHour < h) {
          // Next day in 7-day schedule
          setCurrentDayIndex(d => {
            if (d >= 6) {
              // Reached end of 7-day schedule (Sunday)
              if (repeatConfig.enabled) {
                setRepeatConfig(prev => {
                  const nextWeek = prev.mode === 'FIXED_WEEKS'
                    ? (prev.currentWeek >= prev.totalWeeks ? 1 : prev.currentWeek + 1)
                    : prev.currentWeek + 1;
                  return {
                    ...prev,
                    completedCycles: prev.completedCycles + 1,
                    currentWeek: nextWeek
                  };
                });
                addLog('SYSTEM', `Hoàn thành chu kỳ 7 ngày! Tự động lặp lại chu kỳ mới (Bắt đầu Thứ Hai).`, 'INFO');
                return 0; // Wrap back to Monday
              } else {
                addLog('SYSTEM', `Hoàn thành chu kỳ 7 ngày. Lặp lại đang tắt (Giữ nguyên ngày cuối).`, 'INFO');
                return 6;
              }
            }
            return d + 1;
          });
        }

        const formatted = `${String(nextHour).padStart(2, '0')}:${String(nextMin).padStart(2, '0')}`;
        return formatted;
      });

      // Natural gradual drying of soil moisture
      setZones(prevZones => prevZones.map(zone => {
        if (pulseState.active && pulseState.zoneId === zone.id) return zone;
        // Evaporation rate higher if hot
        const dryRate = sensorData.airTemp > 30 ? 0.2 : 0.08;
        return {
          ...zone,
          soilMoisture: Math.max(15, Number((zone.soilMoisture - dryRate * (simSpeed / 5)).toFixed(1)))
        };
      }));

    }, 3000 / simSpeed);

    return () => clearInterval(interval);
  }, [isSimRunning, simSpeed, sensorData.airTemp, pulseState.active, pulseState.zoneId, repeatConfig.enabled, repeatConfig.mode, repeatConfig.totalWeeks, repeatConfig.currentWeek, addLog]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        userRole={userRole}
        setUserRole={setUserRole}
        onEmergencyStop={handleEmergencyStop}
        isOfflineMode={isOfflineMode}
      />

      {/* Main App Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {currentTab === 'dashboard' && (
          <Dashboard
            sensorData={sensorData}
            zones={zones}
            devices={devices}
            plantProfiles={plantProfiles}
            onToggleDevice={handleToggleDevice}
            onSetZoneMode={handleSetZoneMode}
            onStartSmartIrrigation={handleStartSmartIrrigation}
            pulseState={pulseState}
            userRole={userRole}
            isOfflineMode={isOfflineMode}
          />
        )}

        {currentTab === 'schedule' && (
          <ScheduleView
            schedule={schedule}
            onUpdateSchedule={setSchedule}
            zones={zones}
            currentDayIndex={currentDayIndex}
            userRole={userRole}
            repeatConfig={repeatConfig}
            onUpdateRepeatConfig={setRepeatConfig}
            onResetCycle={handleResetCycle}
            onAddLog={addLog}
          />
        )}

        {currentTab === 'profiles' && (
          <PlantProfilesView
            profiles={plantProfiles}
            onUpdateProfiles={setPlantProfiles}
            userRole={userRole}
            sensorData={sensorData}
            zones={zones}
            onAddLog={addLog}
          />
        )}

        {currentTab === 'rules' && (
          <RuleEngineView
            rules={rules}
            onUpdateRules={setRules}
            sensorData={sensorData}
            zones={zones}
            userRole={userRole}
          />
        )}

        {currentTab === 'analytics' && (
          <AnalyticsChartsView
            historyData={mockHistoryData}
            soakData={mockSoakComparison}
            zones={zones}
          />
        )}

        {currentTab === 'simulation' && (
          <SimulationController
            sensorData={sensorData}
            onUpdateSensorData={(newData) => setSensorData(prev => ({ ...prev, ...newData }))}
            zones={zones}
            onUpdateZoneMoisture={(zoneId, moisture) => {
              setZones(prev => prev.map(z => z.id === zoneId ? { ...z, soilMoisture: moisture } : z));
            }}
            plantProfiles={plantProfiles}
            simulatedTime={simulatedTime}
            onSetSimulatedTime={setSimulatedTime}
            isSimRunning={isSimRunning}
            onToggleSimRunning={() => setIsSimRunning(!isSimRunning)}
            simSpeed={simSpeed}
            onSetSimSpeed={setSimSpeed}
            onResetDefaults={() => {
              setSensorData(initialSensorData);
              setZones(initialZones);
              setDevices(initialActuators);
              addLog('SYSTEM', 'Khôi phục thông số cảm biến và vùng trồng về mặc định ban đầu.', 'INFO');
            }}
          />
        )}

        {(currentTab === 'ai' || currentTab === 'ai-assistant') && (
          <AiAssistantView
            sensorData={sensorData}
            zones={zones}
            selectedZoneId={zones[0]?.id || 'zone-a'}
            plantProfiles={plantProfiles}
            scheduleInfo={`Lịch ngày ${currentDayIndex + 1}: ${schedule[currentDayIndex]?.actions?.length || 0} hành động.`}
            devices={devices}
            onToggleDevice={handleToggleDevice}
            onAddLog={addLog}
            userRole={userRole}
            onUpdateProfiles={setPlantProfiles}
          />
        )}

        {(currentTab === 'esp32' || currentTab === 'mqtt-hardware') && (
          <Esp32HardwareView
            sensorData={sensorData}
            devices={devices}
            zones={zones}
            isOfflineMode={isOfflineMode}
            onToggleOfflineMode={() => {
              const next = !isOfflineMode;
              setIsOfflineMode(next);
              addLog('SYSTEM', `Chuyển trạng thái kết nối phần cứng sang: ${next ? 'OFFLINE AUTONOMOUS' : 'ONLINE CLOUD SYNC'}`, 'WARNING');
            }}
          />
        )}

        {currentTab === 'logs' && (
          <LogsAlertsView
            logs={logs}
            alerts={alerts}
            onDismissAlert={(id) => setAlerts(prev => prev.filter(a => a.id !== id))}
            onClearLogs={() => {
              setLogs([]);
              addLog('SYSTEM', 'Đã xóa toàn bộ lịch sử sự kiện.', 'INFO');
            }}
          />
        )}
      </main>
    </div>
  );
}
