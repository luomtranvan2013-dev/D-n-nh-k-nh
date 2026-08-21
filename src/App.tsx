import React, { useState, useEffect, useCallback } from 'react';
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
  ScheduleRepeatConfig,
  CropBatch,
  FertigationRecipe,
  FertigationMixMode,
  HardwareComponentHealth,
  CameraAnomalyDetection,
  FarmEfficiencyAnalytics,
  IrrigationBrainDecision,
  GrowthStage,
  CareLogEntry,
  BotActionPreview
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
  mockSoakComparison,
  INITIAL_CROP_BATCHES,
  INITIAL_FERTIGATION_RECIPES,
  INITIAL_HARDWARE_HEALTH,
  INITIAL_CAMERA_ANOMALIES,
  INITIAL_FARM_EFFICIENCY
} from './mockData';
import { calculateRecommendedWaterMl } from './services/irrigationEngine';
import { evaluateIrrigationDecisionBrain } from './services/irrigationDecisionBrain';

import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { DigitalTwinView } from './components/DigitalTwinView';
import { DecisionEngineExplainModal } from './components/DecisionEngineExplainModal';
import { FertigationController } from './components/FertigationController';
import { CropBatchLogsView } from './components/CropBatchLogsView';
import { ZoneCameraAiMonitor } from './components/ZoneCameraAiMonitor';
import { DeviceHealthAndFailsafeView } from './components/DeviceHealthAndFailsafeView';
import { FarmEfficiencyView } from './components/FarmEfficiencyView';
import { SystemWideBotModal } from './components/SystemWideBotModal';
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
  const [currentTab, setCurrentTab] = useState<string>('digital-twin');
  const [userRole, setUserRole] = useState<UserRole>('owner');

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
  const [isEmergencyStopped, setIsEmergencyStopped] = useState<boolean>(false);

  // New Advanced State Modules
  const [cropBatches, setCropBatches] = useState<CropBatch[]>(INITIAL_CROP_BATCHES);
  const [fertigationRecipes, setFertigationRecipes] = useState<FertigationRecipe[]>(INITIAL_FERTIGATION_RECIPES);
  const [hardwareHealth, setHardwareHealth] = useState<HardwareComponentHealth[]>(INITIAL_HARDWARE_HEALTH);
  const [cameraAnomalies, setCameraAnomalies] = useState<CameraAnomalyDetection[]>(INITIAL_CAMERA_ANOMALIES);
  const [farmEfficiency, setFarmEfficiency] = useState<FarmEfficiencyAnalytics>(INITIAL_FARM_EFFICIENCY);

  // Modals
  const [isExplainModalOpen, setIsExplainModalOpen] = useState<boolean>(false);
  const [explainDecision, setExplainDecision] = useState<IrrigationBrainDecision | null>(null);
  const [isCheckbotOpen, setIsCheckbotOpen] = useState<boolean>(false);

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

  // Emergency stop toggle
  const handleEmergencyStop = () => {
    const next = !isEmergencyStopped;
    setIsEmergencyStopped(next);
    if (next) {
      setDevices(prev => prev.map(d => ({ ...d, state: false, isLocked: true })));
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
      addLog('FAILSAFE', 'KÍCH HOẠT NGẮT KHẨN CẤP (E-STOP). Mọi máy bơm và van điện từ đã bị khóa an toàn!', 'CRITICAL');
      triggerAlert('DỪNG KHẨN CẤP (E-STOP)', 'Toàn bộ thiết bị chấp hành đã bị ngắt cưỡng bức để đảm bảo an toàn.', 'CRITICAL');
    } else {
      addLog('SYSTEM', 'Khôi phục hệ thống từ chế độ ngắt khẩn cấp. Các thiết bị sẵn sàng hoạt động.', 'INFO');
    }
  };

  // Toggle Actuator Device (Manual Control with Safety Check)
  const handleToggleDevice = (deviceId: string) => {
    if (userRole === 'viewer') return;
    if (isEmergencyStopped) {
      addLog('FAILSAFE', 'Không thể bật thiết bị khi hệ thống đang trong trạng thái ngắt khẩn cấp E-STOP!', 'CRITICAL');
      return;
    }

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

  // Change Zone Mode
  const handleSetZoneMode = (zoneId: string, mode: Zone['mode']) => {
    if (userRole === 'viewer') return;
    setZones(prev => prev.map(z => z.id === zoneId ? { ...z, mode } : z));
    addLog('SYSTEM', `Đổi chế độ khu vực [${zoneId}] sang: ${mode}`, 'INFO');
  };

  // Trigger Smart Irrigation
  const handleStartSmartIrrigation = (zoneId: string, customMl?: number) => {
    if (isEmergencyStopped) {
      addLog('FAILSAFE', 'Hệ thống đang ngắt khẩn cấp, hủy lệnh tưới!', 'CRITICAL');
      return;
    }

    const targetZone = zones.find(z => z.id === zoneId);
    const targetProfile = plantProfiles.find(p => p.id === targetZone?.plantProfileId);
    const targetBatch = cropBatches.find(b => b.zoneId === zoneId);

    if (!targetZone || !targetProfile) return;

    // Run Decision Brain Engine
    const decision = evaluateIrrigationDecisionBrain(targetZone, targetProfile, sensorData, targetBatch);
    
    if (decision.failsafeTriggered) {
      addLog('FAILSAFE', `KHÓA AN TOÀN FAILSAFE CHO ${targetZone.name}: ${decision.failsafeReason || decision.humanExplanation}`, 'CRITICAL');
      triggerAlert(`Khóa An Toàn ${targetZone.name}`, decision.humanExplanation, 'CRITICAL');
      return;
    }

    const volume = customMl || decision.targetVolumeMl;
    const pulseCount = decision.pulsePlan.pulsesCount;

    setPulseState({
      active: true,
      zoneId,
      totalVolumeMl: volume,
      deliveredVolumeMl: 0,
      currentPulse: 1,
      totalPulses: pulseCount,
      phase: 'PULSING',
      secondsLeftInPhase: 12
    });

    // Turn on zone pump
    setDevices(prev => prev.map(d => (d.zoneId === zoneId && d.type === 'PUMP' ? { ...d, state: true } : d)));

    // Increase soil moisture slightly
    setZones(prev => prev.map(z => z.id === zoneId ? { ...z, soilMoisture: Math.min(95, z.soilMoisture + 15), lastWatered: 'Vừa xong' } : z));

    addLog('IRRIGATION', `Bắt đầu chu trình tưới thông minh (${volume} ml) cho [${targetZone.name}] chia làm ${pulseCount} xung tưới-ngấm.`, 'INFO', volume);
  };

  // Explain decision handler
  const handleOpenExplainModal = (zoneId: string) => {
    const targetZone = zones.find(z => z.id === zoneId) || zones[0];
    const targetProfile = plantProfiles.find(p => p.id === targetZone.plantProfileId) || plantProfiles[0];
    const targetBatch = cropBatches.find(b => b.zoneId === zoneId);
    const decision = evaluateIrrigationDecisionBrain(targetZone, targetProfile, sensorData, targetBatch);
    setExplainDecision(decision);
    setIsExplainModalOpen(true);
  };

  // Fertigation execution
  const handleExecuteFertigation = (zoneId: string, mode: FertigationMixMode, totalLiters: number) => {
    const targetZone = zones.find(z => z.id === zoneId) || zones[0];
    handleStartSmartIrrigation(zoneId, Math.round((totalLiters * 1000) / (targetZone.potCount || 30)));
    addLog('IRRIGATION', `Kích hoạt Fertigation chế độ ${mode} cho ${targetZone.name} với tổng lưu lượng ${totalLiters} Lít.`, 'INFO', totalLiters * 1000);
  };

  // Add Care Log Entry
  const handleAddCareLog = (batchId: string, log: Omit<CareLogEntry, 'id'>) => {
    const entry: CareLogEntry = {
      ...log,
      id: `log-${Date.now()}`
    };
    setCropBatches(prev => prev.map(b => {
      if (b.id === batchId) {
        return {
          ...b,
          careLogs: [entry, ...b.careLogs]
        };
      }
      return b;
    }));
    addLog('SYSTEM', `Thêm nhật ký chăm sóc [${log.title}] cho lô cây trồng.`, 'INFO');
  };

  // Update Batch Growth Stage
  const handleUpdateBatchStage = (batchId: string, stage: GrowthStage) => {
    setCropBatches(prev => prev.map(b => {
      if (b.id === batchId) {
        return { ...b, currentStage: stage };
      }
      return b;
    }));
    addLog('SYSTEM', `Cập nhật giai đoạn sinh trưởng của lô cây sang: ${stage}. Bộ não quyết định đã tự động điều chỉnh hệ số tưới!`, 'INFO');
  };

  // Camera Anomaly Confirmation / Reject
  const handleConfirmAnomaly = (id: string, actionTaken: string) => {
    setCameraAnomalies(prev => prev.map(a => {
      if (a.id === id) {
        return {
          ...a,
          userConfirmation: 'CONFIRMED_ACTION',
          confirmedBy: userRole === 'owner' ? 'Chủ Nhà Vườn' : 'Kỹ Thuật Viên',
          confirmedAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        };
      }
      return a;
    }));
    addLog('AI_PEST', `Chủ vườn đã phê duyệt hành động xử lý sâu bệnh: ${actionTaken}`, 'WARNING');
  };

  const handleRejectAnomaly = (id: string) => {
    setCameraAnomalies(prev => prev.map(a => {
      if (a.id === id) {
        return { ...a, userConfirmation: 'REJECTED_FALSE_ALARM' };
      }
      return a;
    }));
    addLog('AI_PEST', `Đã đánh dấu cảnh báo camera ${id} là Báo động giả.`, 'INFO');
  };

  // Resolve Alert
  const handleResolveAlert = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a));
    addLog('SYSTEM', `Đã xử lý xong cảnh báo ${id}`, 'INFO');
  };

  // Bot action executor
  const handleExecuteBotAction = (preview: BotActionPreview) => {
    if (preview.actionType === 'TRIGGER_WATER') {
      const vol = preview.parameters.volumePerPlantMl || 300;
      handleStartSmartIrrigation(preview.targetZoneId, vol);
    }
  };

  const handleResetCycle = () => {
    setCurrentDayIndex(0);
    setRepeatConfig(prev => ({
      ...prev,
      completedCycles: 0,
      currentWeek: 1
    }));
    addLog('SYSTEM', 'Đã đặt lại chu kỳ 7 ngày về Thứ Hai (Tuần 1).', 'INFO');
  };

  // Background Tick for Pulse-Soak Irrigation
  useEffect(() => {
    if (!pulseState.active) return;

    const interval = setInterval(() => {
      setPulseState(prev => {
        if (!prev.active || !prev.zoneId) return prev;

        if (prev.secondsLeftInPhase > 1) {
          return {
            ...prev,
            secondsLeftInPhase: prev.secondsLeftInPhase - 1
          };
        }

        // Phase finished: Transition between PULSING and SOAKING
        if (prev.phase === 'PULSING') {
          // Finished a pulse: Turn off pump for soaking
          setDevices(devs => devs.map(d => (d.zoneId === prev.zoneId && d.type === 'PUMP' ? { ...d, state: false } : d)));
          const newDelivered = Math.min(prev.totalVolumeMl, Math.round((prev.totalVolumeMl / prev.totalPulses) * prev.currentPulse));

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
        isSimulating={isSimRunning}
        setIsSimulating={setIsSimRunning}
        simulatedTime={simulatedTime}
        isEmergencyStopped={isEmergencyStopped}
        onEmergencyStop={handleEmergencyStop}
        unreadAlertCount={alerts.filter(a => !a.resolved).length}
        isOnline={!isOfflineMode}
        onOpenCheckbot={() => setIsCheckbotOpen(true)}
        currentDayIndex={currentDayIndex}
        repeatConfig={repeatConfig}
      />

      {/* Main App Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Tab 1: Dashboard */}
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

        {/* Tab 2: Digital Twin Blueprint */}
        {currentTab === 'digital-twin' && (
          <DigitalTwinView
            zones={zones}
            plantProfiles={plantProfiles}
            sensorData={sensorData}
            actuators={devices}
            cropBatches={cropBatches}
            onStartSmartIrrigation={handleStartSmartIrrigation}
            onToggleActuator={handleToggleDevice}
            onOpenExplainDecision={handleOpenExplainModal}
          />
        )}

        {/* Tab 3: Fertigation & Flow Meter Precision */}
        {currentTab === 'fertigation' && (
          <FertigationController
            zones={zones}
            plantProfiles={plantProfiles}
            sensorData={sensorData}
            recipes={fertigationRecipes}
            actuators={devices}
            onExecuteFertigation={handleExecuteFertigation}
            isWateringActive={pulseState.active}
          />
        )}

        {/* Tab 4: Crop Batches & Lifecycle Logs */}
        {currentTab === 'batches' && (
          <CropBatchLogsView
            cropBatches={cropBatches}
            zones={zones}
            plantProfiles={plantProfiles}
            onAddCareLog={handleAddCareLog}
            onUpdateBatchStage={handleUpdateBatchStage}
          />
        )}

        {/* Tab 5: Camera AI Vision Monitor */}
        {currentTab === 'camera-ai' && (
          <ZoneCameraAiMonitor
            zones={zones}
            anomalies={cameraAnomalies}
            onConfirmAnomaly={handleConfirmAnomaly}
            onRejectAnomaly={handleRejectAnomaly}
          />
        )}

        {/* Tab 6: Schedule 7-Day */}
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

        {/* Tab 7: Plant Profiles */}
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

        {/* Tab 8: Rule Engine */}
        {currentTab === 'rules' && (
          <RuleEngineView
            rules={rules}
            onUpdateRules={setRules}
            sensorData={sensorData}
            zones={zones}
            userRole={userRole}
          />
        )}

        {/* Tab 9: Farm Economics & Production Efficiency */}
        {currentTab === 'farm-economics' && (
          <FarmEfficiencyView
            efficiency={farmEfficiency}
            zones={zones}
          />
        )}

        {/* Tab 10: Device Health & 3-Tier Failsafe */}
        {currentTab === 'device-health' && (
          <DeviceHealthAndFailsafeView
            hardwareHealth={hardwareHealth}
            isEmergencyStopped={isEmergencyStopped}
            onToggleEmergencyStop={handleEmergencyStop}
            alerts={alerts}
            onResolveAlert={handleResolveAlert}
            logs={logs}
          />
        )}

        {/* Tab 11: Analytics Sensor Charts */}
        {currentTab === 'analytics' && (
          <AnalyticsChartsView
            historyData={mockHistoryData}
            soakData={mockSoakComparison}
            zones={zones}
          />
        )}

        {/* Tab 12: IoT Simulation Sandbox */}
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

        {/* Tab 13: AI Pest Matrix & IPM */}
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

        {/* Tab 14: ESP32 Hardware & MQTT */}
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

        {/* Tab 15: Logs & Alerts */}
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

      {/* Decision Engine Explain Modal */}
      {explainDecision && (
        <DecisionEngineExplainModal
          isOpen={isExplainModalOpen}
          onClose={() => setIsExplainModalOpen(false)}
          decision={explainDecision}
        />
      )}

      {/* Natural Language System-Wide Checkbot Modal */}
      <SystemWideBotModal
        isOpen={isCheckbotOpen}
        onClose={() => setIsCheckbotOpen(false)}
        zones={zones}
        plantProfiles={plantProfiles}
        sensorData={sensorData}
        cropBatches={cropBatches}
        onExecuteBotAction={handleExecuteBotAction}
      />
    </div>
  );
}
