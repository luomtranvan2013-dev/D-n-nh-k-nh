import React from 'react';
import { UserRole } from '../types';
import { 
  Sprout, 
  ShieldCheck, 
  AlertTriangle, 
  Power, 
  Clock, 
  Wifi, 
  UserCircle2, 
  Layers, 
  Calendar, 
  BookOpen, 
  Cpu, 
  LineChart, 
  Sparkles, 
  Radio, 
  Bell, 
  Sliders,
  FlaskConical,
  Camera,
  Bot,
  ShieldAlert,
  TrendingUp,
  Maximize2,
  RotateCw
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  isSimulating: boolean;
  setIsSimulating: (val: boolean) => void;
  simulatedTime: string;
  isEmergencyStopped: boolean;
  onEmergencyStop: () => void;
  unreadAlertCount: number;
  isOnline: boolean;
  onOpenCheckbot?: () => void;
  currentDayIndex?: number;
  repeatConfig?: {
    enabled: boolean;
    mode: 'INFINITE' | 'FIXED_WEEKS';
    currentWeek: number;
    totalWeeks: number;
    completedCycles: number;
  };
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

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  userRole,
  setUserRole,
  isSimulating,
  setIsSimulating,
  simulatedTime,
  isEmergencyStopped,
  onEmergencyStop,
  unreadAlertCount,
  isOnline,
  onOpenCheckbot,
  currentDayIndex = 3,
  repeatConfig
}) => {
  const tabs = [
    { id: 'schedule', label: 'Lịch 7 Ngày & Tuần Hoàn 🔄', icon: Calendar },
    { id: 'dashboard', label: 'Tổng Quan', icon: Layers },
    { id: 'digital-twin', label: 'Digital Twin (Bản Sao Số)', icon: Maximize2 },
    { id: 'fertigation', label: 'Fertigation & Lưu Lượng', icon: FlaskConical },
    { id: 'batches', label: 'Nhật Ký Mùa Vụ', icon: Sprout },
    { id: 'camera-ai', label: 'Camera AI Giám Sát', icon: Camera },
    { id: 'profiles', label: 'Hồ Sơ Cây & TCVN', icon: BookOpen },
    { id: 'rules', label: 'Rule Engine', icon: Cpu },
    { id: 'farm-economics', label: 'Hiệu Quả & Chi Phí', icon: TrendingUp },
    { id: 'device-health', label: 'Sức Khỏe & Failsafe', icon: ShieldAlert, badge: unreadAlertCount },
    { id: 'analytics', label: 'Biểu Đồ Cảm Biến', icon: LineChart },
    { id: 'simulation', label: 'Giả Lập IoT', icon: Sliders },
    { id: 'ai-assistant', label: 'AI Sâu Bệnh & IPM', icon: Sparkles },
    { id: 'mqtt-hardware', label: 'ESP32 & MQTT', icon: Radio },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 shadow-lg">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-600/30">
              <Sprout className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-white tracking-tight">Smart Greenhouse IoT</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  v2.5 Pro
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Hệ thống Nhà Kính Trồng Cây & Tưới Tiêu Thông Minh</p>
            </div>
          </div>

          {/* Center Status Indicators */}
          <div className="hidden md:flex items-center gap-4 text-xs">
            {/* Connection Status */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
              <Wifi className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-300 font-medium">{isOnline ? 'ESP32 Online' : 'Mất kết nối'}</span>
            </div>

            {/* 7-Day Schedule & Repeating Cycle Quick Status */}
            <button
              onClick={() => setCurrentTab('schedule')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition cursor-pointer text-xs ${
                currentTab === 'schedule'
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300 font-semibold shadow-sm shadow-emerald-500/20'
                  : 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700/80 hover:border-emerald-500/40'
              }`}
              title="Nhấp để xem & cài đặt Lịch tưới 7 ngày và Vòng lặp tuần hoàn"
            >
              <RotateCw className={`w-3.5 h-3.5 text-emerald-400 ${repeatConfig?.enabled ? 'animate-spin-slow' : ''}`} />
              <span className="font-semibold text-slate-200">{DAY_NAMES[currentDayIndex] || 'Thứ Năm'}</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30">
                {repeatConfig?.enabled 
                  ? (repeatConfig.mode === 'INFINITE' ? `Tuần ${repeatConfig.currentWeek} (Lặp Vô Hạn 🔄)` : `Tuần ${repeatConfig.currentWeek}/${repeatConfig.totalWeeks} 🔄`) 
                  : 'Lặp Tắt'}
              </span>
            </button>

            {/* Time Indicator */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{simulatedTime}</span>
              {isSimulating && <span className="text-amber-400 text-[10px] uppercase font-semibold">(Sim)</span>}
            </div>

            {/* Simulation mode quick toggle */}
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 border ${
                isSimulating 
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30' 
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              {isSimulating ? 'Đang Giả Lập' : 'Chế Độ Thực'}
            </button>
          </div>

          {/* Right Actions: Checkbot, Role Selector & Emergency Stop */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Checkbot Assistant Button */}
            {onOpenCheckbot && (
              <button
                onClick={onOpenCheckbot}
                className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-500/10 transition"
              >
                <Bot className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">Checkbot AI</span>
              </button>
            )}

            {/* Role Switcher */}
            <div className="flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700 text-xs">
              <UserCircle2 className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value as UserRole)}
                className="bg-transparent text-slate-200 text-xs font-medium focus:outline-none pr-2 cursor-pointer"
              >
                <option value="owner" className="bg-slate-800">Chủ Nhà Vườn (Owner)</option>
                <option value="manager" className="bg-slate-800">Kỹ Thuật Viên (Manager)</option>
                <option value="viewer" className="bg-slate-800">Người Xem (Viewer)</option>
              </select>
            </div>

            {/* Emergency Cutoff Button */}
            {userRole !== 'viewer' && (
              <button
                id="emergency-stop-btn"
                onClick={onEmergencyStop}
                title="Ngắt khẩn cấp toàn bộ máy bơm và van điện từ"
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-sm ${
                  isEmergencyStopped 
                    ? 'bg-rose-600 text-white animate-bounce' 
                    : 'bg-rose-950/60 text-rose-300 border border-rose-800/80 hover:bg-rose-900/80'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isEmergencyStopped ? 'ĐÃ NGẮT KHẨN CẤP' : 'E-STOP'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="border-t border-slate-800/80 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 flex overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setCurrentTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-3.5 border-b-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors relative ${
                  isActive
                    ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge && tab.badge > 0 ? (
                  <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-white bg-rose-500 rounded-full">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Emergency stopped alert banner */}
      {isEmergencyStopped && (
        <div className="bg-rose-900 text-white px-4 py-2 text-xs flex items-center justify-between font-medium">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
            <span>HỆ THỐNG ĐANG TRONG TRẠNG THÁI NGẮT KHẨN CẤP (EMERGENCY STOP). MỌI BƠM VÀ VAN ĐANG BỊ KHÓA CỨNG.</span>
          </div>
          <button 
            onClick={onEmergencyStop}
            className="px-2.5 py-1 bg-white text-rose-900 rounded font-bold hover:bg-slate-100 text-xs"
          >
            Khôi Phục Bình Thường
          </button>
        </div>
      )}
    </header>
  );
};
