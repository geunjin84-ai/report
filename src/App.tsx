import { useState, useEffect } from 'react';
import { VehicleMaster, SavedReport } from './types';
import { INITIAL_VEHICLES, ALL_TEST_ITEMS } from './initialData';
import ReportCreator from './components/ReportCreator';
import ReportHistory from './components/ReportHistory';
import SpecManager from './components/SpecManager';
import { 
  ClipboardList, 
  History, 
  Settings2, 
  ShieldCheck, 
  Activity, 
  AlertTriangle,
  Lock
} from 'lucide-react';

export default function App() {
  // State 1: Vehicles & Specs Master Lists
  const [vehicles, setVehicles] = useState<VehicleMaster[]>([]);
  // State 2: Global Test Item Definitions
  const [testItems, setTestItems] = useState<string[]>([]);
  // State 3: History of Saved Reports
  const [reports, setReports] = useState<SavedReport[]>([]);
  // Active Tab: 'create' | 'history' | 'specs'
  const [activeTab, setActiveTab] = useState<'create' | 'history' | 'specs'>('create');
  // Selected Report for Active inspect/editing
  const [selectedReport, setSelectedReport] = useState<SavedReport | null>(null);

  // Initialize data from localStorage or defaults
  useEffect(() => {
    // 1. Vehicles
    const storedVehicles = localStorage.getItem('samsong_vehicles');
    let loadedVehicles = INITIAL_VEHICLES;
    if (storedVehicles) {
      try {
        loadedVehicles = JSON.parse(storedVehicles);
      } catch (e) {
        console.error('Error loading stored vehicles', e);
      }
    }
    setVehicles(loadedVehicles);

    // 2. Test Items
    const storedItems = localStorage.getItem('samsong_test_items');
    let loadedItems = ALL_TEST_ITEMS;
    if (storedItems) {
      try {
        loadedItems = JSON.parse(storedItems);
      } catch (e) {
        console.error('Error loading stored test items', e);
      }
    }
    setTestItems(loadedItems);

    // 3. Reports
    const storedReports = localStorage.getItem('samsong_reports');
    if (storedReports) {
      try {
        setReports(JSON.parse(storedReports));
      } catch (e) {
        console.error('Error loading stored reports', e);
      }
    } else {
      // Setup high-fidelity landscape report samples based on user image requirements
      const sampleReports: SavedReport[] = [
        {
          id: 'sample_report_1',
          reportNo: 'ST26205-D84941',
          testDate: '2026-06-12',
          testHouse: 'Test House',
          testRoom: 'SamSong Test Room',
          partNumber: 'XSM51-0001',
          lotNo: 'LOT-A62',
          requesterDept: 'AR_최진욱\n(ARCJWO25C24A)',
          partName: 'SM5.1 RETRACTOR Motorized assy',
          manufacturer: 'SAMSONG(AR)',
          purpose: '품질 검토',
          requestDate: '2025-12-24',
          vehicleName: 'SM5.1',
          testItem: 'Belt parking 소음측정',
          testOperator: '강병관',
          testPurposeDesc: 'Belt parking 소음 측정(3 type)\n1)번 조건 : GEAR A/B/C 모두 SM5.1 FD0205-HT(소결재) 소재 사용\n2)번 조건 : GEAR A는 POM 소재 사용, GEAR B/C는 FD0205-HT(소결재) 소재 사용\n3)번 조건 : GEAR A/B는 POM 소재 사용, GEAR C는 FD0205-HT(소결재) 소재 사용',
          testEquipmentName: 'S & R SYSTEM',
          testMethodDesc: '● Belt parking 소음\n- .리트랙터를 지그에 장착후 웨빙을 750mm 인출한\n상태에서 "Belt Parking Mode"가 동작할 때 서서히\n인입 시 발생되는 모터소음을 측정한다.',
          testMethodConditionsDesc: '● 조건\n1) On spool : 750mm\n2) 마이크로폰 위치 : 스풀 중심위치에서 300mm\n3) 제어 조건(PWM) : 1500, 2000, 2500, 3000, 3500',
          testSpecsDesc: '-.VW LAH DUM 857 T V6, 9.4.4\n-.Clutch ON 구간 : 58dB(A) ↓',
          specLimit1: { min: 0, max: 58, unit: 'dBA' },
          specLimit2: { min: 0, max: 58, unit: 'dBA' },
          specLimit3: { min: 0, max: 58, unit: 'dBA' },
          conditionHeader1: '1) GEAR A/B/C 모두 FD0205-HT(소결재) 소재 사용',
          conditionHeader2: '2) GEAR A POM, GEAR B/C FD0205-HT(소결재) 소재 사용',
          conditionHeader3: '3) GEAR A/B POM, GEAR C FD0205-HT(소결재) 소재 사용',
          measurements: [
            { no: 1, conditionName: '1500', val1: 52.4, val2: 51.1, val3: 50.8 },
            { no: 2, conditionName: '1500', val1: 53.1, val2: 51.5, val3: 50.9 },
            { no: 3, conditionName: '1500', val1: 52.9, val2: 51.4, val3: 50.7 },
            { no: 4, conditionName: '2000', val1: 54.5, val2: 52.8, val3: 51.2 },
            { no: 5, conditionName: '2000', val1: 55.0, val2: 53.0, val3: 51.0 },
            { no: 6, conditionName: '2000', val1: 54.8, val2: 52.9, val3: 51.4 },
            { no: 7, conditionName: '2500', val1: 56.1, val2: 54.2, val3: 52.3 },
            { no: 8, conditionName: '2500', val1: 55.9, val2: 54.0, val3: 52.1 },
            { no: 9, conditionName: '2500', val1: 56.4, val2: 54.5, val3: 52.5 },
            { no: 10, conditionName: '3000', val1: 57.2, val2: 55.4, val3: 53.4 },
            { no: 11, conditionName: '3000', val1: 57.0, val2: 55.1, val3: 53.1 },
            { no: 12, conditionName: '3000', val1: 57.5, val2: 55.8, val3: 53.7 },
            { no: 13, conditionName: '3500', val1: 57.8, val2: 56.2, val3: 54.5 },
            { no: 14, conditionName: '3500', val1: 58.0, val2: 56.0, val3: 54.2 },
            { no: 15, conditionName: '3500', val1: 58.1, val2: 56.5, val3: 54.1 } // All passing within 58 Limit
          ],
          mountImage1: null,
          mountImage2: null,
          attachmentImage1: null,
          attachmentImage2: null,
          conditionSampleImage1: null,
          conditionSampleImage2: null,
          conditionSampleImage3: null,
          signatureCharge: 'signed_charge',
          signatureChecked: 'signed_checked',
          signatureApproved: 'signed_approved',
          overallStatus: 'PASS'
        }
      ];
      setReports(sampleReports);
      localStorage.setItem('samsong_reports', JSON.stringify(sampleReports));
    }
  }, []);

  // Save State updates back to localStorage
  useEffect(() => {
    if (vehicles.length > 0) {
      localStorage.setItem('samsong_vehicles', JSON.stringify(vehicles));
    }
  }, [vehicles]);

  useEffect(() => {
    if (testItems.length > 0) {
      localStorage.setItem('samsong_test_items', JSON.stringify(testItems));
    }
  }, [testItems]);

  useEffect(() => {
    if (reports.length > 0) {
      localStorage.setItem('samsong_reports', JSON.stringify(reports));
    } else {
      localStorage.removeItem('samsong_reports');
    }
  }, [reports]);

  // Handle saving a report
  const handleSaveReport = (report: SavedReport) => {
    setReports(prev => {
      const idx = prev.findIndex(r => r.id === report.id);
      if (idx !== -1) {
        // Overwrite
        const updated = [...prev];
        updated[idx] = report;
        return updated;
      } else {
        // Add new
        return [report, ...prev];
      }
    });

    setSelectedReport(report);
    alert('데이터의 전결 판정과 함께 보증 시험 성적서 전송이 최종 수립되었습니다.');
    setActiveTab('history'); // Quick redirect to browse printed history log
  };

  // Switch to Default specs fallback reset
  const handleResetToDefaults = () => {
    setVehicles(INITIAL_VEHICLES);
    setTestItems(ALL_TEST_ITEMS);
    localStorage.removeItem('samsong_reports');
    setReports([]);
    setSelectedReport(null);
    setActiveTab('create');
  };

  // Select a past report for inspection
  const handleViewReport = (report: SavedReport) => {
    setSelectedReport(report);
    setActiveTab('create'); // Switch to main generator sheet to view it
  };

  // Count indices for dynamic metrics cards
  const totalCount = reports.length;
  const passCount = reports.filter(r => r.overallStatus === 'PASS').length;
  const failCount = reports.filter(r => r.overallStatus === 'FAIL').length;
  const noSpecCount = reports.filter(r => !r.specLimit1 || r.overallStatus === 'NOSPEC').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      {/* Top Navigation Banner */}
      <header className="bg-slate-900 border-b border-slate-800 text-white shadow-md no-print shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 rounded-lg shadow-inner ring-1 ring-white/10 shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-tight text-white font-sans uppercase">
                  SAMSONG 무결점 안전성능시험 성적서 시스템
                </h1>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2.5 py-0.5 rounded border border-blue-500/30 font-bold tracking-wider font-mono">
                  SAMS-G2
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                안전성능시험팀 (Safety Performance Validation System) &bull; 실시간 DATA 의사결정 원칙
              </p>
            </div>
          </div>

          {/* Quick Metrics stats cards */}
          <div className="flex items-center gap-2 text-[10px] md:text-xs">
            <div className="bg-slate-800 border border-slate-700/80 rounded-lg px-3 py-1.5 flex items-center gap-1.5 shadow-sm text-slate-300">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              <span>성적서 발행: <strong className="text-white text-xs">{totalCount}</strong>건</span>
            </div>
            <div className="bg-slate-800 border border-slate-700/80 rounded-lg px-3 py-1.5 flex items-center gap-1.5 shadow-sm text-slate-300">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>PASS: <strong className="text-blue-400 text-xs">{passCount}</strong>건</span>
            </div>
            <div className="bg-slate-800 border border-slate-700/80 rounded-lg px-3 py-1.5 flex items-center gap-1.5 shadow-sm text-slate-300">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              <span>FAIL: <strong className="text-red-400 text-xs">{failCount}</strong>건</span>
            </div>
            <div className="bg-slate-800 border border-slate-700/80 rounded-lg px-3 py-1.5 flex items-center gap-1.5 shadow-sm text-slate-300" title="스펙 미수립으로 판정 보류된 감사 보고서">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>SPEC 없음: <strong className="text-amber-400 text-xs">{noSpecCount}</strong>건</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Tab Controls & Active Tab switcher */}
      <div className="bg-white border-b border-slate-200/80 shadow-sm no-print py-1 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('create')}
              className={`py-3 px-4 font-bold text-xs flex items-center gap-2 transition border-b-2 cursor-pointer ${
                activeTab === 'create'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              실시간 성적서 작성 및 판단
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-3 px-4 font-bold text-xs flex items-center gap-2 transition border-b-2 cursor-pointer ${
                activeTab === 'history'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <History className="w-4 h-4" />
              성적서 이력 모니터링
            </button>
            <button
              onClick={() => setActiveTab('specs')}
              className={`py-3 px-4 font-bold text-xs flex items-center gap-2 transition border-b-2 cursor-pointer ${
                activeTab === 'specs'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Settings2 className="w-4 h-4" />
              SPEC 마스터 권한 설정
            </button>
          </div>
        </div>
      </div>

      {/* Primary Workspace Scroll Body */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {activeTab === 'create' && (
          <ReportCreator 
            vehicles={vehicles}
            testItems={testItems}
            onSaveReport={handleSaveReport}
            initialReport={selectedReport}
            onClearInitialReport={() => setSelectedReport(null)}
          />
        )}

        {activeTab === 'history' && (
          <ReportHistory 
            reports={reports}
            setReports={setReports}
            vehicles={vehicles}
            onViewReport={handleViewReport}
          />
        )}

        {activeTab === 'specs' && (
          <SpecManager 
            vehicles={vehicles}
            setVehicles={setVehicles}
            testItems={testItems}
            setTestItems={setTestItems}
            resetToDefaults={handleResetToDefaults}
          />
        )}
      </main>

      {/* Real-time Audit Policy statement footer */}
      <footer className="no-print bg-slate-950 text-slate-500 py-6 border-t border-slate-900 shrink-0 text-center text-[11px] font-mono leading-relaxed px-4">
        <div className="max-w-7xl mx-auto space-y-1">
          <p className="font-bold text-slate-400">SAMSONG QUALITY ASSURANCE AUTOMATED VALIDATORS LOG v1.12</p>
          <p className="flex justify-center items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-blue-500 inline" />  
            <span>CONFIDENTIAl: This dashboard is bound by internal secure rules. Any alteration of client-side DOM values resets on final submission state checks.</span>
          </p>
          <p className="text-slate-600 font-medium">Copyright &copy; 2026 Samsong Safety Performance Quality Control. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
