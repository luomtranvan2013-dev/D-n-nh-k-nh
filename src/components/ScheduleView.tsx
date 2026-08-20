import React, { useState } from 'react';
import { 
  DaySchedule, 
  ScheduleAction, 
  ActionType, 
  Zone, 
  UserRole,
  ScheduleRepeatConfig,
  ScheduleRepeatMode
} from '../types';
import { 
  Calendar, 
  Plus, 
  Trash2, 
  Edit3, 
  Clock, 
  Droplets, 
  FlaskConical, 
  Wind, 
  CloudRain, 
  Lightbulb, 
  ShieldAlert, 
  RotateCw,
  Sliders,
  CheckCircle2,
  X,
  Copy,
  Layers,
  Sparkles,
  RefreshCw,
  Settings,
  ChevronRight,
  Info,
  Check,
  CalendarDays,
  Gauge
} from 'lucide-react';

interface ScheduleViewProps {
  schedule: DaySchedule[];
  onUpdateSchedule: (newSchedule: DaySchedule[]) => void;
  zones: Zone[];
  currentDayIndex: number;
  userRole: UserRole;
  repeatConfig: ScheduleRepeatConfig;
  onUpdateRepeatConfig: (config: ScheduleRepeatConfig) => void;
  onResetCycle?: () => void;
  onAddLog?: (type: any, message: string, severity?: any) => void;
}

const DAY_NAMES = [
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
  'Chủ Nhật'
];

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  schedule,
  onUpdateSchedule,
  zones,
  currentDayIndex,
  userRole,
  repeatConfig,
  onUpdateRepeatConfig,
  onResetCycle,
  onAddLog
}) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(currentDayIndex);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingAction, setEditingAction] = useState<ScheduleAction | null>(null);

  // Repeat Setup Modal / Panel state
  const [isRepeatSetupOpen, setIsRepeatSetupOpen] = useState<boolean>(false);
  const [isCopyToolOpen, setIsCopyToolOpen] = useState<boolean>(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState<boolean>(false);
  const [copySourceDay, setCopySourceDay] = useState<number>(0);
  const [copyTargetDays, setCopyTargetDays] = useState<number[]>([1, 2, 3, 4, 5, 6]);
  const [copySuccessMsg, setCopySuccessMsg] = useState<string | null>(null);

  // Form state for Action
  const [formTime, setFormTime] = useState<string>('06:00');
  const [formType, setFormType] = useState<ActionType>('WATER');
  const [formZoneId, setFormZoneId] = useState<string>(zones[0]?.id || 'zone-a');
  const [formVolume, setFormVolume] = useState<number>(250);
  const [formDuration, setFormDuration] = useState<number>(15);
  const [formOnlyBelow, setFormOnlyBelow] = useState<number>(60);
  const [formStopAbove, setFormStopAbove] = useState<number>(68);
  const [formMaxRuntime, setFormMaxRuntime] = useState<number>(45);
  const [formDesc, setFormDesc] = useState<string>('');

  const isReadOnly = userRole === 'viewer';
  const selectedDay = schedule.find(d => d.dayIndex === selectedDayIndex) || schedule[0];

  const handleOpenAdd = () => {
    setEditingAction(null);
    setFormTime('06:00');
    setFormType('WATER');
    setFormZoneId(zones[0]?.id || 'zone-a');
    setFormVolume(250);
    setFormDuration(15);
    setFormOnlyBelow(60);
    setFormStopAbove(68);
    setFormMaxRuntime(45);
    setFormDesc('Tưới nước theo lịch định kỳ');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (action: ScheduleAction) => {
    setEditingAction(action);
    setFormTime(action.time);
    setFormType(action.type);
    setFormZoneId(action.zoneId);
    setFormVolume(action.targetVolumeMl || 250);
    setFormDuration(action.durationSeconds || 15);
    setFormOnlyBelow(action.onlyIfSoilMoistureBelow || 60);
    setFormStopAbove(action.stopWhenSoilMoistureAbove || 68);
    setFormMaxRuntime(action.maxRuntimeSeconds || 45);
    setFormDesc(action.description || '');
    setIsModalOpen(true);
  };

  const handleSaveAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;

    const actionData: ScheduleAction = {
      id: editingAction ? editingAction.id : `sch-${selectedDayIndex}-${Date.now()}`,
      dayIndex: selectedDayIndex,
      time: formTime,
      type: formType,
      zoneId: formZoneId,
      targetVolumeMl: formType === 'WATER' || formType.startsWith('NUTRIENT') ? formVolume : undefined,
      durationSeconds: formDuration,
      onlyIfSoilMoistureBelow: formOnlyBelow,
      stopWhenSoilMoistureAbove: formStopAbove,
      maxRuntimeSeconds: formMaxRuntime,
      enabled: editingAction ? editingAction.enabled : true,
      description: formDesc || `${formType} lúc ${formTime}`
    };

    const newSchedule = schedule.map(day => {
      if (day.dayIndex !== selectedDayIndex) return day;

      if (editingAction) {
        return {
          ...day,
          actions: day.actions.map(a => a.id === editingAction.id ? actionData : a).sort((a, b) => a.time.localeCompare(b.time))
        };
      } else {
        return {
          ...day,
          actions: [...day.actions, actionData].sort((a, b) => a.time.localeCompare(b.time))
        };
      }
    });

    onUpdateSchedule(newSchedule);
    setIsModalOpen(false);

    if (onAddLog) {
      onAddLog('SYSTEM', `${editingAction ? 'Cập nhật' : 'Thêm mới'} hành động lịch tưới lúc ${formTime} cho ${DAY_NAMES[selectedDayIndex]}.`, 'INFO');
    }
  };

  const handleDeleteAction = (actionId: string) => {
    if (isReadOnly) return;
    const newSchedule = schedule.map(day => {
      if (day.dayIndex !== selectedDayIndex) return day;
      return {
        ...day,
        actions: day.actions.filter(a => a.id !== actionId)
      };
    });
    onUpdateSchedule(newSchedule);
  };

  const handleToggleAction = (actionId: string) => {
    if (isReadOnly) return;
    const newSchedule = schedule.map(day => {
      if (day.dayIndex !== selectedDayIndex) return day;
      return {
        ...day,
        actions: day.actions.map(a => a.id === actionId ? { ...a, enabled: !a.enabled } : a)
      };
    });
    onUpdateSchedule(newSchedule);
  };

  // Quick Copy Schedule from one day to multiple target days
  const handleExecuteCopy = () => {
    if (isReadOnly) return;
    const sourceDaySchedule = schedule.find(d => d.dayIndex === copySourceDay);
    if (!sourceDaySchedule) return;

    const newSchedule = schedule.map(day => {
      if (!copyTargetDays.includes(day.dayIndex) || day.dayIndex === copySourceDay) {
        return day;
      }
      // Clone actions with new IDs and target day index
      const clonedActions = sourceDaySchedule.actions.map(act => ({
        ...act,
        id: `sch-${day.dayIndex}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        dayIndex: day.dayIndex
      }));

      return {
        ...day,
        actions: clonedActions
      };
    });

    onUpdateSchedule(newSchedule);
    setIsCopyToolOpen(false);
    setCopySuccessMsg(`Đã sao chép thành công lịch từ ${DAY_NAMES[copySourceDay]} sang ${copyTargetDays.length} ngày đã chọn!`);
    
    if (onAddLog) {
      onAddLog('SYSTEM', `Sao chép đồng bộ lịch tưới từ ${DAY_NAMES[copySourceDay]} sang ${copyTargetDays.map(d => DAY_NAMES[d]).join(', ')}.`, 'INFO');
    }

    setTimeout(() => setCopySuccessMsg(null), 5000);
  };

  // Apply predefined 7-day agricultural templates
  const handleApplyTemplate = (templateKey: 'leafy' | 'tomato' | 'strawberry' | 'alternate') => {
    if (isReadOnly) return;

    let newSchedule: DaySchedule[] = [];

    if (templateKey === 'leafy') {
      // Leafy Greens: Water daily morning & afternoon, mist at noon
      newSchedule = Array.from({ length: 7 }, (_, i) => ({
        dayIndex: i,
        dayLabel: `Ngày ${i + 1} (${DAY_NAMES[i]})`,
        actions: [
          {
            id: `tpl-leafy-1-${i}`,
            dayIndex: i,
            time: '06:30',
            type: 'WATER',
            zoneId: 'zone-b',
            targetVolumeMl: 250,
            durationSeconds: 12,
            onlyIfSoilMoistureBelow: 70,
            stopWhenSoilMoistureAbove: 80,
            maxRuntimeSeconds: 30,
            enabled: true,
            description: 'Tưới sáng tiêu chuẩn cho Rau ăn lá'
          },
          {
            id: `tpl-leafy-2-${i}`,
            dayIndex: i,
            time: '11:30',
            type: 'MIST',
            zoneId: 'zone-b',
            durationSeconds: 15,
            onlyIfSoilMoistureBelow: 85,
            stopWhenSoilMoistureAbove: 90,
            maxRuntimeSeconds: 20,
            enabled: true,
            description: 'Phun sương hạ nhiệt buổi trưa'
          },
          {
            id: `tpl-leafy-3-${i}`,
            dayIndex: i,
            time: '16:00',
            type: 'WATER',
            zoneId: 'zone-b',
            targetVolumeMl: 200,
            durationSeconds: 10,
            onlyIfSoilMoistureBelow: 65,
            stopWhenSoilMoistureAbove: 75,
            maxRuntimeSeconds: 25,
            enabled: true,
            description: 'Tưới bổ sung chiều mát'
          }
        ]
      }));
    } else if (templateKey === 'tomato') {
      // Tomato Fruit stage: Morning watering, Nutrients A & B alternate
      newSchedule = Array.from({ length: 7 }, (_, i) => {
        const isNutrientDay = i === 0 || i === 2 || i === 4; // Mon, Wed, Fri
        const isNutrientBDay = i === 1 || i === 5; // Tue, Sat
        const actions: ScheduleAction[] = [
          {
            id: `tpl-tom-water-${i}`,
            dayIndex: i,
            time: '06:00',
            type: 'WATER',
            zoneId: 'zone-a',
            targetVolumeMl: 300,
            durationSeconds: 15,
            onlyIfSoilMoistureBelow: 60,
            stopWhenSoilMoistureAbove: 68,
            maxRuntimeSeconds: 40,
            enabled: true,
            description: 'Tưới Pulse-Soak sáng cho Cà chua'
          }
        ];

        if (isNutrientDay) {
          actions.push({
            id: `tpl-tom-nutrA-${i}`,
            dayIndex: i,
            time: '17:30',
            type: 'NUTRIENT_A',
            zoneId: 'zone-a',
            targetVolumeMl: 120,
            durationSeconds: 12,
            onlyIfSoilMoistureBelow: 65,
            stopWhenSoilMoistureAbove: 72,
            maxRuntimeSeconds: 30,
            enabled: true,
            description: 'Châm dinh dưỡng Canxi/Kali nuôi quả'
          });
        }

        if (isNutrientBDay) {
          actions.push({
            id: `tpl-tom-nutrB-${i}`,
            dayIndex: i,
            time: '17:30',
            type: 'NUTRIENT_B',
            zoneId: 'zone-a',
            targetVolumeMl: 100,
            durationSeconds: 10,
            onlyIfSoilMoistureBelow: 65,
            stopWhenSoilMoistureAbove: 72,
            maxRuntimeSeconds: 30,
            enabled: true,
            description: 'Châm vi lượng & Magie chống vàng lá'
          });
        }

        return {
          dayIndex: i,
          dayLabel: `Ngày ${i + 1} (${DAY_NAMES[i]})`,
          actions
        };
      });
    } else if (templateKey === 'strawberry') {
      // Strawberry: Micro-dosing in morning and check
      newSchedule = Array.from({ length: 7 }, (_, i) => ({
        dayIndex: i,
        dayLabel: `Ngày ${i + 1} (${DAY_NAMES[i]})`,
        actions: [
          {
            id: `tpl-straw-1-${i}`,
            dayIndex: i,
            time: '07:00',
            type: 'WATER',
            zoneId: 'zone-c',
            targetVolumeMl: 180,
            durationSeconds: 8,
            onlyIfSoilMoistureBelow: 55,
            stopWhenSoilMoistureAbove: 65,
            maxRuntimeSeconds: 20,
            enabled: true,
            description: 'Tưới nhỏ giọt phân liều gốc Dâu tây'
          },
          {
            id: `tpl-straw-2-${i}`,
            dayIndex: i,
            time: '14:00',
            type: 'CHECK_ONLY',
            zoneId: 'zone-c',
            onlyIfSoilMoistureBelow: 50,
            stopWhenSoilMoistureAbove: 60,
            maxRuntimeSeconds: 20,
            enabled: true,
            description: 'Kiểm tra độ ẩm chiều nắng'
          }
        ]
      }));
    } else {
      // Alternate days (Mon, Wed, Fri, Sun)
      newSchedule = Array.from({ length: 7 }, (_, i) => {
        const isWaterDay = i % 2 === 0;
        return {
          dayIndex: i,
          dayLabel: `Ngày ${i + 1} (${DAY_NAMES[i]})`,
          actions: isWaterDay ? [
            {
              id: `tpl-alt-1-${i}`,
              dayIndex: i,
              time: '06:00',
              type: 'WATER',
              zoneId: 'zone-a',
              targetVolumeMl: 350,
              durationSeconds: 18,
              onlyIfSoilMoistureBelow: 60,
              stopWhenSoilMoistureAbove: 70,
              maxRuntimeSeconds: 45,
              enabled: true,
              description: 'Tưới sâu cách nhật'
            }
          ] : [
            {
              id: `tpl-alt-check-${i}`,
              dayIndex: i,
              time: '12:00',
              type: 'CHECK_ONLY',
              zoneId: 'zone-a',
              onlyIfSoilMoistureBelow: 40,
              stopWhenSoilMoistureAbove: 55,
              maxRuntimeSeconds: 20,
              enabled: true,
              description: 'Ngày nghỉ tưới - chỉ kiểm tra an toàn'
            }
          ]
        };
      });
    }

    onUpdateSchedule(newSchedule);
    setIsTemplateModalOpen(false);
    setCopySuccessMsg('Đã áp dụng thành công mẫu lịch tưới 7 ngày chuẩn vào toàn bộ hệ thống!');

    if (onAddLog) {
      onAddLog('SYSTEM', `Áp dụng mẫu lịch tưới 7 ngày [${templateKey.toUpperCase()}] cho nhà kính.`, 'INFO');
    }

    setTimeout(() => setCopySuccessMsg(null), 5000);
  };

  const getActionIcon = (type: ActionType) => {
    switch (type) {
      case 'WATER': return <Droplets className="w-4 h-4 text-cyan-400" />;
      case 'NUTRIENT_A': return <FlaskConical className="w-4 h-4 text-purple-400" />;
      case 'NUTRIENT_B': return <FlaskConical className="w-4 h-4 text-indigo-400" />;
      case 'MIST': return <CloudRain className="w-4 h-4 text-teal-400" />;
      case 'FAN': return <Wind className="w-4 h-4 text-sky-400" />;
      case 'LIGHT': return <Lightbulb className="w-4 h-4 text-amber-400" />;
      case 'CHECK_ONLY': return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
    }
  };

  // Helper mode title in Vietnamese
  const getModeLabel = (mode: ScheduleRepeatMode) => {
    switch (mode) {
      case 'INFINITE': return 'Lặp Lại Vô Hạn (Hàng Tuần)';
      case 'FIXED_WEEKS': return `Số Tuần Cố Định (${repeatConfig.totalWeeks} Tuần)`;
      case 'ODD_EVEN_WEEKS': return 'Luân Phiên Tuần Chẵn / Tuần Lẻ';
      case 'CUSTOM_DAYS': return 'Tưới Ngày Tùy Chọn';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header & Live 7-Day Cycle Status Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Lịch Tưới Cây 7 Ngày & Thiết Lập Lặp Lại Chu Kỳ
                  </h2>
                  {repeatConfig.enabled ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                      <RotateCw className="w-3 h-3 animate-spin-slow" />
                      Đang Lặp Lại
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                      Chạy 1 Chu Kỳ (Không Lặp)
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-300">
                  Quản lý hành động theo 7 ngày trong tuần, tự động chuyển ngày và tuần hoàn chu kỳ thông minh.
                </p>
              </div>
            </div>
          </div>

          {/* Action Tools Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsTemplateModalOpen(true)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-slate-700 transition flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Mẫu Lịch Chuẩn (Templates)</span>
            </button>

            <button
              onClick={() => setIsCopyToolOpen(true)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold rounded-xl border border-slate-700 transition flex items-center gap-1.5 shadow-sm"
            >
              <Copy className="w-3.5 h-3.5 text-cyan-300" />
              <span>Sao Chép Nhanh Lịch</span>
            </button>

            <button
              onClick={() => setIsRepeatSetupOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Cài Đặt Lặp Lại (Repeat Setup)</span>
            </button>
          </div>
        </div>

        {/* Live Cycle Indicators Bar */}
        <div className="mt-5 pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RotateCw className="w-4 h-4 text-emerald-400" />
              <div>
                <span className="text-slate-400 block text-[10px]">Chế Độ Lặp Lại:</span>
                <span className="font-bold text-slate-200">{getModeLabel(repeatConfig.mode)}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <div>
                <span className="text-slate-400 block text-[10px]">Tiến Trình Tuần Vụ Mùa:</span>
                <span className="font-bold text-white">
                  Tuần {repeatConfig.currentWeek} {repeatConfig.mode === 'FIXED_WEEKS' ? `/ ${repeatConfig.totalWeeks} tuần` : '(Vô hạn)'}
                </span>
              </div>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 font-mono">
              Xong {repeatConfig.completedCycles} vòng
            </span>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <div>
                <span className="text-slate-400 block text-[10px]">Ngày Hiện Tại Trong Chu Kỳ:</span>
                <span className="font-bold text-emerald-400">{DAY_NAMES[currentDayIndex]} (Ngày {currentDayIndex + 1}/7)</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-teal-400" />
              <div>
                <span className="text-slate-400 block text-[10px]">Bảo Vệ & Bù Khí Hậu:</span>
                <span className="font-semibold text-slate-200">
                  {repeatConfig.skipOnHighMoistureOrRain ? 'Tự ngắt khi mưa/ẩm' : 'Tiêu chuẩn'} • {repeatConfig.autoWeatherCompensation ? 'Bù nóng (+15%)' : 'Cố định'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation feedback alert */}
      {copySuccessMsg && (
        <div className="bg-emerald-900/90 border border-emerald-500/50 rounded-xl p-3.5 text-xs text-emerald-100 flex items-center justify-between animate-fade-in shadow-lg">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-semibold">{copySuccessMsg}</span>
          </div>
          <button 
            onClick={() => setCopySuccessMsg(null)}
            className="text-xs text-emerald-300 hover:text-white font-bold underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* 2. 7-Day Interactive Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {schedule.map((day) => {
          const isSelected = day.dayIndex === selectedDayIndex;
          const isToday = day.dayIndex === currentDayIndex;
          const actionCount = day.actions.length;
          const isDayActiveInCycle = !repeatConfig.selectedActiveDays || repeatConfig.selectedActiveDays.includes(day.dayIndex);

          return (
            <button
              key={day.dayIndex}
              onClick={() => setSelectedDayIndex(day.dayIndex)}
              className={`p-3.5 rounded-xl text-center border transition relative flex flex-col items-center gap-1 ${
                isSelected 
                  ? 'bg-emerald-950/50 border-emerald-500 ring-2 ring-emerald-500/30' 
                  : isToday
                  ? 'bg-slate-900/90 border-emerald-600/60'
                  : 'bg-slate-900/80 border-slate-800 hover:bg-slate-800/60'
              }`}
            >
              {isToday && (
                <span className="absolute -top-2 px-2 py-0.5 bg-emerald-500 text-slate-950 font-black text-[9px] rounded-full uppercase tracking-wider shadow-sm">
                  Hôm Nay
                </span>
              )}
              <span className="font-bold text-xs sm:text-sm text-white">
                {DAY_NAMES[day.dayIndex]}
              </span>
              <span className="text-[10px] text-slate-400">
                Ngày {day.dayIndex + 1}
              </span>
              
              <div className="mt-1.5 flex items-center gap-1">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                  actionCount > 0 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                    : 'bg-slate-800 text-slate-500'
                }`}>
                  {actionCount} lệnh
                </span>
                {!isDayActiveInCycle && (
                  <span className="text-[9px] px-1 bg-amber-500/20 text-amber-300 rounded" title="Ngày nghỉ theo cấu hình lặp">
                    Nghỉ
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Selected Day Actions List & Add Action Form */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-white">
                Chi Tiết Lịch: {DAY_NAMES[selectedDayIndex]} (Ngày {selectedDayIndex + 1}/7)
              </h3>
              {selectedDayIndex === currentDayIndex && (
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                  Đang hoạt động hôm nay
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Các lệnh tự động được kích hoạt theo điều kiện an toàn khi đến giờ hẹn trong chu kỳ lặp lại.
            </p>
          </div>

          {!isReadOnly && (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Hành Động Mới</span>
            </button>
          )}
        </div>

        {/* Action Items List */}
        {selectedDay.actions.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs space-y-2">
            <Calendar className="w-8 h-8 text-slate-600 mx-auto" />
            <p>Chưa có hành động nào được lập lịch trong ngày này.</p>
            <p className="text-slate-500 text-[11px]">
              Bạn có thể nhấn <strong>"Thêm Hành Động Mới"</strong> hoặc dùng công cụ <strong>"Sao Chép Nhanh"</strong> để lấy lịch từ ngày khác.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedDay.actions.map((act) => {
              const zone = zones.find(z => z.id === act.zoneId) || zones[0];
              return (
                <div
                  key={act.id}
                  className={`p-4 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    act.enabled 
                      ? 'bg-slate-800/60 border-slate-700/80 text-white' 
                      : 'bg-slate-900/40 border-slate-800/60 text-slate-500 opacity-60'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                      {getActionIcon(act.type)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-emerald-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {act.time}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-800 border border-slate-700 text-slate-200">
                          {act.type}
                        </span>
                        <span className="text-xs text-slate-300 font-medium">
                          • {zone?.name}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{act.description}</p>
                      
                      {/* Conditions tags */}
                      <div className="flex flex-wrap gap-2 text-[10px] text-slate-400 pt-1">
                        {act.targetVolumeMl && <span>Lượng nước: <strong className="text-slate-200">{act.targetVolumeMl} ml</strong></span>}
                        {act.onlyIfSoilMoistureBelow && <span>Chỉ tưới nếu đất &lt; <strong className="text-amber-300">{act.onlyIfSoilMoistureBelow}%</strong></span>}
                        {act.stopWhenSoilMoistureAbove && <span>Dừng khi đất &ge; <strong className="text-cyan-300">{act.stopWhenSoilMoistureAbove}%</strong></span>}
                        <span>Khóa Timeout: <strong className="text-slate-200">{act.maxRuntimeSeconds}s</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  {!isReadOnly && (
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        onClick={() => handleToggleAction(act.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                          act.enabled 
                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                            : 'bg-slate-800 border-slate-700 text-slate-400'
                        }`}
                      >
                        {act.enabled ? 'Đang Bật' : 'Tắt'}
                      </button>
                      <button
                        onClick={() => handleOpenEdit(act)}
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition"
                        title="Chỉnh sửa"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteAction(act.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-700 transition"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: REPEAT CYCLE SETUP & ADVANCED CONFIGURATION     */}
      {/* ========================================================= */}
      {isRepeatSetupOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <RotateCw className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-base text-white">
                  Cài Đặt Lặp Lại Chu Kỳ 7 Ngày (Repeat Cycle Setup)
                </h3>
              </div>
              <button onClick={() => setIsRepeatSetupOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Main Repeat Toggle */}
              <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm text-white block">Kích Hoạt Lặp Lại Chu Kỳ (Auto Repeat Loop)</span>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Tự động quay lại Ngày 1 (Thứ Hai) sau khi hoàn thành Ngày 7 (Chủ Nhật).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={repeatConfig.enabled}
                  onChange={(e) => onUpdateRepeatConfig({ ...repeatConfig, enabled: e.target.checked })}
                  className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500 bg-slate-900 border-slate-700 cursor-pointer"
                />
              </div>

              {/* Repeat Mode Selection */}
              <div className="space-y-2">
                <label className="block text-slate-300 font-semibold">Chế Độ Lặp Lại</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: 'INFINITE', title: 'Lặp Lại Vô Hạn', desc: 'Tuần hoàn liên tục quanh năm không giới hạn.' },
                    { id: 'FIXED_WEEKS', title: 'Số Tuần Cố Định', desc: 'Chạy đúng số tuần quy định theo mùa vụ trồng.' },
                    { id: 'ODD_EVEN_WEEKS', title: 'Luân Phiên Tuần Chẵn/Lẻ', desc: 'Điều chỉnh giảm 15% nước ở tuần thứ hai.' },
                    { id: 'CUSTOM_DAYS', title: 'Tưới Ngày Tùy Chọn', desc: 'Chỉ kích hoạt tưới vào các ngày chỉ định trong tuần.' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdateRepeatConfig({ ...repeatConfig, mode: m.id as ScheduleRepeatMode })}
                      className={`p-3 rounded-xl text-left border transition ${
                        repeatConfig.mode === m.id
                          ? 'bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20 text-white'
                          : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="font-bold text-xs">{m.title}</div>
                      <div className="text-[11px] text-slate-400 mt-1">{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Specific Options based on Mode */}
              {repeatConfig.mode === 'FIXED_WEEKS' && (
                <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700 space-y-2">
                  <label className="block text-slate-300 font-semibold">Tổng Số Tuần Của Vụ Trồng</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      max={52}
                      value={repeatConfig.totalWeeks}
                      onChange={(e) => onUpdateRepeatConfig({ ...repeatConfig, totalWeeks: Number(e.target.value) })}
                      className="w-28 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-bold"
                    />
                    <span className="text-slate-400">tuần (Đang ở Tuần {repeatConfig.currentWeek})</span>
                  </div>
                </div>
              )}

              {/* Active Days Selector */}
              <div className="space-y-2">
                <label className="block text-slate-300 font-semibold">Các Ngày Hoạt Động Trong Tuần (Active Days)</label>
                <div className="grid grid-cols-7 gap-1.5">
                  {DAY_NAMES.map((name, idx) => {
                    const isActive = !repeatConfig.selectedActiveDays || repeatConfig.selectedActiveDays.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          const current = repeatConfig.selectedActiveDays || [0, 1, 2, 3, 4, 5, 6];
                          const updated = isActive ? current.filter(d => d !== idx) : [...current, idx].sort((a, b) => a - b);
                          onUpdateRepeatConfig({ ...repeatConfig, selectedActiveDays: updated });
                        }}
                        className={`py-2 rounded-lg text-center font-bold text-xs border transition ${
                          isActive
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-slate-800 text-slate-500 border-slate-700'
                        }`}
                      >
                        {name.replace('Thứ ', 'T').replace('Chủ Nhật', 'CN')}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Smart Weather & Safety Adjustments */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="font-semibold text-slate-300 block">Tự Động Bù Trừ Khí Hậu & An Toàn:</span>
                
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={repeatConfig.skipOnHighMoistureOrRain}
                    onChange={(e) => onUpdateRepeatConfig({ ...repeatConfig, skipOnHighMoistureOrRain: e.target.checked })}
                    className="rounded text-emerald-600 bg-slate-900 border-slate-700"
                  />
                  <span>Tự động hoãn tưới nếu độ ẩm đất &gt; 75% hoặc độ ẩm không khí &gt; 85% (Chống úng)</span>
                </label>

                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={repeatConfig.autoWeatherCompensation}
                    onChange={(e) => onUpdateRepeatConfig({ ...repeatConfig, autoWeatherCompensation: e.target.checked })}
                    className="rounded text-emerald-600 bg-slate-900 border-slate-700"
                  />
                  <span>Tự động tăng +15% thể tích nước khi nhiệt độ không khí vượt quá 32°C (Bù nhiệt)</span>
                </label>
              </div>

              {/* Cycle Reset Action */}
              {onResetCycle && (
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-slate-400">Đặt lại bộ đếm chu kỳ về Tuần 1 / Ngày 1</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetCycle();
                      setIsRepeatSetupOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition"
                  >
                    Reset Chu Kỳ
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsRepeatSetupOpen(false)}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition"
              >
                Xác Nhận & Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: QUICK BATCH COPY DAY SCHEDULE TOOL              */}
      {/* ========================================================= */}
      {isCopyToolOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Copy className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-base text-white">
                  Sao Chép Nhanh Lịch Tưới Sang Nhiều Ngày
                </h3>
              </div>
              <button onClick={() => setIsCopyToolOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">1. Chọn Ngày Nguồn (Cần sao chép)</label>
                <select
                  value={copySourceDay}
                  onChange={(e) => setCopySourceDay(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-emerald-500"
                >
                  {DAY_NAMES.map((name, i) => (
                    <option key={i} value={i}>
                      {name} (Có {schedule.find(d => d.dayIndex === i)?.actions.length || 0} hành động)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-semibold">2. Chọn Các Ngày Đích Cần Dán Lịch</label>
                  <div className="flex gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setCopyTargetDays([0, 1, 2, 3, 4, 5, 6].filter(d => d !== copySourceDay))}
                      className="text-emerald-400 hover:underline"
                    >
                      Tất cả
                    </button>
                    <span className="text-slate-600">|</span>
                    <button
                      type="button"
                      onClick={() => setCopyTargetDays([0, 1, 2, 3, 4].filter(d => d !== copySourceDay))}
                      className="text-emerald-400 hover:underline"
                    >
                      T2 - T6
                    </button>
                    <span className="text-slate-600">|</span>
                    <button
                      type="button"
                      onClick={() => setCopyTargetDays([5, 6].filter(d => d !== copySourceDay))}
                      className="text-emerald-400 hover:underline"
                    >
                      T7 - CN
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DAY_NAMES.map((name, i) => {
                    const isSource = i === copySourceDay;
                    const isChecked = copyTargetDays.includes(i) && !isSource;
                    return (
                      <label
                        key={i}
                        className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition ${
                          isSource 
                            ? 'bg-slate-800/40 border-slate-800 text-slate-500 opacity-50 cursor-not-allowed'
                            : isChecked 
                            ? 'bg-cyan-950/40 border-cyan-500 text-cyan-200' 
                            : 'bg-slate-800/60 border-slate-700 text-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={isSource}
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setCopyTargetDays(prev => [...prev, i]);
                            } else {
                              setCopyTargetDays(prev => prev.filter(d => d !== i));
                            }
                          }}
                          className="rounded text-cyan-600 bg-slate-900 border-slate-700"
                        />
                        <span className="font-semibold text-xs">{name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsCopyToolOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleExecuteCopy}
                disabled={copyTargetDays.length === 0}
                className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-bold rounded-xl shadow-lg shadow-cyan-600/20 transition flex items-center gap-1.5"
              >
                <Copy className="w-4 h-4" />
                <span>Sao Chép Ngay ({copyTargetDays.length} ngày)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: AGRICULTURAL 7-DAY PRE-BUILT TEMPLATES         */}
      {/* ========================================================= */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base text-white">
                  Kho Thư Viện Mẫu Lịch Tưới 7 Ngày Chuẩn Nông Nghiệp
                </h3>
              </div>
              <button onClick={() => setIsTemplateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {[
                {
                  id: 'leafy',
                  name: '🥬 Rau Ăn Lá (Xà Lách, Cải Xanh, Cải Ngọt)',
                  desc: 'Tưới 2 lần/ngày (06:30 & 16:00) + Phun sương hạ nhiệt 11:30 khi trời nắng gắt. Thích hợp thủy canh hoặc giá thể.',
                  badge: 'Tưới Hàng Ngày'
                },
                {
                  id: 'tomato',
                  name: '🍅 Cà Chua Cherry (Giai Đoạn Nuôi Quả & Ra Hoa)',
                  desc: 'Tưới ngắt quãng Pulse-Soak 06:00 sáng. Châm Dinh Dưỡng A (Canxi/Kali) T2-T4-T6 và Dinh Dưỡng B T3-T7.',
                  badge: 'Pulse-Soak & Dinh Dưỡng'
                },
                {
                  id: 'strawberry',
                  name: '🍓 Dâu Tây Nhà Kính Cao Cấp',
                  desc: 'Tưới nhỏ giọt phân liều thấp 07:00 sáng để chống ẩm ứ rễ, kiểm tra an toàn 14:00 chiều.',
                  badge: 'Nhỏ Giọt Phân Liều'
                },
                {
                  id: 'alternate',
                  name: '🌵 Cây Cách Nhật (Tưới 2 Ngày 1 Lần)',
                  desc: 'Tưới sâu vào Thứ 2, Thứ 4, Thứ 6, Chủ Nhật. Các ngày còn lại để đất thông thoáng hô hấp rễ.',
                  badge: 'Cách Nhật 48h'
                }
              ].map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-4 bg-slate-800/70 border border-slate-700 rounded-xl space-y-2 hover:border-emerald-500/60 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{tpl.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                      {tpl.badge}
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-xs">{tpl.desc}</p>
                  <button
                    type="button"
                    onClick={() => handleApplyTemplate(tpl.id as any)}
                    className="w-full mt-2 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Áp Dụng Mẫu Này Cho Cả 7 Ngày</span>
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsTemplateModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-medium rounded-xl hover:bg-slate-700"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: ADD / EDIT SINGLE ACTION MODAL                   */}
      {/* ========================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white">
                {editingAction ? 'Chỉnh Sửa Hành Động' : 'Thêm Hành Động Mới'} - {DAY_NAMES[selectedDayIndex]}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAction} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Thời Gian (HH:mm)</label>
                  <input
                    type="time"
                    required
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Loại Hành Động</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as ActionType)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="WATER">Tưới Nước (Water)</option>
                    <option value="NUTRIENT_A">Châm Dinh Dưỡng A</option>
                    <option value="NUTRIENT_B">Châm Dinh Dưỡng B</option>
                    <option value="MIST">Phun Sương Hạ Nhiệt</option>
                    <option value="FAN">Bật Quạt Thông Gió</option>
                    <option value="LIGHT">Bật Đèn Quang Hợp</option>
                    <option value="CHECK_ONLY">Chỉ Kiểm Tra Cảm Biến</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Áp Dụng Cho Khu Vực (Zone)</label>
                <select
                  value={formZoneId}
                  onChange={(e) => setFormZoneId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                >
                  {zones.map(z => (
                    <option key={z.id} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </div>

              {(formType === 'WATER' || formType.startsWith('NUTRIENT')) && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Lượng Nước / Dung Dịch (ml)</label>
                    <input
                      type="number"
                      min={50}
                      max={1500}
                      value={formVolume}
                      onChange={(e) => setFormVolume(Number(e.target.value))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Thời Gian Xung (Giây)</label>
                    <input
                      type="number"
                      min={5}
                      max={120}
                      value={formDuration}
                      onChange={(e) => setFormDuration(Number(e.target.value))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              {/* Crucial Conditions Field */}
              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/80 space-y-3">
                <span className="font-semibold text-emerald-400 block">Điều Kiện Logic Kích Hoạt & Ngắt An Toàn:</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Chỉ chạy nếu đất &lt; (%)</label>
                    <input
                      type="number"
                      min={10}
                      max={90}
                      value={formOnlyBelow}
                      onChange={(e) => setFormOnlyBelow(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Dừng khi đất &ge; (%)</label>
                    <input
                      type="number"
                      min={10}
                      max={95}
                      value={formStopAbove}
                      onChange={(e) => setFormStopAbove(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[11px] mb-1">Khóa Failsafe Timeout (Tối đa giây)</label>
                  <input
                    type="number"
                    min={10}
                    max={180}
                    value={formMaxRuntime}
                    onChange={(e) => setFormMaxRuntime(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Ghi Chú Mô Tả</label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Ví dụ: Tưới sáng định kỳ cho cà chua"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition"
                >
                  Lưu Hành Động
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
