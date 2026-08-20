import { PlantProfile, Zone, ActuatorDevice, DaySchedule, CustomRule, SensorData, CommandLog, AlertNotification, HistoryDataPoint, SoakComparisonData, SystemLog, SystemAlert } from './types';

export const INITIAL_PLANT_PROFILES: PlantProfile[] = [
  {
    id: 'plant-tomato',
    name: 'Cà Chua Cherry (Tomato)',
    scientificName: 'Solanum lycopersicum',
    variety: 'Cherry Ruby F1',
    stage: 'fruiting',
    minSoilMoisture: 45,
    targetSoilMoisture: 65,
    maxSoilMoisture: 80,
    idealTempMin: 20,
    idealTempMax: 30,
    idealHumidityMin: 55,
    idealHumidityMax: 75,
    targetVpdMin: 0.8,
    targetVpdMax: 1.2,
    baseWaterMl: 300,
    minRestMinutes: 90,
    recommendedWateringsPerDay: 2,
    idealEc: '2.0 - 2.5 mS/cm',
    idealPh: '5.8 - 6.5',
    cycleDays: 100,
    fertilizerPlan: 'Dung dịch A & B tỉ lệ 1:1, luân phiên NPK 15-5-25 giai đoạn nuôi quả.',
    nationalStandardRef: 'QCVN 01-132:2020/BNNPTNT & TT Khuyến Nông Quốc Gia',
    notes: 'Tránh tưới quá ẩm sau khi đậu quả để không nứt trái. Ưa ánh sáng mạnh.',
    diseaseResistance: ['Bệnh héo xanh vi khuẩn', 'Sương mai']
  },
  {
    id: 'plant-strawberry',
    name: 'Dâu Tây Đà Lạt (Strawberry)',
    scientificName: 'Fragaria × ananassa',
    variety: 'Hana Nhật Bản',
    stage: 'flowering',
    minSoilMoisture: 55,
    targetSoilMoisture: 70,
    maxSoilMoisture: 85,
    idealTempMin: 18,
    idealTempMax: 26,
    idealHumidityMin: 60,
    idealHumidityMax: 80,
    targetVpdMin: 0.7,
    targetVpdMax: 1.1,
    baseWaterMl: 200,
    minRestMinutes: 120,
    recommendedWateringsPerDay: 2,
    idealEc: '1.2 - 1.6 mS/cm',
    idealPh: '5.5 - 6.2',
    cycleDays: 120,
    fertilizerPlan: 'Bổ sung Canxi-Bo chống rụng hoa và Dinh dưỡng A giàu Kali.',
    nationalStandardRef: 'TCVN 10741:2015 & Viện Nghiên Cứu Rau Quả (FAVRI)',
    notes: 'Rễ cạn, nhạy cảm với ngập úng. Cần tưới nhỏ giọt nhiều đợt ngắn.',
    diseaseResistance: ['Bệnh phấn trắng', 'Thán thư đốm mắt cua']
  },
  {
    id: 'plant-lettuce',
    name: 'Rau Xà Lách & Cải Xanh (Greens)',
    scientificName: 'Lactuca sativa',
    variety: 'Xà Lách Mỡ & Cải Ngọt',
    stage: 'vegetative',
    minSoilMoisture: 60,
    targetSoilMoisture: 75,
    maxSoilMoisture: 88,
    idealTempMin: 18,
    idealTempMax: 25,
    idealHumidityMin: 65,
    idealHumidityMax: 85,
    targetVpdMin: 0.6,
    targetVpdMax: 1.0,
    baseWaterMl: 250,
    minRestMinutes: 60,
    recommendedWateringsPerDay: 3,
    idealEc: '1.4 - 1.8 mS/cm',
    idealPh: '6.0 - 6.8',
    cycleDays: 45,
    fertilizerPlan: 'Đạm hữu cơ & vi lượng chelate hòa tan định kỳ 3 ngày/lần.',
    nationalStandardRef: 'TCVN 11892-1:2017 Quy Trình VietGAP & Khuyến Nông Quốc Gia',
    notes: 'Tốc độ thoát hơi nước nhanh, duy trì ẩm độ đất ổn định tránh xót rễ.'
  },
  {
    id: 'plant-melon',
    name: 'Dưa Lưới Hoàng Kim (Melon)',
    scientificName: 'Cucumis melo',
    variety: 'Taki Nhật Bản & Huỳnh Long',
    stage: 'vegetative',
    minSoilMoisture: 50,
    targetSoilMoisture: 68,
    maxSoilMoisture: 82,
    idealTempMin: 24,
    idealTempMax: 34,
    idealHumidityMin: 50,
    idealHumidityMax: 70,
    targetVpdMin: 0.9,
    targetVpdMax: 1.4,
    baseWaterMl: 400,
    minRestMinutes: 150,
    recommendedWateringsPerDay: 2,
    idealEc: '1.8 - 2.4 mS/cm',
    idealPh: '5.8 - 6.5',
    cycleDays: 75,
    fertilizerPlan: 'Phân bón NPK 20-20-20 hòa tan kết hợp Kali Humate.',
    nationalStandardRef: 'QCVN 01-189:2019/BNNPTNT & Viện KHKT Nông Nghiệp Miền Nam',
    notes: 'Nhu cầu nước cao lúc phát triển thân lá, giảm nước 10 ngày trước thu hoạch.'
  },
  {
    id: 'plant-bellpepper',
    name: 'Ớt Chuông Đà Lạt (Bell Pepper)',
    scientificName: 'Capsicum annuum',
    variety: 'Ớt Ngọt Vàng & Đỏ',
    stage: 'flowering',
    minSoilMoisture: 50,
    targetSoilMoisture: 65,
    maxSoilMoisture: 78,
    idealTempMin: 20,
    idealTempMax: 29,
    idealHumidityMin: 60,
    idealHumidityMax: 75,
    targetVpdMin: 0.8,
    targetVpdMax: 1.2,
    baseWaterMl: 300,
    minRestMinutes: 120,
    recommendedWateringsPerDay: 2,
    idealEc: '2.0 - 2.6 mS/cm',
    idealPh: '5.8 - 6.5',
    cycleDays: 110,
    fertilizerPlan: 'Bổ sung Magie và Kẽm định kỳ hàng tuần.',
    nationalStandardRef: 'TCVN Rau Quả Nhà Kính & Trung Tâm KN Khuyến Nông Lâm Đồng',
    notes: 'Cần đất tơi xốp, chống úng rễ triệt để.'
  }
];

export const INITIAL_ZONES: Zone[] = [
  {
    id: 'zone-a',
    name: 'Khu A - Cà Chua Cherry',
    description: 'Giàn leo 40 gốc cà chua cherry đỏ Ruby, hệ thống nhỏ giọt bù áp.',
    plantProfileId: 'plant-tomato',
    potCount: 40,
    valvePin: 23,
    soilMoisture: 58,
    soilTemp: 24.5,
    lastWateredTime: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    isWatering: false,
    status: 'optimal'
  },
  {
    id: 'zone-b',
    name: 'Khu B - Rau Cải & Xà Lách',
    description: '3 luống rau ăn lá cải ngọt & xà lách mỡ, béc tưới phun mịn chống dập lá.',
    plantProfileId: 'plant-lettuce',
    potCount: 80,
    valvePin: 22,
    soilMoisture: 62,
    soilTemp: 23.8,
    lastWateredTime: new Date(Date.now() - 1.5 * 3600 * 1000).toISOString(),
    isWatering: false,
    status: 'optimal'
  },
  {
    id: 'zone-c',
    name: 'Khu C - Dâu Tây Hana',
    description: 'Kệ treo 60 chậu dâu tây Hana, tưới que cắm vào gốc.',
    plantProfileId: 'plant-strawberry',
    potCount: 60,
    valvePin: 21,
    soilMoisture: 42, // low moisture to trigger smart demo
    soilTemp: 22.1,
    lastWateredTime: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    isWatering: false,
    status: 'dry'
  }
];

export const INITIAL_DEVICES: ActuatorDevice[] = [
  {
    id: 'dev-pump-main',
    name: 'Máy Bơm Nước Chính (Main Pump 24V)',
    type: 'PUMP',
    mode: 'AUTO',
    state: false,
    maxRuntimeSeconds: 120,
    currentRuntimeSeconds: 0,
    autoRevertToAutoMinutes: 30
  },
  {
    id: 'dev-valve-a',
    name: 'Van Điện Từ Khu A (Cà chua)',
    type: 'VALVE',
    mode: 'AUTO',
    state: false,
    maxRuntimeSeconds: 180,
    currentRuntimeSeconds: 0,
    zoneId: 'zone-a'
  },
  {
    id: 'dev-valve-b',
    name: 'Van Điện Từ Khu B (Rau cải)',
    type: 'VALVE',
    mode: 'AUTO',
    state: false,
    maxRuntimeSeconds: 180,
    currentRuntimeSeconds: 0,
    zoneId: 'zone-b'
  },
  {
    id: 'dev-valve-c',
    name: 'Van Điện Từ Khu C (Dâu tây)',
    type: 'VALVE',
    mode: 'AUTO',
    state: false,
    maxRuntimeSeconds: 180,
    currentRuntimeSeconds: 0,
    zoneId: 'zone-c'
  },
  {
    id: 'dev-fan',
    name: 'Quạt Thông Gió & Đối Lưu (Fan 220V)',
    type: 'FAN',
    mode: 'AUTO',
    state: false,
    maxRuntimeSeconds: 7200,
    currentRuntimeSeconds: 0
  },
  {
    id: 'dev-mist',
    name: 'Hệ Thống Phun Sương Giảm Nhiệt (Mist)',
    type: 'MIST',
    mode: 'AUTO',
    state: false,
    maxRuntimeSeconds: 300,
    currentRuntimeSeconds: 0
  },
  {
    id: 'dev-light',
    name: 'Đèn LED Quang Hợp Phổ Rộng (Grow Light)',
    type: 'LIGHT',
    mode: 'AUTO',
    state: false,
    maxRuntimeSeconds: 28800,
    currentRuntimeSeconds: 0
  },
  {
    id: 'dev-nutrient-a',
    name: 'Bơm Định Lượng Dinh Dưỡng A (Macro)',
    type: 'NUTRIENT',
    mode: 'AUTO',
    state: false,
    maxRuntimeSeconds: 60,
    currentRuntimeSeconds: 0
  },
  {
    id: 'dev-nutrient-b',
    name: 'Bơm Định Lượng Dinh Dưỡng B (Micro)',
    type: 'NUTRIENT',
    mode: 'AUTO',
    state: false,
    maxRuntimeSeconds: 60,
    currentRuntimeSeconds: 0
  }
];

export const INITIAL_SYSTEM_LOGS: SystemLog[] = [
  {
    id: 'log-01',
    timestamp: '06:15:20',
    type: 'IRRIGATION',
    severity: 'INFO',
    message: 'Tưới nước tự động 300ml cho Khu A (Cà chua Cherry). Độ ẩm sau tưới đạt 64%.',
    waterAmountMl: 300
  },
  {
    id: 'log-02',
    timestamp: '08:30:10',
    type: 'ACTUATOR',
    severity: 'INFO',
    message: 'Bật quạt thông gió cưỡng bức để giảm nhiệt độ phòng xuống dưới 30°C.'
  },
  {
    id: 'log-03',
    timestamp: '11:45:00',
    type: 'FAILSAFE',
    severity: 'WARNING',
    message: 'Hủy tưới theo lịch lúc 11:45 cho Khu B vì đất đã đạt 78% ẩm (tránh ngập úng).'
  },
  {
    id: 'log-04',
    timestamp: '14:20:00',
    type: 'ACTUATOR',
    severity: 'INFO',
    message: 'Bộ luật tự động kích hoạt quạt thông gió khi nhiệt độ đạt 32.5°C.'
  }
];

export const INITIAL_SYSTEM_ALERTS: SystemAlert[] = [
  {
    id: 'alert-1',
    timestamp: '10 phút trước',
    severity: 'WARNING',
    title: 'Độ ẩm đất Khu C (Dâu tây) đang thấp',
    message: 'Độ ẩm đất hiện tại là 42% (ngưỡng tối thiểu 55%). Hệ thống đề xuất tưới 200ml.',
    resolved: false
  },
  {
    id: 'alert-2',
    timestamp: '1 giờ trước',
    severity: 'INFO',
    title: 'Bảo vệ chống úng kích hoạt',
    message: 'Lịch tưới lúc 11:45 Khu B đã được hủy an toàn vì đất vẫn ẩm 78%.',
    resolved: true
  }
];

export const INITIAL_7DAY_SCHEDULE: DaySchedule[] = [
  {
    dayIndex: 0,
    dayLabel: 'Ngày 1 (Thứ Hai)',
    actions: [
      {
        id: 'sch-0-1',
        dayIndex: 0,
        time: '06:00',
        type: 'WATER',
        zoneId: 'zone-a',
        targetVolumeMl: 300,
        durationSeconds: 15,
        onlyIfSoilMoistureBelow: 60,
        stopWhenSoilMoistureAbove: 68,
        maxRuntimeSeconds: 45,
        enabled: true,
        description: 'Tưới sáng tiêu chuẩn cho Cà chua khi đất dưới 60%'
      },
      {
        id: 'sch-0-2',
        dayIndex: 0,
        time: '06:30',
        type: 'WATER',
        zoneId: 'zone-b',
        targetVolumeMl: 250,
        durationSeconds: 12,
        onlyIfSoilMoistureBelow: 70,
        stopWhenSoilMoistureAbove: 78,
        maxRuntimeSeconds: 40,
        enabled: true,
        description: 'Tưới rau cải buổi sớm'
      },
      {
        id: 'sch-0-3',
        dayIndex: 0,
        time: '17:00',
        type: 'CHECK_ONLY',
        zoneId: 'zone-a',
        onlyIfSoilMoistureBelow: 45,
        stopWhenSoilMoistureAbove: 60,
        maxRuntimeSeconds: 30,
        enabled: true,
        description: 'Kiểm tra độ ẩm chiều mát, chỉ tưới nếu đất quá khô'
      }
    ]
  },
  {
    dayIndex: 1,
    dayLabel: 'Ngày 2 (Thứ Ba)',
    actions: [
      {
        id: 'sch-1-1',
        dayIndex: 1,
        time: '06:00',
        type: 'WATER',
        zoneId: 'zone-c',
        targetVolumeMl: 200,
        durationSeconds: 10,
        onlyIfSoilMoistureBelow: 55,
        stopWhenSoilMoistureAbove: 68,
        maxRuntimeSeconds: 30,
        enabled: true,
        description: 'Tưới nước gốc cho dâu tây'
      },
      {
        id: 'sch-1-2',
        dayIndex: 1,
        time: '18:00',
        type: 'NUTRIENT_A',
        zoneId: 'zone-a',
        targetVolumeMl: 150,
        durationSeconds: 15,
        onlyIfSoilMoistureBelow: 65,
        stopWhenSoilMoistureAbove: 72,
        maxRuntimeSeconds: 35,
        enabled: true,
        description: 'Bón dung dịch dinh dưỡng A (Canxi/Kali) cho cà chua'
      }
    ]
  },
  {
    dayIndex: 2,
    dayLabel: 'Ngày 3 (Thứ Tư)',
    actions: [
      {
        id: 'sch-2-1',
        dayIndex: 2,
        time: '07:00',
        type: 'CHECK_ONLY',
        zoneId: 'zone-a',
        onlyIfSoilMoistureBelow: 45,
        stopWhenSoilMoistureAbove: 60,
        maxRuntimeSeconds: 30,
        enabled: true,
        description: 'Ngày nghỉ tưới lịch - Chỉ tưới tự động nếu đất quá khô dưới 45%'
      },
      {
        id: 'sch-2-2',
        dayIndex: 2,
        time: '12:30',
        type: 'MIST',
        zoneId: 'zone-b',
        durationSeconds: 20,
        maxRuntimeSeconds: 30,
        enabled: true,
        description: 'Phun sương hạ nhiệt trưa hè cho rau cải'
      }
    ]
  },
  {
    dayIndex: 3,
    dayLabel: 'Ngày 4 (Thứ Năm)',
    actions: [
      {
        id: 'sch-3-1',
        dayIndex: 3,
        time: '06:30',
        type: 'WATER',
        zoneId: 'zone-a',
        targetVolumeMl: 300,
        durationSeconds: 15,
        onlyIfSoilMoistureBelow: 60,
        stopWhenSoilMoistureAbove: 68,
        maxRuntimeSeconds: 45,
        enabled: true,
        description: 'Tưới nước định kỳ cho khu Cà chua'
      },
      {
        id: 'sch-3-2',
        dayIndex: 3,
        time: '06:45',
        type: 'WATER',
        zoneId: 'zone-c',
        targetVolumeMl: 200,
        durationSeconds: 10,
        onlyIfSoilMoistureBelow: 55,
        stopWhenSoilMoistureAbove: 68,
        maxRuntimeSeconds: 30,
        enabled: true,
        description: 'Tưới nước cho Dâu tây'
      }
    ]
  },
  {
    dayIndex: 4,
    dayLabel: 'Ngày 5 (Thứ Sáu)',
    actions: [
      {
        id: 'sch-4-1',
        dayIndex: 4,
        time: '06:00',
        type: 'WATER',
        zoneId: 'zone-b',
        targetVolumeMl: 250,
        durationSeconds: 12,
        onlyIfSoilMoistureBelow: 70,
        stopWhenSoilMoistureAbove: 78,
        maxRuntimeSeconds: 40,
        enabled: true,
        description: 'Tưới nước rau cải'
      },
      {
        id: 'sch-4-2',
        dayIndex: 4,
        time: '17:00',
        type: 'NUTRIENT_B',
        zoneId: 'zone-c',
        targetVolumeMl: 120,
        durationSeconds: 12,
        onlyIfSoilMoistureBelow: 60,
        stopWhenSoilMoistureAbove: 70,
        maxRuntimeSeconds: 30,
        enabled: true,
        description: 'Châm dinh dưỡng vi lượng B cho Dâu tây'
      }
    ]
  },
  {
    dayIndex: 5,
    dayLabel: 'Ngày 6 (Thứ Bảy)',
    actions: [
      {
        id: 'sch-5-1',
        dayIndex: 5,
        time: '06:00',
        type: 'WATER',
        zoneId: 'zone-a',
        targetVolumeMl: 300,
        durationSeconds: 15,
        onlyIfSoilMoistureBelow: 60,
        stopWhenSoilMoistureAbove: 68,
        maxRuntimeSeconds: 45,
        enabled: true,
        description: 'Tưới nước bình thường toàn vườn'
      },
      {
        id: 'sch-5-2',
        dayIndex: 5,
        time: '06:20',
        type: 'WATER',
        zoneId: 'zone-b',
        targetVolumeMl: 250,
        durationSeconds: 12,
        onlyIfSoilMoistureBelow: 70,
        stopWhenSoilMoistureAbove: 78,
        maxRuntimeSeconds: 40,
        enabled: true,
        description: 'Tưới nước rau xà lách'
      }
    ]
  },
  {
    dayIndex: 6,
    dayLabel: 'Ngày 7 (Chủ Nhật)',
    actions: [
      {
        id: 'sch-6-1',
        dayIndex: 6,
        time: '08:00',
        type: 'CHECK_ONLY',
        zoneId: 'zone-a',
        onlyIfSoilMoistureBelow: 45,
        stopWhenSoilMoistureAbove: 60,
        maxRuntimeSeconds: 30,
        enabled: true,
        description: 'Ngày nghỉ - Chỉ kiểm tra cảm biến và giữ rễ thoáng khí'
      }
    ]
  }
];

export const INITIAL_RULES: CustomRule[] = [
  {
    id: 'rule-dry-soil-heat',
    name: 'Tưới Bù Cấp Tốc Khi Đất Khô & Nắng Nóng',
    zoneId: 'zone-a',
    conditions: [
      { sensor: 'soilMoisture', operator: '<', value: 40 },
      { sensor: 'airTemp', operator: '>', value: 30 }
    ],
    logic: 'AND',
    actionType: 'WATER',
    actionParam: 300,
    enabled: true,
    priority: 1
  },
  {
    id: 'rule-high-humidity-mod',
    name: 'Giảm Lượng Tưới Khi Không Khí Quá Ẩm',
    zoneId: 'zone-b',
    conditions: [
      { sensor: 'soilMoisture', operator: '<', value: 55 },
      { sensor: 'airHumidity', operator: '>', value: 80 }
    ],
    logic: 'AND',
    actionType: 'WATER',
    actionParam: 120,
    enabled: true,
    priority: 2
  },
  {
    id: 'rule-fan-cooling',
    name: 'Tự Bật Quạt Thông Gió Khi Nhà Kính Nóng Trên 32°C',
    zoneId: 'zone-a',
    conditions: [
      { sensor: 'airTemp', operator: '>', value: 32 }
    ],
    logic: 'OR',
    actionType: 'FAN',
    actionParam: 900, // 15 mins
    enabled: true,
    priority: 3
  },
  {
    id: 'rule-mist-humidify',
    name: 'Phun Sương Bù Ẩm Khi Không Khí Khô Dưới 45%',
    zoneId: 'zone-b',
    conditions: [
      { sensor: 'airHumidity', operator: '<', value: 45 },
      { sensor: 'airTemp', operator: '>', value: 28 }
    ],
    logic: 'AND',
    actionType: 'MIST',
    actionParam: 30, // 30s
    enabled: true,
    priority: 4
  }
];

export const INITIAL_SENSOR_DATA: SensorData = {
  airTemp: 28.4,
  airHumidity: 71,
  soilMoisture: 58, // average across zones
  soilTemp: 24.2,
  waterTankLevel: 82, // 82%
  lightLux: 45200,
  co2Ppm: 680,
  waterFlowRate: 0,
  flowVolumeToday: 4850, // ml
  sensorFault: false,
  lastHeartbeat: new Date().toISOString()
};

export const INITIAL_COMMAND_LOGS: CommandLog[] = [
  {
    id: 'log-01',
    timestamp: '06:15:20',
    issuer: 'Schedule Engine (Day 3)',
    device: 'Máy Bơm Nước + Van Khu A',
    command: 'WATER 300ml',
    mode: 'AUTO',
    result: 'SUCCESS',
    details: 'Độ ẩm trước tưới 48%, tưới ngắt quãng 2 chu kỳ (10s + 5s). Độ ẩm sau tưới đạt 64%.'
  },
  {
    id: 'log-02',
    timestamp: '08:30:10',
    issuer: 'User (Owner)',
    device: 'Quạt Thông Gió',
    command: 'FAN ON (15 phút)',
    mode: 'MANUAL',
    result: 'SUCCESS',
    details: 'Bật quạt cưỡng bức thông thoáng nhà kính khi nhiệt độ tăng.'
  },
  {
    id: 'log-03',
    timestamp: '11:45:00',
    issuer: 'Safety Failsafe Logic',
    device: 'Van Điện Từ Khu B',
    command: 'CHECK SOIL & WATER',
    mode: 'AUTO',
    result: 'SKIPPED',
    details: 'Lịch 11:45 bị bỏ qua vì độ ẩm đất Khu B là 78% (đã vượt ngưỡng tối ưu 75%). Tránh gây úng rễ.'
  },
  {
    id: 'log-04',
    timestamp: '14:20:00',
    issuer: 'Rule Engine #rule-fan-cooling',
    device: 'Quạt Thông Gió',
    command: 'FAN ON',
    mode: 'AUTO',
    result: 'SUCCESS',
    details: 'Nhiệt độ phòng đạt 32.5°C > 32°C. Quạt tự động bật trong 15 phút.'
  }
];

export const INITIAL_ALERTS: AlertNotification[] = [
  {
    id: 'alert-1',
    timestamp: '10 phút trước',
    level: 'warning',
    title: 'Độ ẩm đất Khu C (Dâu tây) đang thấp',
    message: 'Độ ẩm đất hiện tại là 42% (ngưỡng tối thiểu 55%). Hệ thống đề xuất tưới 200ml.',
    read: false,
    zoneId: 'zone-c'
  },
  {
    id: 'alert-2',
    timestamp: '1 giờ trước',
    level: 'info',
    title: 'Bỏ qua tưới theo lịch an toàn',
    message: 'Lịch tưới lúc 11:45 Khu B đã được hủy an toàn vì đất vẫn ẩm 78%.',
    read: true,
    zoneId: 'zone-b'
  },
  {
    id: 'alert-3',
    timestamp: 'Hôm qua',
    level: 'info',
    title: 'Chu kỳ châm dinh dưỡng A hoàn tất',
    message: 'Đã hòa 150ml dung dịch A cho Khu A đúng theo công thức hồ sơ cây trồng.',
    read: true,
    zoneId: 'zone-a'
  }
];

export const MOCK_HISTORY_24H: HistoryDataPoint[] = [
  { time: '00:00', airTemp: 22.1, airHumidity: 88, soilMoistureZoneA: 64, soilMoistureZoneB: 72, soilMoistureZoneC: 56, waterUsedMl: 0, pumpActive: false },
  { time: '03:00', airTemp: 20.8, airHumidity: 92, soilMoistureZoneA: 62, soilMoistureZoneB: 70, soilMoistureZoneC: 54, waterUsedMl: 0, pumpActive: false },
  { time: '06:00', airTemp: 21.5, airHumidity: 85, soilMoistureZoneA: 60, soilMoistureZoneB: 68, soilMoistureZoneC: 52, waterUsedMl: 650, pumpActive: true },
  { time: '08:00', airTemp: 25.4, airHumidity: 76, soilMoistureZoneA: 68, soilMoistureZoneB: 75, soilMoistureZoneC: 62, waterUsedMl: 0, pumpActive: false },
  { time: '10:00', airTemp: 29.2, airHumidity: 65, soilMoistureZoneA: 65, soilMoistureZoneB: 71, soilMoistureZoneC: 58, waterUsedMl: 200, pumpActive: false },
  { time: '12:00', airTemp: 32.6, airHumidity: 54, soilMoistureZoneA: 61, soilMoistureZoneB: 67, soilMoistureZoneC: 50, waterUsedMl: 300, pumpActive: true },
  { time: '14:00', airTemp: 31.8, airHumidity: 58, soilMoistureZoneA: 59, soilMoistureZoneB: 65, soilMoistureZoneC: 45, waterUsedMl: 0, pumpActive: false },
  { time: '16:00', airTemp: 29.5, airHumidity: 68, soilMoistureZoneA: 58, soilMoistureZoneB: 64, soilMoistureZoneC: 43, waterUsedMl: 250, pumpActive: false },
  { time: '18:00', airTemp: 26.8, airHumidity: 75, soilMoistureZoneA: 63, soilMoistureZoneB: 68, soilMoistureZoneC: 58, waterUsedMl: 400, pumpActive: true },
  { time: '21:00', airTemp: 24.2, airHumidity: 82, soilMoistureZoneA: 61, soilMoistureZoneB: 66, soilMoistureZoneC: 55, waterUsedMl: 0, pumpActive: false },
  { time: '23:00', airTemp: 23.0, airHumidity: 85, soilMoistureZoneA: 59, soilMoistureZoneB: 64, soilMoistureZoneC: 53, waterUsedMl: 0, pumpActive: false },
];

export const MOCK_SOAK_COMPARISON: SoakComparisonData[] = [
  { timeOffsetMin: -15, soilMoisture: 44, eventDescription: 'Trước khi tưới (Đất khô cằn)' },
  { timeOffsetMin: -5, soilMoisture: 44, eventDescription: 'Hệ thống kích hoạt xung tưới đợt 1 (10s)' },
  { timeOffsetMin: 0, soilMoisture: 52, eventDescription: 'Bơm tạm ngắt - Giai đoạn nước ngấm (Soak 90s)' },
  { timeOffsetMin: 3, soilMoisture: 58, eventDescription: 'Cảm biến đo lại -> Tiếp tục xung đợt 2 (6s)' },
  { timeOffsetMin: 8, soilMoisture: 65, eventDescription: 'Nước thấm đều lớp rễ' },
  { timeOffsetMin: 15, soilMoisture: 66, eventDescription: 'Ổn định vùng tối ưu (Target: 65%)' },
  { timeOffsetMin: 30, soilMoisture: 65, eventDescription: 'Duy trì ẩm độ lý tưởng, không đọng nước bề mặt' }
];

// Compatibility aliases
export const initialSensorData = INITIAL_SENSOR_DATA;
export const initialZones = INITIAL_ZONES;
export const initialActuators = INITIAL_DEVICES;
export const initialPlantProfiles = INITIAL_PLANT_PROFILES;
export const initial7DaySchedule = INITIAL_7DAY_SCHEDULE;
export const initialCustomRules = INITIAL_RULES;
export const initialLogs = INITIAL_SYSTEM_LOGS;
export const initialAlerts = INITIAL_SYSTEM_ALERTS;
export const mockHistoryData = MOCK_HISTORY_24H;
export const mockSoakComparison = MOCK_SOAK_COMPARISON;

