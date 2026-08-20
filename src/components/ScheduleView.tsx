import React, { useState } from 'react';
import { DaySchedule, ScheduleAction, ActionType, Zone, UserRole } from '../types';
import { 
  Calendar, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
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
  X
} from 'lucide-react';

interface ScheduleViewProps {
  schedule: DaySchedule[];
  onUpdateSchedule: (newSchedule: DaySchedule[]) => void;
  zones: Zone[];
  currentDayIndex: number;
  userRole: UserRole;
  repeatCycle: boolean;
  setRepeatCycle: (val: boolean) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  schedule,
  onUpdateSchedule,
  zones,
  currentDayIndex,
  userRole,
  repeatCycle,
  setRepeatCycle
}) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(currentDayIndex);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingAction, setEditingAction] = useState<ScheduleAction | null>(null);

  // Form state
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
    setFormDesc('Tưới nước theo lịch điều kiện');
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

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                Lịch Chăm Sóc & Tưới Tiêu 7 Ngày (Smart Irrigation Calendar)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300">
              Cài đặt lịch trình chi tiết theo từng ngày trong tuần. Tự động kiểm tra điều kiện an toàn trước khi chạy.
            </p>
          </div>

          {/* Repeat Cycle toggle */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer bg-slate-800 px-3 py-2 rounded-xl border border-slate-700">
              <RotateCw className={`w-4 h-4 ${repeatCycle ? 'text-emerald-400 animate-spin-slow' : 'text-slate-500'}`} />
              <span>Lặp Lại Chu Kỳ 7 Ngày (Repeat Cycle)</span>
              <input
                type="checkbox"
                checked={repeatCycle}
                disabled={isReadOnly}
                onChange={(e) => setRepeatCycle(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500 bg-slate-900 border-slate-700"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Safety Policy Notice */}
      <div className="bg-emerald-950/20 border border-emerald-800/40 rounded-xl p-3.5 text-xs text-emerald-300 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold text-white">Nguyên Tắc Ưu Tiên An Toàn:</strong> Lịch trình chỉ xác định <em>thời điểm</em> kiểm tra. Nếu đến giờ hẹn mà đất đã đủ ẩm (hoặc bồn cạn nước), hệ thống sẽ <strong>tự động bỏ qua</strong> để tránh úng rễ và ghi log bảo vệ.
        </div>
      </div>

      {/* 7 Days Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {schedule.map((day) => {
          const isSelected = day.dayIndex === selectedDayIndex;
          const isToday = day.dayIndex === currentDayIndex;
          const actionCount = day.actions.length;

          return (
            <button
              key={day.dayIndex}
              onClick={() => setSelectedDayIndex(day.dayIndex)}
              className={`p-3 rounded-xl text-center border transition relative flex flex-col items-center gap-1 ${
                isSelected 
                  ? 'bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20' 
                  : 'bg-slate-900/80 border-slate-800 hover:bg-slate-800/60'
              }`}
            >
              {isToday && (
                <span className="absolute -top-2 px-1.5 py-0.2 bg-emerald-500 text-slate-950 font-black text-[9px] rounded-full uppercase">
                  Hôm Nay
                </span>
              )}
              <span className="font-bold text-xs sm:text-sm text-white">
                {day.dayLabel.split('(')[0].trim()}
              </span>
              <span className="text-[10px] text-slate-400">
                {day.dayLabel.includes('(') ? day.dayLabel.split('(')[1].replace(')', '') : ''}
              </span>
              <span className="mt-1 px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 font-medium">
                {actionCount} hành động
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Day Timeline & Actions List */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white">
              Chi Tiết Lịch: {selectedDay.dayLabel}
            </h3>
            <p className="text-xs text-slate-400">Các hành động tự động được thực hiện trong ngày</p>
          </div>

          {!isReadOnly && (
            <button
              onClick={handleOpenAdd}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Hành Động Mới</span>
            </button>
          )}
        </div>

        {/* Action Items List */}
        {selectedDay.actions.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            Chưa có hành động nào trong ngày này. Nhấn "Thêm Hành Động Mới" để thiết lập.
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
                  <div className="flex items-start sm:items-center gap-3">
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
                        <span className="text-xs text-slate-300">
                          • {zone?.name}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{act.description}</p>
                      
                      {/* Conditions tag */}
                      <div className="flex flex-wrap gap-2 text-[10px] text-slate-400 pt-1">
                        {act.targetVolumeMl && <span>Lượng: <strong className="text-slate-200">{act.targetVolumeMl} ml</strong></span>}
                        {act.onlyIfSoilMoistureBelow && <span>Chỉ chạy nếu đất &lt; <strong className="text-amber-300">{act.onlyIfSoilMoistureBelow}%</strong></span>}
                        {act.stopWhenSoilMoistureAbove && <span>Dừng khi đất &ge; <strong className="text-cyan-300">{act.stopWhenSoilMoistureAbove}%</strong></span>}
                        <span>Tối đa: <strong className="text-slate-200">{act.maxRuntimeSeconds}s</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  {!isReadOnly && (
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleToggleAction(act.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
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
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteAction(act.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-700 transition"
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

      {/* Modal Add / Edit Action */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white">
                {editingAction ? 'Chỉnh Sửa Hành Động' : 'Thêm Hành Động Mới'} - {selectedDay.dayLabel}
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
                <span className="font-semibold text-emerald-400 block">Điều Kiện Logic Kích Hoạt & Ngắt:</span>
                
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
