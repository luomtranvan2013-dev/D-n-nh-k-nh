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

// ----------------------------------------------------
// 1. INITIAL CROP BATCHES (Nhật ký cây trồng / mùa vụ)
// ----------------------------------------------------
export const INITIAL_CROP_BATCHES: import('./types').CropBatch[] = [
  {
    id: 'batch-tm-01',
    batchCode: 'LOT-2026-TM01',
    zoneId: 'zone-a',
    plantProfileId: 'plant-tomato',
    name: 'Cà Chua Cherry Đỏ Ruby - Vụ Xuân Hè',
    variety: 'Ruby F1 Kháng Virus',
    plantCount: 40,
    sowingDate: '2026-06-10',
    transplantDate: '2026-07-01',
    currentAgeDays: 71,
    currentStage: 'fruiting',
    expectedHarvestDate: '2026-09-15',
    targetYieldKg: 120,
    actualHarvestKg: 35,
    status: 'ACTIVE',
    nutrientFormula: 'Dung dịch A+B (EC 2.2 mS/cm, pH 6.0) + Tăng cường Kali',
    careLogs: [
      {
        id: 'log-01',
        timestamp: '2026-06-10 08:30',
        type: 'STAGE_CHANGE',
        title: 'Gieo hạt khay ươm 84 lỗ',
        description: 'Giá thể xơ dừa đã xử lý EC < 0.3, ủ ẩm trong phòng tối 48h.',
        performer: 'Kỹ sư Lâm Văn Hậu'
      },
      {
        id: 'log-02',
        timestamp: '2026-07-01 07:00',
        type: 'STAGE_CHANGE',
        title: 'Cấy cây con vào bầu giá thể Khu A',
        description: 'Cây con 21 ngày tuổi, 4 lá thật, rễ trắng khỏe. Bắt đầu tưới định mức 150ml/cây.',
        performer: 'Tổ trưởng Nguyễn Văn Bình'
      },
      {
        id: 'log-03',
        timestamp: '2026-08-05 06:15',
        type: 'PRUNE',
        title: 'Tỉa nhánh nách và quấn dây giàn',
        description: 'Tỉa chồi nách dưới chùm hoa đầu tiên, quấn dây định hướng thân chính.',
        performer: 'Công nhân Trần Thị Mai'
      },
      {
        id: 'log-04',
        timestamp: '2026-08-18 09:00',
        type: 'HARVEST',
        title: 'Thu hoạch bói đợt 1',
        description: 'Thu hái 35kg cà chua đỏ đều, độ ngọt Brix đạt 8.8. Trái căng mọng không bị nứt.',
        performer: 'Tổ thu hoạch'
      }
    ]
  },
  {
    id: 'batch-sb-02',
    batchCode: 'LOT-2026-SB02',
    zoneId: 'zone-b',
    plantProfileId: 'plant-strawberry',
    name: 'Dâu Tây Hana Mộc Châu - Lô Thể Nghiệm',
    variety: 'Hana Nhật Bản Cấy Mô',
    plantCount: 60,
    sowingDate: '2026-07-15',
    transplantDate: '2026-08-01',
    currentAgeDays: 36,
    currentStage: 'flowering',
    expectedHarvestDate: '2026-10-20',
    targetYieldKg: 45,
    status: 'ACTIVE',
    nutrientFormula: 'Dinh Dưỡng Dâu Chuyên Dụng (EC 1.4 mS/cm, Canxi-Bo)',
    careLogs: [
      {
        id: 'log-sb-01',
        timestamp: '2026-08-01 08:00',
        type: 'STAGE_CHANGE',
        title: 'Trồng cây mô vào giàn chữ A',
        description: 'Cây giống nhập từ vườn ươm Mộc Châu, rễ bén nhanh sau 3 ngày.',
        performer: 'Kỹ sư Lâm Văn Hậu'
      },
      {
        id: 'log-sb-02',
        timestamp: '2026-08-14 16:30',
        type: 'PEST_TREATMENT',
        title: 'Phun phòng trừ phấn trắng bằng nấm Trichoderma',
        description: 'Phun chế phẩm sinh học định kỳ, kiểm tra lá gốc không có đốm nấm.',
        performer: 'Tổ kỹ thuật bảo vệ thực vật'
      }
    ]
  },
  {
    id: 'batch-ml-03',
    batchCode: 'LOT-2026-ML03',
    zoneId: 'zone-c',
    plantProfileId: 'plant-melon',
    name: 'Dưa Lưới Huỳnh Long - Lô Vụ Hè',
    variety: 'Huỳnh Long F1',
    plantCount: 30,
    sowingDate: '2026-07-28',
    transplantDate: '2026-08-08',
    currentAgeDays: 23,
    currentStage: 'vegetative',
    expectedHarvestDate: '2026-10-15',
    targetYieldKg: 60,
    status: 'ACTIVE',
    nutrientFormula: 'NPK 20-20-20 + MgSO4 (EC 1.8 mS/cm)',
    careLogs: [
      {
        id: 'log-ml-01',
        timestamp: '2026-08-08 07:30',
        type: 'STAGE_CHANGE',
        title: 'Chuyển bầu dưa lưới vào Khu C',
        description: 'Cây phát triển ngọn khỏe, lá xanh bóng.',
        performer: 'Kỹ sư Nông học'
      }
    ]
  }
];

// ----------------------------------------------------
// 2. FERTIGATION RECIPES (Công thức dinh dưỡng A/B/Flush)
// ----------------------------------------------------
export const INITIAL_FERTIGATION_RECIPES: import('./types').FertigationRecipe[] = [
  {
    id: 'recipe-balanced',
    name: 'Dinh Dưỡng A+B Tiêu Chuẩn (1:1)',
    targetEc: 2.2,
    targetPh: 6.0,
    ratioA: 50,
    ratioB: 50,
    flushDurationSec: 30,
    description: 'Công thức cân bằng NPK, Canxi Nitrat và Vi lượng Chelate cho giai đoạn nuôi trái.'
  },
  {
    id: 'recipe-growth',
    name: 'Dinh Dưỡng A (Giàu Đạm & Canxi)',
    targetEc: 1.6,
    targetPh: 6.2,
    ratioA: 80,
    ratioB: 20,
    flushDurationSec: 25,
    description: 'Thúc đẩy vươn ngọn, tạo tán và phát triển bộ lá xanh dày.'
  },
  {
    id: 'recipe-flower',
    name: 'Dinh Dưỡng B (Giàu Lân, Kali & Vi Lượng)',
    targetEc: 2.4,
    targetPh: 5.8,
    ratioA: 20,
    ratioB: 80,
    flushDurationSec: 30,
    description: 'Kích thích phân hóa mầm hoa, đậu trái và tăng độ ngọt quả.'
  },
  {
    id: 'recipe-flush',
    name: 'Xả Sạch Đường Ống (Nước Sạch 100%)',
    targetEc: 0.2,
    targetPh: 6.5,
    ratioA: 0,
    ratioB: 0,
    flushDurationSec: 60,
    description: 'Xả sạch cặn muối khoáng trong vòi tưới nhỏ giọt sau mỗi chu kỳ châm phân.'
  }
];

// ----------------------------------------------------
// 3. HARDWARE HEALTH STATUS (ESP32, Sensor, Bơm, Lọc)
// ----------------------------------------------------
export const INITIAL_HARDWARE_HEALTH: import('./types').HardwareComponentHealth[] = [
  {
    id: 'hw-esp32-main',
    name: 'ESP32 Node 01 (Bộ Điều Khiển Trung Tâm)',
    category: 'MCU',
    status: 'HEALTHY',
    lastPing: '3 giây trước',
    rssi: -58,
    uptimeHours: 342,
    operatingHoursTotal: 1850,
    maintenanceDue: false,
    details: 'Firmware v2.5.0-PRO. Kết nối Wi-Fi 5GHz ổn định, MQTT Broker độ trễ 18ms.'
  },
  {
    id: 'hw-flow-sensor',
    name: 'Cảm Biến Lưu Lượng Nước (Flow Hall Meter YF-S201)',
    category: 'SENSOR',
    status: 'HEALTHY',
    lastPing: '5 giây trước',
    operatingHoursTotal: 620,
    maintenanceDue: false,
    details: 'Độ chính xác ±3%. Đo lưu lượng thực tế 2.8 - 4.5 Lít/phút. Tích hợp ngắt van tự động.'
  },
  {
    id: 'hw-pump-main',
    name: 'Máy Bơm Áp Lực Trục Ngang (Main Booster Pump 24V)',
    category: 'PUMP',
    status: 'HEALTHY',
    lastPing: '2 giây trước',
    operatingHoursTotal: 128,
    maintenanceCycleHours: 500,
    maintenanceDue: false,
    details: 'Áp lực 3.5 bar, trang bị cảm biến rơ-le nhiệt tự ngắt khi kẹt cánh quạt.'
  },
  {
    id: 'hw-dosing-pumps',
    name: 'Bơm Định Lượng Phân Dinh Dưỡng A & B (Peristaltic Dosing)',
    category: 'DOSING',
    status: 'HEALTHY',
    lastPing: '8 giây trước',
    operatingHoursTotal: 45,
    maintenanceCycleHours: 200,
    maintenanceDue: false,
    details: 'Định lượng siêu chính xác 0.5 - 20 ml/phút, dẫn dung dịch qua ống silicon chịu hóa chất.'
  },
  {
    id: 'hw-valves-bank',
    name: 'Cụm 4 Van Điện Từ Phân Khu A/B/C/D (Solenoid 12V)',
    category: 'VALVE',
    status: 'HEALTHY',
    lastPing: '1 giây trước',
    operatingHoursTotal: 310,
    maintenanceDue: false,
    details: 'Van thường đóng (NC). Đã thực hiện 1,420 chu kỳ đóng/mở không phát hiện rò rỉ.'
  },
  {
    id: 'hw-filter-disc',
    name: 'Bộ Lọc Đĩa Chống Tắc Vòi Nhỏ Giọt (120 Mesh Disc Filter)',
    category: 'FILTER',
    status: 'DEGRADED',
    lastPing: 'Hôm nay',
    operatingHoursTotal: 480,
    maintenanceCycleHours: 500,
    maintenanceDue: true,
    details: 'Chênh lệch áp suất vào/ra tăng nhẹ 0.4 bar do tích cặn. Khuyến nghị vệ sinh lõi lọc trong 48h.'
  }
];

// ----------------------------------------------------
// 4. ZONE CAMERA ANOMALIES & AI VISION
// ----------------------------------------------------
export const INITIAL_CAMERA_ANOMALIES: import('./types').CameraAnomalyDetection[] = [
  {
    id: 'cam-det-01',
    zoneId: 'zone-a',
    zoneName: 'Khu A (Cà Chua Cherry)',
    timestamp: 'Hôm nay 08:15',
    imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
    issueTitle: 'Phát hiện vàng lá rải rác ở tầng lá già phía dưới',
    issueCategory: 'YELLOWING',
    confidencePercent: 91,
    aiAnalysis: 'Ảnh trích xuất từ Camera 01 cho thấy 3 lá tầng gốc có biểu hiện thiếu Nitơ nhẹ hoặc do cây tập trung dinh dưỡng nuôi chùm quả trên cao.',
    suggestedAction: 'Tỉa bỏ 3 lá vàng ở gốc để thông thoáng giàn; không cần phun thuốc hóa học.',
    userConfirmation: 'PENDING'
  },
  {
    id: 'cam-det-02',
    zoneId: 'zone-b',
    zoneName: 'Khu B (Dâu Tây)',
    timestamp: 'Hôm qua 15:40',
    imageUrl: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&q=80',
    issueTitle: 'Tán lá dâu phát triển bình thường, rễ bén tốt',
    issueCategory: 'HEALTHY',
    confidencePercent: 96,
    aiAnalysis: 'Màu lá xanh thẫm, gân lá đều đặn, không có đốm nấm thán thư hay bọ trĩ phá hoại.',
    suggestedAction: 'Tiếp tục duy trì chế độ tưới nhỏ giọt 2 đợt/ngày.',
    userConfirmation: 'CONFIRMED_ACTION',
    confirmedAt: 'Hôm qua 16:00',
    confirmedBy: 'Kỹ sư Lâm Văn Hậu'
  }
];

// ----------------------------------------------------
// 5. FARM ECONOMICS & EFFICIENCY
// ----------------------------------------------------
export const INITIAL_FARM_EFFICIENCY: import('./types').FarmEfficiencyAnalytics = {
  dailyWaterUsedLiters: 48.5,
  waterPerPlantMlDaily: 373,
  waterPerKgYieldEstimated: 18.5, // 18.5 Lít nước / 1 kg quả (tiết kiệm 65% so với tưới tràn)
  electricityConsumptionKwh: 1.85,
  estimatedElectricityCostVnd: 5550, // 3,000đ/kWh
  nutrientAConsumedMl: 140,
  nutrientBConsumedMl: 140,
  nutrientCostVnd: 16800,
  totalOperatingCostTodayVnd: 22350,
  microclimateComplianceRate: 94.2, // 94.2% thời gian đạt chuẩn vi khí hậu
  pumpTotalRuntimeMinutes: 38,
  yieldForecastKg: 225
};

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
export const initialCropBatches = INITIAL_CROP_BATCHES;
export const initialFertigationRecipes = INITIAL_FERTIGATION_RECIPES;
export const initialHardwareHealth = INITIAL_HARDWARE_HEALTH;
export const initialCameraAnomalies = INITIAL_CAMERA_ANOMALIES;
export const initialFarmEfficiency = INITIAL_FARM_EFFICIENCY;


