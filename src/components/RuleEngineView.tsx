import React, { useState } from 'react';
import { CustomRule, RuleCondition, ActionType, SensorData, Zone, UserRole } from '../types';
import { 
  Cpu, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  Play, 
  Sliders, 
  AlertCircle, 
  X,
  Zap,
  ArrowRight
} from 'lucide-react';

interface RuleEngineViewProps {
  rules: CustomRule[];
  onUpdateRules: (rules: CustomRule[]) => void;
  sensorData: SensorData;
  zones: Zone[];
  userRole: UserRole;
}

export const RuleEngineView: React.FC<RuleEngineViewProps> = ({
  rules,
  onUpdateRules,
  sensorData,
  zones,
  userRole
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<CustomRule | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [zoneId, setZoneId] = useState(zones[0]?.id || 'zone-a');
  const [logic, setLogic] = useState<'AND' | 'OR'>('AND');
  const [conditions, setConditions] = useState<RuleCondition[]>([
    { sensor: 'soilMoisture', operator: '<', value: 40 }
  ]);
  const [actionType, setActionType] = useState<ActionType>('WATER');
  const [actionParam, setActionParam] = useState<number>(300);
  const [priority, setPriority] = useState<number>(1);

  const isReadOnly = userRole === 'viewer';

  const handleOpenAdd = () => {
    setEditingRule(null);
    setName('');
    setZoneId(zones[0]?.id || 'zone-a');
    setLogic('AND');
    setConditions([{ sensor: 'soilMoisture', operator: '<', value: 40 }]);
    setActionType('WATER');
    setActionParam(300);
    setPriority(rules.length + 1);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (rule: CustomRule) => {
    setEditingRule(rule);
    setName(rule.name);
    setZoneId(rule.zoneId);
    setLogic(rule.logic);
    setConditions(rule.conditions);
    setActionType(rule.actionType);
    setActionParam(rule.actionParam);
    setPriority(rule.priority);
    setIsModalOpen(true);
  };

  const handleAddCondition = () => {
    setConditions([...conditions, { sensor: 'airTemp', operator: '>', value: 30 }]);
  };

  const handleRemoveCondition = (index: number) => {
    if (conditions.length <= 1) return;
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const handleConditionChange = (index: number, field: keyof RuleCondition, value: any) => {
    const nextConds = [...conditions];
    nextConds[index] = { ...nextConds[index], [field]: value };
    setConditions(nextConds);
  };

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;

    const ruleData: CustomRule = {
      id: editingRule ? editingRule.id : `rule-${Date.now()}`,
      name,
      zoneId,
      logic,
      conditions,
      actionType,
      actionParam,
      priority,
      enabled: editingRule ? editingRule.enabled : true
    };

    if (editingRule) {
      onUpdateRules(rules.map(r => r.id === editingRule.id ? ruleData : r));
    } else {
      onUpdateRules([...rules, ruleData]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteRule = (id: string) => {
    if (isReadOnly) return;
    onUpdateRules(rules.filter(r => r.id !== id));
  };

  const handleToggleRule = (id: string) => {
    if (isReadOnly) return;
    onUpdateRules(rules.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const formatSensorName = (sensor: RuleCondition['sensor']) => {
    switch (sensor) {
      case 'soilMoisture': return 'Độ ẩm đất (%)';
      case 'airTemp': return 'Nhiệt độ không khí (°C)';
      case 'airHumidity': return 'Độ ẩm không khí (%)';
      case 'waterTank': return 'Mực nước bồn (%)';
      case 'lightLux': return 'Cường độ sáng (Lux)';
      case 'soilTemp': return 'Nhiệt độ đất (°C)';
      case 'co2': return 'Nồng độ CO2 (ppm)';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-teal-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                Bộ Luật Tự Động Hóa (Rule Engine)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Thiết lập logic điều kiện tự động: IF (Cảm biến) THEN (Hành động) ELSE (Bảo toàn an toàn).
            </p>
          </div>

          {!isReadOnly && (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-emerald-600/20 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo Quy Tắc Mới</span>
            </button>
          )}
        </div>
      </div>

      {/* Rules List */}
      <div className="space-y-4">
        {rules.map((rule) => {
          const zone = zones.find(z => z.id === rule.zoneId) || zones[0];
          return (
            <div
              key={rule.id}
              className={`p-5 rounded-2xl border transition shadow-sm ${
                rule.enabled 
                  ? 'bg-slate-900/90 border-slate-800 text-white' 
                  : 'bg-slate-950/40 border-slate-800 text-slate-500 opacity-60'
              }`}
            >
              <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                    rule.enabled ? 'bg-teal-500/20 text-teal-300' : 'bg-slate-800 text-slate-500'
                  }`}>
                    #{rule.priority}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-white">{rule.name}</h3>
                    <span className="text-xs text-slate-400">Áp dụng: {zone.name}</span>
                  </div>
                </div>

                {!isReadOnly && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleRule(rule.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                        rule.enabled 
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {rule.enabled ? 'Kích Hoạt' : 'Tắt'}
                    </button>
                    <button
                      onClick={() => handleOpenEdit(rule)}
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Logic expression visualization */}
              <div className="mt-4 p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60 flex flex-col sm:flex-row sm:items-center gap-3 text-xs">
                <div className="flex items-center gap-2 flex-wrap flex-1">
                  <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold">IF</span>
                  {rule.conditions.map((cond, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-700 text-amber-300 font-bold text-[10px]">
                          {rule.logic}
                        </span>
                      )}
                      <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200">
                        {formatSensorName(cond.sensor)} <strong className="text-emerald-400">{cond.operator} {cond.value}</strong>
                      </span>
                    </React.Fragment>
                  ))}
                </div>

                <ArrowRight className="w-4 h-4 text-slate-500 hidden sm:block" />

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">THEN</span>
                  <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-white font-semibold flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    {rule.actionType}: {rule.actionParam} {rule.actionType === 'WATER' ? 'ml' : 'giây'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add/Edit Rule */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white">
                {editingRule ? 'Chỉnh Sửa Quy Tắc Tự Động' : 'Tạo Quy Tắc Tự Động Mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRule} className="space-y-4">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Tên Quy Tắc</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Tưới bù cấp tốc khi đất khô và trời nắng gắt"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Khu Vực Áp Dụng</label>
                  <select
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    {zones.map(z => (
                      <option key={z.id} value={z.id}>{z.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Độ Ưu Tiên (Priority)</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={priority}
                    onChange={(e) => setPriority(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                  </input>
                </div>
              </div>

              {/* Conditions Section */}
              <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-400">Điều Kiện Cảm Biến (IF Conditions):</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">Logic liên kết:</span>
                    <select
                      value={logic}
                      onChange={(e) => setLogic(e.target.value as 'AND' | 'OR')}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-amber-300 font-bold text-xs"
                    >
                      <option value="AND">AND (Tất cả phải thỏa mãn)</option>
                      <option value="OR">OR (Chỉ cần 1 điều kiện)</option>
                    </select>
                  </div>
                </div>

                {conditions.map((cond, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={cond.sensor}
                      onChange={(e) => handleConditionChange(idx, 'sensor', e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    >
                      <option value="soilMoisture">Độ ẩm đất (%)</option>
                      <option value="airTemp">Nhiệt độ không khí (°C)</option>
                      <option value="airHumidity">Độ ẩm không khí (%)</option>
                      <option value="waterTank">Mực nước bồn (%)</option>
                      <option value="lightLux">Cường độ sáng (Lux)</option>
                      <option value="co2">Nồng độ CO2 (ppm)</option>
                    </select>

                    <select
                      value={cond.operator}
                      onChange={(e) => handleConditionChange(idx, 'operator', e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-emerald-400 font-bold"
                    >
                      <option value="<">&lt;</option>
                      <option value="<=">&le;</option>
                      <option value=">">&gt;</option>
                      <option value=">=">&ge;</option>
                      <option value="==">==</option>
                    </select>

                    <input
                      type="number"
                      value={cond.value}
                      onChange={(e) => handleConditionChange(idx, 'value', Number(e.target.value))}
                      className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />

                    {conditions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCondition(idx)}
                        className="p-1 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddCondition}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 mt-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm điều kiện liên kết
                </button>
              </div>

              {/* Action Section */}
              <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700 space-y-3">
                <span className="font-bold text-emerald-400 block">Hành Động Chấp Hành (THEN Action):</span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Loại hành động</label>
                    <select
                      value={actionType}
                      onChange={(e) => setActionType(e.target.value as ActionType)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    >
                      <option value="WATER">Tưới Nước (Water)</option>
                      <option value="FAN">Bật Quạt Thông Gió</option>
                      <option value="MIST">Phun Sương Hạ Nhiệt</option>
                      <option value="LIGHT">Bật Đèn Quang Hợp</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">
                      {actionType === 'WATER' ? 'Lượng nước (ml)' : 'Thời gian chạy (giây)'}
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={1500}
                      value={actionParam}
                      onChange={(e) => setActionParam(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>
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
                  Lưu Quy Tắc
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
