import React, { useState } from 'react';
import { PlantProfile, GrowthStage, UserRole, SensorData, Zone, NationalCropLookupResult, NationalPlantAuditResult } from '../types';
import { lookupNationalCropProfile, auditNationalPlantStatus } from '../services/nationalAgriService';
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
  Check,
  Bot,
  Sparkles,
  ShieldCheck,
  Search,
  Activity,
  AlertTriangle,
  RefreshCw,
  Send,
  HelpCircle,
  FileCheck2,
  Layers,
  ArrowRight,
  TrendingUp,
  Cpu,
  BadgeCheck,
  Award
} from 'lucide-react';

interface PlantProfilesViewProps {
  profiles: PlantProfile[];
  onUpdateProfiles: (profiles: PlantProfile[]) => void;
  userRole: UserRole;
  sensorData?: SensorData;
  zones?: Zone[];
  onAddLog?: (type: any, message: string, severity?: any) => void;
}

const SAMPLE_CROPS = [
  'Dưa lưới Huỳnh Long',
  'Hoa Lan Hồ Điệp',
  'Cây Sầu Riêng con',
  'Ớt hiểm quả chỉ thiên',
  'Rau bina Chân Vịt',
  'Dâu tây Hana Mộc Châu',
  'Cà chua bi bạch tuộc',
  'Cây Trà Hoa Vàng',
  'Nấm Đông Trùng Hạ Thảo',
  'Bắp Cải Tím F1'
];

export const PlantProfilesView: React.FC<PlantProfilesViewProps> = ({
  profiles,
  onUpdateProfiles,
  userRole,
  sensorData = {
    airTemp: 28.5,
    airHumidity: 72,
    soilMoisture: 58,
    soilTemp: 24.2,
    waterTankLevel: 82,
    lightLux: 42000,
    co2Ppm: 680,
    waterFlowRate: 0,
    waterFlowRateLpm: 0,
    flowVolumeToday: 18.5,
    sensorFault: false,
    lastHeartbeat: new Date().toISOString(),
    timestamp: new Date().toISOString()
  },
  zones = [],
  onAddLog
}) => {
  // Modal Standard Manual Add/Edit
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProfile, setEditingProfile] = useState<PlantProfile | null>(null);

  // Modal AI Checkbot Custom Crop
  const [isAiCheckbotOpen, setIsAiCheckbotOpen] = useState<boolean>(false);
  const [cropInputQuery, setCropInputQuery] = useState<string>('');
  const [varietyHint, setVarietyHint] = useState<string>('');
  const [stageHint, setStageHint] = useState<GrowthStage>('vegetative');
  const [cultivationMethod, setCultivationMethod] = useState<string>('Giá thể xơ dừa tưới nhỏ giọt công nghệ cao');
  const [region, setRegion] = useState<string>('Đồng bằng & Cao nguyên Việt Nam');
  const [isAiSearching, setIsAiSearching] = useState<boolean>(false);
  const [aiLookupResult, setAiLookupResult] = useState<NationalCropLookupResult | null>(null);
  const [aiSearchError, setAiSearchError] = useState<string | null>(null);

  // Chatbot tab inside AI Checkbot Modal
  const [checkbotTab, setCheckbotTab] = useState<'extract' | 'chat'>('extract');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; time: string }>>([
    {
      sender: 'bot',
      text: 'Xin chào! Tôi là **Checkbot AI Dữ Liệu Nông Nghiệp Quốc Gia** (đối chiếu tiêu chuẩn TCVN, Viện Khoa học Nông nghiệp VN & Trung tâm Khuyến Nông Quốc Gia).\n\nBạn có thể nhập tên bất kỳ loại cây trồng nào (ví dụ: *Dưa lưới Huỳnh Long*, *Hoa lan Hồ Điệp*, *Sầu riêng con*, *Rau bina*, *Cây trà hoa vàng*) hoặc đặt câu hỏi về ngưỡng ẩm đất, nhiệt độ, VPD và phác đồ dinh dưỡng!',
      time: 'Hệ thống'
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // Modal AI Audit Plant Status against National Standards
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);
  const [auditingProfile, setAuditingProfile] = useState<PlantProfile | null>(null);
  const [auditResult, setAuditResult] = useState<NationalPlantAuditResult | null>(null);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);

  // Form states for manual modal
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
  const [nationalStandardRef, setNationalStandardRef] = useState('');
  const [targetVpdMin, setTargetVpdMin] = useState<number>(0.8);
  const [targetVpdMax, setTargetVpdMax] = useState<number>(1.2);
  const [idealEc, setIdealEc] = useState<string>('1.8 - 2.2 mS/cm');
  const [idealPh, setIdealPh] = useState<string>('5.8 - 6.5');
  const [cycleDays, setCycleDays] = useState<number>(90);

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
    setNationalStandardRef('Quy Chuẩn Kỹ Thuật Nông Nghiệp Khuyến Nông Quốc Gia');
    setTargetVpdMin(0.8);
    setTargetVpdMax(1.2);
    setIdealEc('1.8 - 2.2 mS/cm');
    setIdealPh('5.8 - 6.5');
    setCycleDays(90);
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
    setNationalStandardRef(p.nationalStandardRef || 'Quy Chuẩn Kỹ Thuật Nông Nghiệp Khuyến Nông Quốc Gia');
    setTargetVpdMin(p.targetVpdMin || 0.8);
    setTargetVpdMax(p.targetVpdMax || 1.2);
    setIdealEc(p.idealEc || '1.8 - 2.2 mS/cm');
    setIdealPh(p.idealPh || '5.8 - 6.5');
    setCycleDays(p.cycleDays || 90);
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
      notes,
      nationalStandardRef,
      targetVpdMin,
      targetVpdMax,
      idealEc,
      idealPh,
      cycleDays
    };

    if (editingProfile) {
      onUpdateProfiles(profiles.map(p => p.id === editingProfile.id ? profileData : p));
      if (onAddLog) onAddLog('SYSTEM', `Cập nhật hồ sơ cây trồng: ${name}`, 'INFO');
    } else {
      onUpdateProfiles([...profiles, profileData]);
      if (onAddLog) onAddLog('SYSTEM', `Thêm hồ sơ cây trồng mới: ${name}`, 'INFO');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (isReadOnly || profiles.length <= 1) return;
    const target = profiles.find(p => p.id === id);
    onUpdateProfiles(profiles.filter(p => p.id !== id));
    if (onAddLog && target) onAddLog('SYSTEM', `Xóa hồ sơ cây trồng: ${target.name}`, 'WARNING');
  };

  // ----------------------------------------------------
  // AI CHECKBOT: Lookup any crop on National Agricultural Database
  // ----------------------------------------------------
  const handleAiLookupCrop = async (cropNameToQuery?: string) => {
    const query = (cropNameToQuery || cropInputQuery).trim();
    if (!query) return;

    setIsAiSearching(true);
    setAiSearchError(null);
    setAiLookupResult(null);

    try {
      const data = await lookupNationalCropProfile(
        query,
        varietyHint,
        stageHint,
        cultivationMethod,
        region
      );
      setAiLookupResult(data);
    } catch (err: any) {
      setAiSearchError(err.message || 'Lỗi khi tra cứu dữ liệu cây trồng từ AI');
    } finally {
      setIsAiSearching(false);
    }
  };

  // One-click save AI Generated Profile into Greenhouse Profiles
  const handleSaveAiProfileToGreenhouse = () => {
    if (!aiLookupResult || isReadOnly) return;

    const newProfile: PlantProfile = {
      id: `plant-ai-${Date.now()}`,
      name: aiLookupResult.name,
      scientificName: aiLookupResult.scientificName,
      variety: aiLookupResult.variety,
      stage: aiLookupResult.stage,
      minSoilMoisture: aiLookupResult.minSoilMoisture,
      targetSoilMoisture: aiLookupResult.targetSoilMoisture,
      maxSoilMoisture: aiLookupResult.maxSoilMoisture,
      idealTempMin: aiLookupResult.idealTempMin,
      idealTempMax: aiLookupResult.idealTempMax,
      idealHumidityMin: aiLookupResult.idealHumidityMin,
      idealHumidityMax: aiLookupResult.idealHumidityMax,
      targetVpdMin: aiLookupResult.targetVpdMin,
      targetVpdMax: aiLookupResult.targetVpdMax,
      baseWaterMl: aiLookupResult.baseWaterMl,
      minRestMinutes: aiLookupResult.minRestMinutes,
      recommendedWateringsPerDay: aiLookupResult.recommendedWateringsPerDay,
      fertilizerPlan: aiLookupResult.fertilizerPlan,
      idealEc: aiLookupResult.idealEc,
      idealPh: aiLookupResult.idealPh,
      cycleDays: aiLookupResult.cycleDays,
      nationalStandardRef: aiLookupResult.nationalStandardRef,
      notes: aiLookupResult.agronomicHighlights?.join('. ') || 'Được đồng bộ từ Dữ Liệu Nông Nghiệp Quốc Gia.',
      diseaseResistance: aiLookupResult.keyPestsAndDiseases
    };

    onUpdateProfiles([...profiles, newProfile]);
    if (onAddLog) {
      onAddLog('SYSTEM', `🤖 AI Checkbot đã thêm cây trồng tùy ý: "${newProfile.name}" chuẩn ${newProfile.nationalStandardRef}`, 'INFO');
    }

    setIsAiCheckbotOpen(false);
    setAiLookupResult(null);
  };

  // AI Chatbot message sender
  const handleSendChatMessage = async () => {
    const q = chatInput.trim();
    if (!q || isChatLoading) return;

    const userMsg = { sender: 'user' as const, text: q, time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/ai/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `[DỮ LIỆU NÔNG NGHIỆP QUỐC GIA & THÊM CÂY TÙY Ý] ${q}`,
          sensorData,
          zone: zones[0],
          profile: profiles[0]
        })
      });
      const data = await response.json();
      const botReply = {
        sender: 'bot' as const,
        text: data.advice || 'Đã ghi nhận yêu cầu đối chiếu dữ liệu nông nghiệp.',
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, botReply]);
    } catch (err: any) {
      setChatMessages(prev => [...prev, {
        sender: 'bot',
        text: 'Không thể kết nối dịch vụ AI. Bạn có thể sử dụng tính năng Tra Cứu & Trích Xuất Dữ Liệu Nông Nghiệp Quốc Gia ở tab bên cạnh.',
        time: 'Lỗi'
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // ----------------------------------------------------
  // AI AUDIT: Check plant status against National Agricultural Standards
  // ----------------------------------------------------
  const handleOpenAuditModal = async (profile: PlantProfile) => {
    setAuditingProfile(profile);
    setIsAuditModalOpen(true);
    setIsAuditing(true);
    setAuditResult(null);

    // Calculate VPD for context
    const temp = sensorData.airTemp;
    const rh = sensorData.airHumidity;
    const svp = 0.61078 * Math.exp((17.27 * temp) / (temp + 237.3));
    const avp = svp * (rh / 100);
    const vpdKpa = Number((svp - avp).toFixed(2));

    const matchedZone = zones.find(z => z.plantProfileId === profile.id) || zones[0];

    try {
      const res = await auditNationalPlantStatus(profile, sensorData, matchedZone, vpdKpa);
      setAuditResult(res);

      // Save audit result onto the profile in state
      const updatedProfile: PlantProfile = {
        ...profile,
        lastNationalAudit: {
          auditedAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('vi-VN'),
          healthScore: res.healthScore,
          status: res.complianceStatus === 'DAT_CHUAN' ? 'OPTIMAL' : res.complianceStatus === 'CAN_HIEU_CHINH' ? 'WARNING' : 'CRITICAL',
          summary: res.growthEvaluation,
          recommendation: res.immediateInterventions?.[0] || 'Duy trì chăm sóc chuẩn',
          standardRef: res.nationalStandardRef
        }
      };

      onUpdateProfiles(profiles.map(p => p.id === profile.id ? updatedProfile : p));

      if (onAddLog) {
        onAddLog('SYSTEM', `🔍 AI Kiểm Định Chuẩn Quốc Gia [${profile.name}]: Đạt ${res.healthScore} điểm (${res.complianceStatus})`, res.complianceStatus === 'DAT_CHUAN' ? 'INFO' : 'WARNING');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAuditing(false);
    }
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
      {/* Header Banner with Main Checkbot Action */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                Hồ Sơ Cây Trồng & Cơ Sở Dữ Liệu Nông Nghiệp Quốc Gia
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-700/60">
                <ShieldCheck className="w-3.5 h-3.5" /> Chuẩn TCVN & Khuyến Nông VN
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Hệ thống tích hợp <strong>Checkbot AI</strong> tra cứu tự động thông số sinh học, độ ẩm đất, vi khí hậu và phác đồ phân bón chuẩn quốc gia cho <strong>bất kỳ loại cây trồng nào</strong>.
            </p>
          </div>

          {!isReadOnly && (
            <div className="flex items-center gap-2.5 flex-wrap self-start lg:self-auto">
              {/* PRIMARY CHECKBOT BUTTON */}
              <button
                onClick={() => {
                  setIsAiCheckbotOpen(true);
                  setCropInputQuery('');
                  setAiLookupResult(null);
                  setAiSearchError(null);
                }}
                className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-900/30 border border-emerald-400/30 group"
              >
                <Bot className="w-4 h-4 text-emerald-200 group-hover:scale-110 transition-transform" />
                <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                <span>Checkbot Thêm Cây Tùy Ý (AI Quốc Gia)</span>
              </button>

              {/* Manual Add Button */}
              <button
                onClick={handleOpenAdd}
                className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 border border-slate-700"
              >
                <Plus className="w-4 h-4 text-slate-400" />
                <span>Thêm Thủ Công</span>
              </button>
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto text-xs text-slate-400">
          <span className="text-[11px] whitespace-nowrap text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-400" /> Cây mẫu tra cứu nhanh:
          </span>
          {SAMPLE_CROPS.slice(0, 6).map((c, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCropInputQuery(c);
                setIsAiCheckbotOpen(true);
                setCheckbotTab('extract');
                handleAiLookupCrop(c);
              }}
              className="px-2.5 py-1 bg-slate-800/60 hover:bg-emerald-950/60 hover:text-emerald-300 hover:border-emerald-700/60 border border-slate-700/60 rounded-lg text-slate-300 whitespace-nowrap text-[11px] transition"
            >
              + {c}
            </button>
          ))}
        </div>
      </div>

      {/* Profiles Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {profiles.map((p) => (
          <div
            key={p.id}
            className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 hover:border-slate-700 transition relative flex flex-col justify-between"
          >
            <div>
              {/* Top Card Header */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                      {p.variety}
                    </span>
                    {p.cycleDays && (
                      <span className="text-[10px] font-medium text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                        Vụ: {p.cycleDays} ngày
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">{p.name}</h3>
                  {p.scientificName && (
                    <p className="text-xs text-slate-400 italic">{p.scientificName}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-emerald-300 border border-slate-700 whitespace-nowrap">
                    {getStageLabel(p.stage).split('(')[0]}
                  </span>
                  {!isReadOnly && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        title="Chỉnh sửa hồ sơ"
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {profiles.length > 1 && (
                        <button
                          onClick={() => handleDelete(p.id)}
                          title="Xóa hồ sơ"
                          className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* National Standard Tag */}
              {p.nationalStandardRef && (
                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-emerald-300/90 bg-emerald-950/30 border border-emerald-800/30 px-2.5 py-1 rounded-lg">
                  <Award className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span className="truncate font-medium">Quy chuẩn đối chiếu: {p.nationalStandardRef}</span>
                </div>
              )}

              {/* Threshold metrics */}
              <div className="grid grid-cols-3 gap-2 p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 text-xs mt-3">
                <div>
                  <span className="text-slate-400 text-[10px] block">Ẩm Đất Min</span>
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
              <div className="space-y-2 text-xs text-slate-300 mt-3">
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
                    Độ ẩm không khí & VPD:
                  </span>
                  <strong className="text-white">
                    {p.idealHumidityMin}% - {p.idealHumidityMax}%
                    {p.targetVpdMin ? ` (${p.targetVpdMin} - ${p.targetVpdMax} kPa)` : ''}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Sprout className="w-3.5 h-3.5 text-emerald-400" />
                    Lượng nước & Nghỉ:
                  </span>
                  <strong className="text-white">{p.baseWaterMl} ml | Nghỉ {p.minRestMinutes}p</strong>
                </div>
                {(p.idealEc || p.idealPh) && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-purple-400" />
                      EC & pH chuẩn:
                    </span>
                    <strong className="text-purple-300">{p.idealEc || '1.8 mS/cm'} | pH {p.idealPh || '6.0'}</strong>
                  </div>
                )}
              </div>

              {/* Fertilizer plan */}
              {p.fertilizerPlan && (
                <div className="mt-3 p-2.5 bg-purple-950/20 border border-purple-800/40 rounded-lg text-xs text-purple-200">
                  <span className="font-semibold block mb-0.5 flex items-center gap-1">
                    <FlaskConical className="w-3.5 h-3.5 text-purple-400" /> Dinh dưỡng Khuyến Nông:
                  </span>
                  {p.fertilizerPlan}
                </div>
              )}

              {/* Last National Audit Tag if exists */}
              {p.lastNationalAudit && (
                <div className="mt-3 p-2.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-emerald-400" /> Kết Quả Kiểm Định Quốc Gia:
                    </span>
                    <span className={`px-2 py-0.2 rounded text-[10px] font-bold ${
                      p.lastNationalAudit.status === 'OPTIMAL' ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' :
                      p.lastNationalAudit.status === 'WARNING' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                      'bg-rose-950 text-rose-300 border border-rose-700'
                    }`}>
                      {p.lastNationalAudit.healthScore}/100 Điểm
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{p.lastNationalAudit.summary}</p>
                </div>
              )}
            </div>

            {/* Bottom Card Action: Audit Live Status with National Agricultural Database */}
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => handleOpenAuditModal(p)}
                className="w-full py-2 px-3 bg-slate-800/90 hover:bg-emerald-950/60 hover:text-emerald-300 hover:border-emerald-700/60 text-slate-200 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 border border-slate-700 shadow-sm"
              >
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>AI Đối Chiếu & Cập Nhật Tình Trạng Cây Theo Chuẩn Quốc Gia</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: AI CHECKBOT THÊM CÂY TÙY Ý & TRA CỨU DỮ LIỆU NÔNG NGHIỆP QUỐC GIA */}
      {/* ========================================================================= */}
      {isAiCheckbotOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl p-5 sm:p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-white flex items-center gap-2">
                      Checkbot Thêm Cây Tùy Ý & Tra Cứu Dữ Liệu Nông Nghiệp Quốc Gia
                    </h3>
                    <p className="text-xs text-slate-400">
                      Tự động trích xuất thông số sinh học, độ ẩm đất, VPD và dinh dưỡng theo tiêu chuẩn Khuyến Nông Việt Nam.
                    </p>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsAiCheckbotOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex border-b border-slate-800 gap-4 text-xs font-semibold">
              <button
                onClick={() => setCheckbotTab('extract')}
                className={`pb-2.5 flex items-center gap-1.5 transition ${
                  checkbotTab === 'extract'
                    ? 'text-emerald-400 border-b-2 border-emerald-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                Tra Cứu & Trích Xuất Dữ Liệu Chuẩn Quốc Gia
              </button>
              <button
                onClick={() => setCheckbotTab('chat')}
                className={`pb-2.5 flex items-center gap-1.5 transition ${
                  checkbotTab === 'chat'
                    ? 'text-emerald-400 border-b-2 border-emerald-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Bot className="w-4 h-4" />
                Trò Chuyện Trực Tiếp Với Checkbot Nông Nghiệp
              </button>
            </div>

            {/* TAB 1: EXTRACT & ADD ARBITRARY PLANT */}
            {checkbotTab === 'extract' && (
              <div className="space-y-4">
                {/* Search Bar */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-200">
                    Nhập tên bất kỳ loại cây trồng nào bạn muốn thêm vào nhà kính:
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={cropInputQuery}
                        onChange={(e) => setCropInputQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAiLookupCrop();
                        }}
                        placeholder="Ví dụ: Dưa lưới Huỳnh Long, Lan Hồ Điệp, Cây Sầu Riêng con, Rau bina Chân Vịt, Ớt hiểm..."
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={isAiSearching || !cropInputQuery.trim()}
                      onClick={() => handleAiLookupCrop()}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-emerald-900/30 whitespace-nowrap"
                    >
                      {isAiSearching ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Đang tra cứu...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          <span>AI Tra Cứu Quốc Gia</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Quick Chips */}
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[11px] text-slate-400">Gợi ý nhanh:</span>
                  {SAMPLE_CROPS.map((c, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setCropInputQuery(c);
                        handleAiLookupCrop(c);
                      }}
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-[11px] rounded text-slate-300 border border-slate-700 transition"
                    >
                      {c}
                    </button>
                  ))}
                </div>

                {/* Additional Optional Parameters */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-800/40 rounded-xl border border-slate-800 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1 text-[11px]">Gợi ý giống/chủng:</label>
                    <input
                      type="text"
                      value={varietyHint}
                      onChange={(e) => setVarietyHint(e.target.value)}
                      placeholder="F1 / Ghép gốc / Thuần chủng"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1 text-[11px]">Giai đoạn sinh trưởng:</label>
                    <select
                      value={stageHint}
                      onChange={(e) => setStageHint(e.target.value as GrowthStage)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    >
                      <option value="seedling">Cây con (Seedling)</option>
                      <option value="vegetative">Sinh trưởng thân lá (Vegetative)</option>
                      <option value="flowering">Ra hoa (Flowering)</option>
                      <option value="fruiting">Nuôi quả (Fruiting)</option>
                      <option value="harvesting">Thu hoạch (Harvesting)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1 text-[11px]">Phương pháp canh tác:</label>
                    <input
                      type="text"
                      value={cultivationMethod}
                      onChange={(e) => setCultivationMethod(e.target.value)}
                      placeholder="Giá thể xơ dừa / Thủy canh / Đất"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                </div>

                {/* Error Banner */}
                {aiSearchError && (
                  <div className="p-3 bg-rose-950/40 border border-rose-800 rounded-xl text-xs text-rose-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    <span>{aiSearchError}</span>
                  </div>
                )}

                {/* Loading State */}
                {isAiSearching && (
                  <div className="p-8 text-center space-y-3 bg-slate-800/30 rounded-2xl border border-slate-800">
                    <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                    <h4 className="text-sm font-bold text-white">Đang kết nối Cơ sở Dữ liệu Nông nghiệp Quốc gia...</h4>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      AI đang đối chiếu Quy chuẩn kỹ thuật TCVN/QCVN, tính toán ngưỡng ẩm đất tối ưu, áp suất hơi nước VPD và lập phác đồ dinh dưỡng cho <strong>{cropInputQuery}</strong>.
                    </p>
                  </div>
                )}

                {/* AI RESULT PREVIEW CARD */}
                {aiLookupResult && !isAiSearching && (
                  <div className="bg-slate-800/70 border border-emerald-700/60 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
                    <div className="flex items-start justify-between gap-3 border-b border-slate-700/80 pb-3">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/50">
                          {aiLookupResult.variety}
                        </span>
                        <h4 className="text-lg font-bold text-white mt-1">{aiLookupResult.name}</h4>
                        <p className="text-xs text-slate-400 italic">{aiLookupResult.scientificName}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-900/60 text-emerald-200 border border-emerald-700/60 block">
                          Chu kỳ vụ: {aiLookupResult.cycleDays} ngày
                        </span>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          Giai đoạn: {getStageLabel(aiLookupResult.stage).split('(')[0]}
                        </span>
                      </div>
                    </div>

                    {/* National Standard Reference Badge */}
                    <div className="flex items-center gap-2 p-2.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-200">
                      <Award className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      <div>
                        <strong className="text-white block">Căn cứ Quy chuẩn Quốc Gia:</strong>
                        <span className="text-[11px] text-slate-300">{aiLookupResult.nationalStandardRef}</span>
                      </div>
                    </div>

                    {/* Threshold Visual Meters */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700/60">
                        <span className="text-slate-400 text-[10px] block">Ngưỡng Ẩm Đất Tưới</span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <span className="text-amber-400 font-bold">{aiLookupResult.minSoilMoisture}%</span>
                          <span className="text-slate-500">→</span>
                          <span className="text-emerald-400 font-bold text-base">{aiLookupResult.targetSoilMoisture}%</span>
                          <span className="text-slate-500">→</span>
                          <span className="text-rose-400 font-bold">{aiLookupResult.maxSoilMoisture}%</span>
                        </div>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Min → Target → Max úng</span>
                      </div>

                      <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700/60">
                        <span className="text-slate-400 text-[10px] block">Nhiệt & Ẩm Không Khí</span>
                        <strong className="text-white block text-sm mt-0.5">
                          {aiLookupResult.idealTempMin}°C - {aiLookupResult.idealTempMax}°C
                        </strong>
                        <span className="text-[10px] text-cyan-300 block mt-0.5">
                          RH: {aiLookupResult.idealHumidityMin}% - {aiLookupResult.idealHumidityMax}% | VPD: {aiLookupResult.targetVpdMin}-{aiLookupResult.targetVpdMax} kPa
                        </span>
                      </div>

                      <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-700/60">
                        <span className="text-slate-400 text-[10px] block">Lượng Nước & Nghỉ</span>
                        <strong className="text-white block text-sm mt-0.5">
                          {aiLookupResult.baseWaterMl} ml / lần
                        </strong>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {aiLookupResult.recommendedWateringsPerDay} lần/ngày (Nghỉ {aiLookupResult.minRestMinutes}p)
                        </span>
                      </div>
                    </div>

                    {/* EC, pH and Fertilizer formula */}
                    <div className="p-3 bg-purple-950/30 border border-purple-800/40 rounded-xl text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-purple-300 flex items-center gap-1.5">
                          <FlaskConical className="w-3.5 h-3.5 text-purple-400" /> Dinh Dưỡng NPK & Khoáng Vi Lượng Chuẩn:
                        </span>
                        <span className="text-purple-200 font-medium">EC: {aiLookupResult.idealEc} | pH: {aiLookupResult.idealPh}</span>
                      </div>
                      <p className="text-slate-300 text-[11px]">{aiLookupResult.fertilizerPlan}</p>
                    </div>

                    {/* Agronomic Highlights & Pest Risks */}
                    {aiLookupResult.agronomicHighlights && aiLookupResult.agronomicHighlights.length > 0 && (
                      <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/60 text-xs space-y-1">
                        <strong className="text-slate-300 block text-[11px]">Đặc Tính Sinh Học & Lưu Ý Canh Tác:</strong>
                        <ul className="list-disc list-inside space-y-0.5 text-slate-400 text-[11px]">
                          {aiLookupResult.agronomicHighlights.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Save to Greenhouse Profile Button */}
                    <div className="pt-2 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setAiLookupResult(null)}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-medium"
                      >
                        Tra cứu cây khác
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveAiProfileToGreenhouse}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-900/30"
                      >
                        <Check className="w-4 h-4" />
                        <span>Lưu & Thêm Vào Hồ Sơ Nhà Kính</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: CHATBOT CONSULTANT */}
            {checkbotTab === 'chat' && (
              <div className="space-y-3">
                {/* Chat Message Box */}
                <div className="h-72 bg-slate-950/80 border border-slate-800 rounded-xl p-4 overflow-y-auto space-y-3 text-xs">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.sender === 'bot' && (
                        <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0 text-white text-[10px]">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <div
                        className={`p-3 rounded-2xl max-w-[80%] ${
                          msg.sender === 'user'
                            ? 'bg-emerald-600 text-white rounded-tr-none'
                            : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/80 whitespace-pre-line'
                        }`}
                      >
                        <p>{msg.text}</p>
                        <span className="text-[9px] opacity-60 block mt-1 text-right">{msg.time}</span>
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex items-center gap-2 text-slate-400 text-xs">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                      <span>Checkbot đang phân tích dữ liệu nông nghiệp...</span>
                    </div>
                  )}
                </div>

                {/* Chat Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendChatMessage();
                    }}
                    placeholder="Đặt câu hỏi về cây trồng, độ ẩm đất, tiêu chuẩn TCVN, nấm bệnh..."
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={handleSendChatMessage}
                    disabled={isChatLoading || !chatInput.trim()}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <Send className="w-4 h-4" />
                    <span>Gửi</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: AI ĐỐI CHIẾU & CẬP NHẬT TÌNH TRẠNG CHUẨN QUỐC GIA (AUDIT) */}
      {/* ========================================================================= */}
      {isAuditModalOpen && auditingProfile && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                  {auditingProfile.variety}
                </span>
                <h3 className="font-bold text-base text-white mt-1 flex items-center gap-2">
                  AI Đối Chiếu Tình Trạng: {auditingProfile.name}
                </h3>
                <p className="text-xs text-slate-400">
                  So sánh cảm biến thực tế với Chuẩn Nông Nghiệp Quốc Gia: {auditingProfile.nationalStandardRef || 'QCVN Khuyến Nông'}
                </p>
              </div>
              <button 
                onClick={() => setIsAuditModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isAuditing && (
              <div className="p-8 text-center space-y-3 bg-slate-800/40 rounded-2xl border border-slate-800">
                <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                <h4 className="text-sm font-bold text-white">Đang thực hiện kiểm định & đối chiếu...</h4>
                <p className="text-xs text-slate-400">
                  Phân tích ẩm độ đất ({sensorData.soilMoisture}%), nhiệt độ ({sensorData.airTemp}°C), ẩm khí ({sensorData.airHumidity}%) so với ngưỡng sinh trưởng tối ưu.
                </p>
              </div>
            )}

            {auditResult && !isAuditing && (
              <div className="space-y-4 text-xs">
                {/* Score and Status Banner */}
                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Điểm Sức Khỏe Sinh Học:</span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-3xl font-extrabold text-white">{auditResult.healthScore}</span>
                      <span className="text-slate-400">/ 100 Điểm</span>
                    </div>
                  </div>

                  <div>
                    <span className={`px-3 py-1.5 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 ${
                      auditResult.complianceStatus === 'DAT_CHUAN'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-600'
                        : auditResult.complianceStatus === 'CAN_HIEU_CHINH'
                        ? 'bg-amber-950 text-amber-300 border border-amber-600'
                        : 'bg-rose-950 text-rose-300 border border-rose-600'
                    }`}>
                      <BadgeCheck className="w-4 h-4" />
                      {auditResult.complianceStatus === 'DAT_CHUAN' ? 'ĐẠT CHUẨN QUỐC GIA' :
                       auditResult.complianceStatus === 'CAN_HIEU_CHINH' ? 'CẦN HIỆU CHỈNH VI KHÍ HẬU' : 'CẢNH BÁO NGUY CƠ'}
                    </span>
                  </div>
                </div>

                {/* Evaluation text */}
                <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/60">
                  <strong className="text-slate-300 block mb-1">Nhận Định Tình Trạng Sinh Trưởng:</strong>
                  <p className="text-slate-300 leading-relaxed">{auditResult.growthEvaluation}</p>
                </div>

                {/* Metrics Comparison Table */}
                <div className="border border-slate-800 rounded-xl overflow-hidden">
                  <div className="bg-slate-800/80 px-3 py-2 font-semibold text-slate-300 border-b border-slate-800 text-[11px]">
                    Bảng Đối Chiếu Chỉ Số Cảm Biến vs Chuẩn Quốc Gia
                  </div>
                  <div className="divide-y divide-slate-800/60">
                    {auditResult.metricsComparison?.map((m, idx) => (
                      <div key={idx} className="p-3 bg-slate-900/60 flex items-start justify-between gap-3 text-xs">
                        <div>
                          <strong className="text-white block">{m.metric}</strong>
                          <span className="text-slate-400 text-[11px]">Đo được: <strong className="text-emerald-300">{m.actual}</strong> | Chuẩn: {m.standard}</span>
                          <p className="text-slate-300 text-[11px] mt-0.5">{m.evaluation}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                          m.status === 'OPTIMAL' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                          m.status === 'SLIGHT_DEV' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                          'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}>
                          {m.status === 'OPTIMAL' ? 'Tối ưu' : m.status === 'SLIGHT_DEV' ? 'Lệch nhẹ' : 'Cảnh báo'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Immediate Interventions */}
                {auditResult.immediateInterventions && auditResult.immediateInterventions.length > 0 && (
                  <div className="p-3.5 bg-emerald-950/30 border border-emerald-800/50 rounded-xl space-y-1.5">
                    <strong className="text-emerald-300 block text-xs flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" /> Hành Động Khuyến Nghị Can Thiệp Ngay:
                    </strong>
                    <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                      {auditResult.immediateInterventions.map((act, i) => (
                        <li key={i}>{act}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAuditModalOpen(false)}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                  >
                    Đã Ghi Nhận & Đóng
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: MANUAL ADD / EDIT PROFILE */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white">
                {editingProfile ? 'Chỉnh Sửa Hồ Sơ Cây Trồng' : 'Thêm Hồ Sơ Cây Trồng Thủ Công'}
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

              {/* National standard ref */}
              <div>
                <label className="block text-slate-300 font-medium mb-1">Quy Chuẩn Nông Nghiệp Quốc Gia Tham Chiếu</label>
                <input
                  type="text"
                  value={nationalStandardRef}
                  onChange={(e) => setNationalStandardRef(e.target.value)}
                  placeholder="Ví dụ: TCVN 11892-1:2017 & Hướng Dẫn Kỹ Thuật Khuyến Nông Quốc Gia"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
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
