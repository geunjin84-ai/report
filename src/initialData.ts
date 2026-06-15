import { VehicleMaster } from './types';

export const INITIAL_VEHICLES: VehicleMaster[] = [
  {
    id: 'SM5.1',
    name: 'SM5.1',
    description: 'SM5.1 RETRACTOR Motorized assy 검증용 차종 사양',
    specs: {
      'Belt parking 소음측정': { min: 0, max: 58, unit: 'dBA' },
      '인장강도 시험': { min: 450, max: 600, unit: 'N' },
      '내구굴곡 시험': { min: 10000, max: 999999, unit: '회' },
      '충격 흡수': { min: 15, max: 25, unit: 'G' }
    }
  },
  {
    id: 'Model_S',
    name: 'Model S (세단)',
    description: '고급 프리미엄 세단형 친환경 전기자동차',
    specs: {
      '인장강도 시험': { min: 450, max: 600, unit: 'N' },
      '내구굴곡 시험': { min: 10000, max: 999999, unit: '회' },
      '충격 흡수': { min: 15, max: 25, unit: 'G' },
      'Belt parking 소음측정': { min: 0, max: 55, unit: 'dBA' }
    }
  },
  {
    id: 'Model_X',
    name: 'Model X (SUV)',
    description: '구동축 강화 SUV형 친환경 패밀리카',
    specs: {
      '인장강도 시험': { min: 500, max: 700, unit: 'N' },
      '내구굴곡 시험': { min: 15000, max: 999999, unit: '회' },
      '충격 흡수': { min: 10, max: 20, unit: 'G' },
      'Belt parking 소음측정': { min: 0, max: 60, unit: 'dBA' }
    }
  },
  {
    id: 'Model_Truck',
    name: 'Cyber Truck (특수)',
    description: '고강성 방탄 강판 적용 특수 오프로드 픽업',
    specs: {
      '인장강도 시험': { min: 1000, max: 1500, unit: 'N' },
      // 'Belt parking 소음측정' and other values are missing for "No SPEC" demo
    }
  }
];

export const ALL_TEST_ITEMS = [
  'Belt parking 소음측정',
  '인장강도 시험',
  '내구굴곡 시험',
  '충격 흡수',
  '고온 열해 시험',
  '진동 복합 사이클'
];
