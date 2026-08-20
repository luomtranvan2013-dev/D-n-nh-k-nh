import React, { useState } from 'react';
import { PlantProfile, GrowthStage, UserRole } from '../types';
import { 
  BookOpen, 
  Plus, 
  Edit3, 
  Trash2, 
  Thermometer, 
  Droplets, 
  Sprout, 
  Timer, 
  FlaskConical, 
  Info,
  X,
  Check
} from 'lucide-react';

interface PlantProfilesViewProps {
  profiles: PlantProfile[];
  onUpdateProfiles: (profiles: PlantProfile[]) => void;
  userRole: UserRole;
}

export const PlantProfilesView: React.FC<PlantProfilesViewProps> = ({
  profiles,
  onUpdateProfiles,
  userRole
}) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProfile, setEditingProfile] = useState<PlantProfile | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [variety, setVariety] = useState('');
  const [stage, setStage] = useState<GrowthStage>('vegetative');
  const [minSoilMoisture, setMinSoilMoisture] = useState<number>(45);
  const [targetSoilMoisture, setTargetSoilMoisture] = useState<number>(65);
  const [maxSoilMoisture, setMaxSoilMoisture] = useState<number>(80);
  const [idealTempMin, setIdealTempMin] = useState<number>(20);
  const [idealTempMax, setIdealTempMax] = useState<number>(30);
  const [idealHumidityMin, setIdealHumidityMin] = useState<number>(55);
  const [idealHumidityMax, setIdealHumidityMax] = useState<number>(75);
  const [baseWaterMl, setBaseWaterMl] = useState<number>(300);
  const [minRestMinutes, setMinRestMinutes] = useState<number>(90);
  const [recommendedWateringsPerDay, setRecommendedWateringsPerDay] = useState<number>(2);
  const [fertilizerPlan, setFertilizerPlan] = useState('');
  const [notes, setNotes] = useState('');

  const isReadOnly = userRole === 'viewer';

  const handleOpenAdd = () => {
    setEditingProfile(null);
    setName('');
    setScientificName('');
    setVariety('');
    setStage('vegetative');
    setMinSoilMoisture(45);
    setTargetSoilMoisture(65);
    setMaxSoilMoisture(80);
    setIdealTempMin(20);
    setIdealTempMax(30);
    setIdealHumidityMin(55);
    setIdealHumidityMax(75);
    setBaseWaterMl(300);
    setMinRestMinutes(90);
    setRecommendedWateringsPerDay(2);
    setFertilizerPlan('');
    setNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: PlantProfile) => {
    setEditingProfile(p);
    setName(p.name);
    setScientificName(p.scientificName || '');
    setVariety(p.variety);
    setStage(p.stage);
    setMinSoilMoisture(p.minSoilMoisture);
    setTargetSoilMoisture(p.targetSoilMoisture);
    setMaxSoilMoisture(p.maxSoilMoisture);
    setIdealTempMin(p.idealTempMin);
    setIdealTempMax(p.idealTempMax);
    setIdealHumidityMin(p.idealHumidityMin);
    setIdealHumidityMax(p.idealHumidityMax);
    setBaseWaterMl(p.baseWaterMl);
    setMinRestMinutes(p.minRestMinutes);
    setRecommendedWateringsPerDay(p.recommendedWateringsPerDay);
    setFertilizerPlan(p.fertilizerPlan || '');
    setNotes(p.notes || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;

    const profileData: PlantProfile = {
      id: editingProfile ? editingProfile.id : `plant-${Date.now()}`,
      name,
      scientificName,
      variety,
      stage,
      minSoilMoisture,
      targetSoilMoisture,
      maxSoilMoisture,
      idealTempMin,
      idealTempMax,
      idealHumidityMin,
      idealHumidityMax,
      baseWaterMl,
      minRestMinutes,
      recommendedWateringsPerDay,
      fertilizerPlan,
      notes
    };

    if (editingProfile) {
      onUpdateProfiles(profiles.map(p => p.id === editingProfile.id ? profileData : p));
    } else {
      onUpdateProfiles([...profiles, profileData]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (isReadOnly || profiles.length <= 1) return;
    onUpdateProfiles(profiles.filter(p => p.id !== id));
  };

  const getStageLabel = (stg: GrowthStage) => {
    switch (stg) {
      case 'seedling': return 'Cây Con (Seedling)';
      case 'vegetative': return 'Sinh Trưởng Thân Lá (Vegetative)';
      case 'flowering': return 'Ra Hoa (Flowering)';
      case 'fruiting': return 'Nuôi Quả (Fruiting)';
      case 'harvesting': return 'Thu Hoạch (Harvesting)';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                Hồ Sơ Cây Trồng (Plant Profiles)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Thư viện thông số sinh học & ngưỡng ẩm độ tối ưu cho từng loại cây trồng. Thuật toán tưới thông minh sẽ dựa vào hồ sơ này để tính toán.
            </p>
          </div>

          {!isReadOnly && (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-emerald-600/20 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Hồ Sơ Cây Mới</span>
            </button>
          )}
        </div>
      </div>

      {/* Profiles Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {profiles.map((p) => (
          <div
            key={p.id}
            className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 hover:border-slate-700 transition"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  {p.variety}
                </span>
                <h3 className="text-lg font-bold text-white">{p.name}</h3>
                {p.scientificName && (
                  <p className="text-xs text-slate-400 italic">{p.scientificName}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-emerald-300 border border-slate-700">
                  {getStageLabel(p.stage).split('(')[0]}
                </span>
                {!isReadOnly && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {profiles.length > 1 && (
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Threshold metrics */}
            <div className="grid grid-cols-3 gap-2 p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] block">Độ Ẩm Đất Min</span>
                <strong className="text-amber-400 text-sm">{p.minSoilMoisture}%</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">Mục Tiêu Tối Ưu</span>
                <strong className="text-emerald-400 text-sm">{p.targetSoilMoisture}%</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">Ngưỡng Khóa Max</span>
                <strong className="text-rose-400 text-sm">{p.maxSoilMoisture}%</strong>
              </div>
            </div>

            {/* Environment & Irrigation specs */}
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5 text-orange-400" />
                  Nhiệt độ lý tưởng:
                </span>
                <strong className="text-white">{p.idealTempMin}°C - {p.idealTempMax}°C</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                  Độ ẩm không khí:
                </span>
                <strong className="text-white">{p.idealHumidityMin}% - {p.idealHumidityMax}%</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Sprout className="w-3.5 h-3.5 text-emerald-400" />
                  Lượng nước cơ bản:
                </span>
                <strong className="text-white">{p.baseWaterMl} ml / lần</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Timer className="w-3.5 h-3.5 text-amber-400" />
                  Nghỉ tối thiểu:
                </span>
                <strong className="text-white">{p.minRestMinutes} phút giữa 2 lần tưới</strong>
              </div>
            </div>

            {/* Notes & Fertilizer plan */}
            {p.fertilizerPlan && (
              <div className="p-2.5 bg-purple-950/20 border border-purple-800/40 rounded-lg text-xs text-purple-200">
                <span className="font-semibold block mb-0.5 flex items-center gap-1">
                  <FlaskConical className="w-3.5 h-3.5 text-purple-400" /> Dinh dưỡng:
                </span>
                {p.fertilizerPlan}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal Add / Edit Profile */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white">
                {editingProfile ? 'Chỉnh Sửa Hồ Sơ Cây Trồng' : 'Thêm Hồ Sơ Cây Trồng Mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Tên Cây Trồng</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Cà Chua Cherry"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Giống / Phân Loại</label>
                  <input
                    type="text"
                    required
                    value={variety}
                    onChange={(e) => setVariety(e.target.value)}
                    placeholder="Ví dụ: Ruby F1"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Tên Khoa Học (Tùy chọn)</label>
                  <input
                    type="text"
                    value={scientificName}
                    onChange={(e) => setScientificName(e.target.value)}
                    placeholder="Solanum lycopersicum"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Giai Đoạn Sinh Trưởng</label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as GrowthStage)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="seedling">Cây Con (Seedling)</option>
                    <option value="vegetative">Sinh Trưởng Thân Lá (Vegetative)</option>
                    <option value="flowering">Ra Hoa (Flowering)</option>
                    <option value="fruiting">Nuôi Quả (Fruiting)</option>
                    <option value="harvesting">Thu Hoạch (Harvesting)</option>
                  </select>
                </div>
              </div>

              {/* Moisture bounds */}
              <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700 space-y-2">
                <span className="font-semibold text-emerald-400 block">Ngưỡng Độ Ẩm Đất (% VWC):</span>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-400 block">Tối Thiểu (Min)</label>
                    <input
                      type="number"
                      min={10}
                      max={70}
                      value={minSoilMoisture}
                      onChange={(e) => setMinSoilMoisture(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block">Mục Tiêu (Target)</label>
                    <input
                      type="number"
                      min={20}
                      max={90}
                      value={targetSoilMoisture}
                      onChange={(e) => setTargetSoilMoisture(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block">Khóa Tránh Úng (Max)</label>
                    <input
                      type="number"
                      min={30}
                      max={95}
                      value={maxSoilMoisture}
                      onChange={(e) => setMaxSoilMoisture(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Climate Ideal */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 space-y-1">
                  <span className="font-semibold text-orange-400 block">Nhiệt Độ (°C):</span>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={idealTempMin}
                      onChange={(e) => setIdealTempMin(Number(e.target.value))}
                      className="w-1/2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={idealTempMax}
                      onChange={(e) => setIdealTempMax(Number(e.target.value))}
                      className="w-1/2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>
                <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 space-y-1">
                  <span className="font-semibold text-cyan-400 block">Độ Ẩm Không Khí (%):</span>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={idealHumidityMin}
                      onChange={(e) => setIdealHumidityMin(Number(e.target.value))}
                      className="w-1/2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={idealHumidityMax}
                      onChange={(e) => setIdealHumidityMax(Number(e.target.value))}
                      className="w-1/2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Lượng Nước Cơ Bản (ml)</label>
                  <input
                    type="number"
                    min={50}
                    max={1500}
                    value={baseWaterMl}
                    onChange={(e) => setBaseWaterMl(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Nghỉ Giữa 2 Lần Tưới (Phút)</label>
                  <input
                    type="number"
                    min={15}
                    max={720}
                    value={minRestMinutes}
                    onChange={(e) => setMinRestMinutes(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Kế Hoạch Dinh Dưỡng & Phân Bón</label>
                <input
                  type="text"
                  value={fertilizerPlan}
                  onChange={(e) => setFertilizerPlan(e.target.value)}
                  placeholder="Dung dịch dinh dưỡng A/B, NPK hòa tan..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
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
                  Lưu Hồ Sơ Cây
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
