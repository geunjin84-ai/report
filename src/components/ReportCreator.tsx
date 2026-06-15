import React, { useState, useEffect, useRef } from 'react';
import { VehicleMaster, MeasurementRow, SavedReport } from '../types';
import { 
  FileSpreadsheet, 
  RotateCcw, 
  Save, 
  Printer, 
  Upload, 
  PenTool, 
  Check, 
  Info, 
  HelpCircle,
  Hash,
  FileCheck,
  AlertTriangle
} from 'lucide-react';

interface ReportCreatorProps {
  vehicles: VehicleMaster[];
  testItems: string[];
  onSaveReport: (report: SavedReport) => void;
  initialReport?: SavedReport | null;
  onClearInitialReport?: () => void;
}

export default function ReportCreator({
  vehicles,
  testItems,
  onSaveReport,
  initialReport,
  onClearInitialReport
}: ReportCreatorProps) {
  // --- METADATA (Samsong Official Report Style) ---
  const [reportNo, setReportNo] = useState('');
  const [testDate, setTestDate] = useState('');
  const [testHouse, setTestHouse] = useState('Test House');
  const [testRoom, setTestRoom] = useState('SamSong Test Room');
  
  const [partNumber, setPartNumber] = useState('XSM51-0001');
  const [lotNo, setLotNo] = useState('-');
  const [requesterDept, setRequesterDept] = useState('AR_최진욱\n(ARCJWO25C24A)');
  
  const [partName, setPartName] = useState('SM5.1 RETRACTOR Motorized assy');
  const [manufacturer, setManufacturer] = useState('SAMSONG(AR)');
  
  const [purpose, setPurpose] = useState('품질 검토');
  const [requestDate, setRequestDate] = useState('2025-12-24');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  
  const [selectedTestItem, setSelectedTestItem] = useState('Belt parking 소음측정');
  const [testOperator, setTestOperator] = useState('강병관');

  // --- REPORT EXPLANATORY TEXTS ---
  const [testPurposeDesc, setTestPurposeDesc] = useState(
    'Belt parking 소음 측정(3 type)\n' +
    '1)번 조건 : GEAR A/B/C 모두 SM5.1 FD0205-HT(소결재) 소재 사용\n' +
    '2)번 조건 : GEAR A는 POM 소재 사용, GEAR B/C는 FD0205-HT(소결재) 소재 사용\n' +
    '3)번 조건 : GEAR A/B는 POM 소재 사용, GEAR C는 FD0205-HT(소결재) 소재 사용'
  );
  const [testEquipmentName, setTestEquipmentName] = useState('S & R SYSTEM');
  
  // Methodology panel split
  const [testMethodDesc, setTestMethodDesc] = useState(
    '● Belt parking 소음\n' +
    '- .리트랙터를 지그에 장착후 웨빙을 750mm 인출한\n' +
    '상태에서 "Belt Parking Mode"가 동작할 때 서서히\n' +
    '인입 시 발생되는 모터소음을 측정한다.'
  );
  const [testMethodConditionsDesc, setTestMethodConditionsDesc] = useState(
    '● 조건\n' +
    '1) On spool : 750mm\n' +
    '2) 마이크로폰 위치 : 스풀 중심위치에서 300mm\n' +
    '3) 제어 조건(PWM) : 1500, 2000, 2500, 3000, 3500\n' +
    '4) 각도 조건 : α= 90°, β= 90°\n' +
    '5) 무게 조건 : 텅에 500g 추 고정'
  );
  
  const [testSpecsDesc, setTestSpecsDesc] = useState(
    '-.VW LAH DUM 857 T V6, 9.4.4\n' +
    '-.Clutch ON 구간 : 58dB(A) ↓'
  );

  // --- MULTI-COLUMN HEADERS ---
  const [conditionHeader1, setConditionHeader1] = useState('1) GEAR A/B/C 모두 FD0205-HT(소결재) 소재 사용');
  const [conditionHeader2, setConditionHeader2] = useState('2) GEAR A POM, GEAR B/C FD0205-HT(소결재) 소재 사용');
  const [conditionHeader3, setConditionHeader3] = useState('3) GEAR A/B POM, GEAR C FD0205-HT(소결재) 소재 사용');

  // --- MEASUREMENT SEQUENCE ROWS (15 Rows representing standard control PWM steps) ---
  const [measurements, setMeasurements] = useState<MeasurementRow[]>([]);

  // --- IMAGES ATTACHMENTS ---
  const [mountImage1, setMountImage1] = useState<string | null>(null);
  const [mountImage2, setMountImage2] = useState<string | null>(null);
  const [attachmentImage1, setAttachmentImage1] = useState<string | null>(null);
  const [attachmentImage2, setAttachmentImage2] = useState<string | null>(null);
  const [conditionSampleImage1, setConditionSampleImage1] = useState<string | null>(null);
  const [conditionSampleImage2, setConditionSampleImage2] = useState<string | null>(null);
  const [conditionSampleImage3, setConditionSampleImage3] = useState<string | null>(null);

  // --- SIGNATURES ---
  const [signatureCharge, setSignatureCharge] = useState<string | null>(null);
  const [signatureChecked, setSignatureChecked] = useState<string | null>(null);
  const [signatureApproved, setSignatureApproved] = useState<string | null>(null);

  // --- ACTIVE DIGITAL SIGNATURE CANVAS TOOL STATE ---
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const [activeSignRole, setActiveSignRole] = useState<'charge' | 'checked' | 'approved' | null>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);

  // Active loaded vehicle specs
  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);
  const specLimitOfCurrentItem = selectedVehicle?.specs[selectedTestItem] || null;

  // Initialize data structure
  useEffect(() => {
    if (initialReport) {
      // Load saved report values
      setReportNo(initialReport.reportNo);
      setTestDate(initialReport.testDate);
      setTestHouse(initialReport.testHouse);
      setTestRoom(initialReport.testRoom);
      setPartNumber(initialReport.partNumber);
      setLotNo(initialReport.lotNo);
      setRequesterDept(initialReport.requesterDept);
      setPartName(initialReport.partName);
      setManufacturer(initialReport.manufacturer);
      setPurpose(initialReport.purpose);
      setRequestDate(initialReport.requestDate);
      setSelectedVehicleId(initialReport.vehicleId || '');
      setSelectedTestItem(initialReport.testItem);
      setTestOperator(initialReport.testOperator);
      setTestPurposeDesc(initialReport.testPurposeDesc);
      setTestEquipmentName(initialReport.testEquipmentName);
      setTestMethodDesc(initialReport.testMethodDesc);
      setTestMethodConditionsDesc(initialReport.testMethodConditionsDesc);
      setTestSpecsDesc(initialReport.testSpecsDesc);
      setConditionHeader1(initialReport.conditionHeader1);
      setConditionHeader2(initialReport.conditionHeader2);
      setConditionHeader3(initialReport.conditionHeader3);
      setMeasurements(initialReport.measurements);
      setMountImage1(initialReport.mountImage1);
      setMountImage2(initialReport.mountImage2);
      setAttachmentImage1(initialReport.attachmentImage1);
      setAttachmentImage2(initialReport.attachmentImage2);
      setConditionSampleImage1(initialReport.conditionSampleImage1);
      setConditionSampleImage2(initialReport.conditionSampleImage2);
      setConditionSampleImage3(initialReport.conditionSampleImage3);
      setSignatureCharge(initialReport.signatureCharge);
      setSignatureChecked(initialReport.signatureChecked);
      setSignatureApproved(initialReport.signatureApproved);
    } else {
      // Create defaults
      const today = new Date();
      const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      setTestDate(formattedDate);
      
      const randNum = Math.floor(10000 + Math.random() * 90000);
      setReportNo(`ST26205-D${randNum}`);
      
      const firstVehicle = vehicles.find(v => v.id === 'SM5.1') || vehicles[0];
      setSelectedVehicleId(firstVehicle?.id || '');
      setSelectedTestItem('Belt parking 소음측정');
      setTestOperator('강병관');
      
      // Default 15 measurements
      const defaultRows: MeasurementRow[] = Array.from({ length: 15 }, (_, i) => {
        let conditionName = '1500';
        if (i >= 3 && i < 6) conditionName = '2000';
        else if (i >= 6 && i < 9) conditionName = '2500';
        else if (i >= 9 && i < 12) conditionName = '3000';
        else if (i >= 12) conditionName = '3500';
        
        return {
          no: i + 1,
          conditionName,
          val1: null,
          val2: null,
          val3: null
        };
      });
      setMeasurements(defaultRows);
      
      // Reset files & signatures
      setMountImage1(null);
      setMountImage2(null);
      setAttachmentImage1(null);
      setAttachmentImage2(null);
      setConditionSampleImage1(null);
      setConditionSampleImage2(null);
      setConditionSampleImage3(null);
      setSignatureCharge(null);
      setSignatureChecked(null);
      setSignatureApproved(null);
    }
  }, [initialReport, vehicles]);

  // Adjust table rows when selectedTestItem changes to load matching defaults
  useEffect(() => {
    if (!initialReport && selectedTestItem !== 'Belt parking 소음측정') {
      // Load standard linear steps instead of mechanical noise steps
      const defaultRows: MeasurementRow[] = Array.from({ length: 10 }, (_, i) => ({
        no: i + 1,
        conditionName: `측정 차수 ${i + 1}`,
        val1: null,
        val2: null,
        val3: null
      }));
      setMeasurements(defaultRows);
    }
  }, [selectedTestItem, initialReport]);

  // Reset function
  const handleResetForm = () => {
    if (confirm('작성 중인 성적서 템플릿의 모든 측정치와 2페이지 이미지를 전면 취소하고 재생성하시겠습니까?')) {
      if (onClearInitialReport) {
        onClearInitialReport();
      } else {
        const today = new Date();
        const randNum = Math.floor(10000 + Math.random() * 90000);
        setReportNo(`ST26205-D${randNum}`);
        setMeasurements(Array.from({ length: 15 }, (_, i) => {
          let conditionName = '1500';
          if (i >= 3 && i < 6) conditionName = '2000';
          else if (i >= 6 && i < 9) conditionName = '2500';
          else if (i >= 9 && i < 12) conditionName = '3000';
          else if (i >= 12) conditionName = '3500';
          return { no: i + 1, conditionName, val1: null, val2: null, val3: null };
        }));
        setMountImage1(null);
        setMountImage2(null);
        setAttachmentImage1(null);
        setAttachmentImage2(null);
        setConditionSampleImage1(null);
        setConditionSampleImage2(null);
        setConditionSampleImage3(null);
        setSignatureCharge(null);
        setSignatureChecked(null);
        setSignatureApproved(null);
      }
    }
  };

  // --- AUTOMATIC EVALUATORS (Double checking criteria to disable custom override) ---
  const evaluateValue = (val: number | null): 'PASS' | 'FAIL' | 'NOSPEC' | 'PENDING' => {
    if (val === null) return 'PENDING';
    if (!specLimitOfCurrentItem) return 'NOSPEC';
    
    const { min, max } = specLimitOfCurrentItem;
    return (val >= min && val <= max) ? 'PASS' : 'FAIL';
  };

  // Evaluate final status for a full column index (1, 2, or 3)
  const getColumnFinalJudgment = (colIndex: 1 | 2 | 3): 'OK' | 'NOK' | 'NOSPEC' | 'PENDING' => {
    if (!specLimitOfCurrentItem) return 'NOSPEC';
    
    let hasValue = false;
    let hasFail = false;
    let hasPending = false;

    measurements.forEach(row => {
      const val = colIndex === 1 ? row.val1 : colIndex === 2 ? row.val2 : row.val3;
      if (val !== null) {
        hasValue = true;
        const status = evaluateValue(val);
        if (status === 'FAIL') {
          hasFail = true;
        }
      } else {
        hasPending = true;
      }
    });

    if (!hasValue) return 'PENDING';
    if (hasFail) return 'NOK';
    // If some cells are pending, we still treat the finished part as OK if no fails so far, or PENDING depending on completeness
    if (hasPending) return 'PENDING';
    return 'OK';
  };

  const colJudgment1 = getColumnFinalJudgment(1);
  const colJudgment2 = getColumnFinalJudgment(2);
  const colJudgment3 = getColumnFinalJudgment(3);

  // Compute Overall report status based on columns
  const getOverallReportStatus = (): SavedReport['overallStatus'] => {
    if (!specLimitOfCurrentItem) return 'NOSPEC';
    
    const judgments = [colJudgment1, colJudgment2, colJudgment3];
    if (judgments.includes('NOK')) return 'FAIL';
    if (judgments.includes('NOSPEC')) return 'NOSPEC';
    if (judgments.every(j => j === 'PENDING')) return 'PENDING';
    
    return 'PASS';
  };

  const finalStatus = getOverallReportStatus();

  // Populate realistic sample measurements for fast simulation
  const handleLoadMockData = () => {
    if (!specLimitOfCurrentItem) {
      alert('스펙이 수립되지 않은 항목입니다. 마스터 데이터 설정에서 해당 항목의 SPEC 범위를 우선 등록해 주시기 바랍니다.');
      return;
    }

    const { min, max } = specLimitOfCurrentItem;

    const mockVals = measurements.map(row => {
      // Simulated sound level data
      // Condition 1: Some fail values (high noise), Condition 2: close to fail, Condition 3: Safe passing
      let v1: number;
      let v2: number;
      let v3: number;
      
      // Let's generate nice floating numbers similar to the user's report image
      // dBA values generally around 52.0 ~ 78dBA
      if (selectedTestItem === 'Belt parking 소음측정') {
        v1 = 62.1 + (Math.random() * 16.8); // Mostly NOK (> 58 dBA)
        v2 = 52.1 + (Math.random() * 17.5); // Marginal NOK/OK
        v3 = 52.1 + (Math.random() * 2.2);  // Safe PASS (< 58 dBA)
      } else {
        // Universal mock formula based on current limits
        v1 = min + (Math.random() * (max - min));
        v2 = min + (Math.random() * (max - min));
        v3 = min + (Math.random() * (max - min)) + (Math.random() > 0.8 ? (max - min) * 0.4 : 0); // Possible fail-out
      }

      return {
        ...row,
        val1: Math.round(v1 * 10) / 10,
        val2: Math.round(v2 * 10) / 10,
        val3: Math.round(v3 * 10) / 10,
      };
    });

    setMeasurements(mockVals);
    
    // Auto-populate default signatures placeholders as well for premium fidelity
    setSignatureCharge('signed_charge');
    setSignatureChecked('signed_checked');
    setSignatureApproved('signed_approved');
  };

  // Grid Cell updates
  const handleCellChange = (rowIndex: number, field: 'val1' | 'val2' | 'val3', valText: string) => {
    const numericValue = valText === '' ? null : Number(valText);
    setMeasurements(prev => prev.map((row, i) => {
      if (i === rowIndex) {
        return {
          ...row,
          [field]: numericValue
        };
      }
      return row;
    }));
  };

  // Row index modifiers
  const handleEditConditionName = (rowIndex: number, nextName: string) => {
    setMeasurements(prev => prev.map((row, i) => {
      if (i === rowIndex) {
        return { ...row, conditionName: nextName };
      }
      return row;
    }));
  };

  // Add a measurement row
  const handleAddRow = () => {
    setMeasurements(prev => [
      ...prev,
      {
        no: prev.length + 1,
        conditionName: '새 조건',
        val1: null,
        val2: null,
        val3: null
      }
    ]);
  };

  // Delete last measurement row
  const handleRemoveLastRow = () => {
    if (measurements.length <= 1) return;
    setMeasurements(prev => prev.slice(0, -1));
  };

  // --- SAVE OPERATION ---
  const handleSaveToDatabase = () => {
    if (!partNumber.trim()) {
      alert('Part Number (품번)을 입력하십시오.');
      return;
    }
    if (!testOperator.trim()) {
      alert('Test Operator (시험원) 성명을 입력하십시오.');
      return;
    }

    const reportData: SavedReport = {
      id: initialReport?.id || 'report_' + Date.now(),
      reportNo,
      testDate,
      testHouse,
      testRoom,
      partNumber,
      lotNo,
      requesterDept,
      partName,
      manufacturer,
      purpose,
      requestDate,
      vehicleName: selectedVehicle?.name || 'SM5.1',
      testItem: selectedTestItem,
      testOperator,
      testPurposeDesc,
      testEquipmentName,
      testMethodDesc,
      testMethodConditionsDesc,
      testSpecsDesc,
      specLimit1: specLimitOfCurrentItem,
      specLimit2: specLimitOfCurrentItem,
      specLimit3: specLimitOfCurrentItem,
      conditionHeader1,
      conditionHeader2,
      conditionHeader3,
      measurements,
      mountImage1,
      mountImage2,
      attachmentImage1,
      attachmentImage2,
      conditionSampleImage1,
      conditionSampleImage2,
      conditionSampleImage3,
      signatureCharge,
      signatureChecked,
      signatureApproved,
      overallStatus: finalStatus === 'PASS' ? 'PASS' : finalStatus === 'FAIL' ? 'FAIL' : finalStatus === 'NOSPEC' ? 'NOSPEC' : 'PENDING'
    };

    onSaveReport(reportData);
  };

  // --- SIGNATURE CANVAS CORE DRAWING ---
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setDrawing(true);
    ctx.beginPath();
    
    // Get correct coordinates
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    e.preventDefault();
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Line styles for sharp hand signature look
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a'; // Deep slate ink

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setDrawing(false);
  };

  const openSignaturePad = (role: 'charge' | 'checked' | 'approved') => {
    setActiveSignRole(role);
    setIsSigning(true);
    // Let the modal render, then zero initialize the canvas with transparent backing
    setTimeout(() => {
      const canvas = sigCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          // Draw nice greeting guideline
          ctx.stStyle = '#cbd5e1';
          ctx.font = '10px sans-serif';
          ctx.fillStyle = '#94a3b8';
          ctx.fillText('이곳에 손가락이나 마우스로 서명하십시오', 80, 75);
        }
      }
    }, 150);
  };

  const saveSignature = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas || !activeSignRole) return;
    
    const base64 = canvas.toDataURL('image/png');
    
    if (activeSignRole === 'charge') setSignatureCharge(base64);
    else if (activeSignRole === 'checked') setSignatureChecked(base64);
    else if (activeSignRole === 'approved') setSignatureApproved(base64);

    setIsSigning(false);
    setActiveSignRole(null);
  };

  // --- IMAGE HELPERS ---
  const handleImageUploadHelper = (e: React.ChangeEvent<HTMLInputElement>, setter: (base64: string | null) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setter(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const createDropImageHandler = (setter: (base64: string | null) => void) => {
    return (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setter(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    };
  };

  return (
    <div className="space-y-8">
      {/* 1. Header Control Center - ONSCREEN ONLY */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 no-print flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-wider text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded">
            A4 LANDSCAPE 성적서 양식 완벽 구현 (시험항목당 1개 기준)
          </span>
          <div className="flex items-center gap-2 mt-1">
            <h2 className="text-base font-bold text-slate-800">
              삼송 공인 시험 보증서 자동 판정기
            </h2>
            <span className="text-xs text-slate-400">|</span>
            <span className="text-xs text-slate-500 font-medium">실시간 스펙 기반 &amp; 전결 결재란 지원</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {initialReport && (
            <button 
              onClick={onClearInitialReport}
              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition"
            >
              새로작성 전환
            </button>
          )}
          <button 
            onClick={handleLoadMockData}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
            title="스펙에 부합하는 가상의 고주파 노이즈 데이터를 다이렉트로 매핑합니다."
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            모의 소음값/측정치 자동입력
          </button>
          <button 
            onClick={handleResetForm}
            className="p-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg transition"
            title="입력 상태 초기 리셋"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button 
            onClick={handleSaveToDatabase}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            성적서 DB 저장
          </button>
          <button 
            onClick={() => window.print()}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-black transition shadow-sm hover:shadow flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            성적서(PDF) 발행
          </button>
        </div>
      </div>

      {/* Primary Split: Side interactive controllers on Left, Document Paper on Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* --- LEFT CONTROL PANEL COLUMN --- */}
        <div className="xl:col-span-4 space-y-6 no-print max-h-[1400px] overflow-y-auto pr-1">
          
          {/* Basic meta definitions */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 shadow-sm text-xs">
            <h3 className="font-bold text-slate-800 text-xs border-b pb-2 flex items-center gap-1.5 text-slate-500">
              <Hash className="w-4 h-4 text-blue-600" />
              <span>[1] 성적서 성안 정보 및 소속 제어</span>
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-500 mb-1">성적서 번호 (Report No.)</label>
                <input 
                  type="text" 
                  value={reportNo} 
                  onChange={e => setReportNo(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded font-mono font-bold text-slate-800 bg-slate-50 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">시험 일자 (Test Date)</label>
                <input 
                  type="date" 
                  value={testDate} 
                  onChange={e => setTestDate(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded font-bold text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Test House</label>
                <input 
                  type="text" 
                  value={testHouse} 
                  onChange={e => setTestHouse(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-slate-700"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Test Room</label>
                <input 
                  type="text" 
                  value={testRoom} 
                  onChange={e => setTestRoom(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-slate-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t pt-3 border-slate-100">
              <div>
                <label className="block font-bold text-slate-500 mb-1">품번 (Part Number)</label>
                <input 
                  type="text" 
                  value={partNumber} 
                  onChange={e => setPartNumber(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded font-mono font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Lot No.</label>
                <input 
                  type="text" 
                  value={lotNo} 
                  onChange={e => setLotNo(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-500 mb-1">의뢰 담당 부서 (Requester Dept.)</label>
              <textarea 
                rows={2}
                value={requesterDept} 
                onChange={e => setRequesterDept(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded font-medium text-slate-800 text-[11px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-500 mb-1">제품명 (Part Name)</label>
                <input 
                  type="text" 
                  value={partName} 
                  onChange={e => setPartName(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-[11px] font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">제조사 (Manufacturer)</label>
                <input 
                  type="text" 
                  value={manufacturer} 
                  onChange={e => setManufacturer(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t pt-3 border-slate-100">
              <div className="col-span-1">
                <label className="block font-bold text-slate-500 mb-1">차종 사양</label>
                <select 
                  value={selectedVehicleId}
                  onChange={e => setSelectedVehicleId(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded bg-white text-slate-900 font-bold focus:outline-none"
                >
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block font-bold text-slate-500 mb-1">지정 시험 항목</label>
                <select 
                  value={selectedTestItem}
                  onChange={e => setSelectedTestItem(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded bg-white text-slate-900 font-bold focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {testItems.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-500 mb-1">시험원 (Operator)</label>
                <input 
                  type="text" 
                  value={testOperator} 
                  onChange={e => setTestOperator(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded font-bold text-slate-800"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">검토 목적 (Purpose)</label>
                <input 
                  type="text" 
                  value={purpose} 
                  onChange={e => setPurpose(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded"
                />
              </div>
            </div>
          </div>

          {/* Texts paragraph definitions */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 shadow-sm text-xs">
            <h3 className="font-bold text-slate-800 text-xs border-b pb-2 flex items-center gap-1.5 text-slate-500">
              <FileCheck className="w-4 h-4 text-blue-600" />
              <span>[2] 성적서 내용 문구 (영해/기재단)</span>
            </h3>

            <div>
              <label className="block font-bold text-slate-600 mb-1">1. 시험목적 (Test Purpose)</label>
              <textarea 
                rows={4}
                value={testPurposeDesc}
                onChange={e => setTestPurposeDesc(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded font-medium text-slate-700 text-[11px] leading-normal"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">2. 시험 장비명 (Test Equipment)</label>
              <input 
                type="text"
                value={testEquipmentName}
                onChange={e => setTestEquipmentName(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded text-slate-800"
              />
            </div>

            <div className="border-t pt-3 border-slate-100 space-y-3">
              <p className="text-[11px] font-bold text-blue-600">■ 시험 방법 및 조건 상세 요약 (3. 시험결과 머리단)</p>
              
              <div>
                <label className="block font-bold text-slate-500 mb-1">시험 방법 및 조건 (좌측 텍스트)</label>
                <textarea 
                  rows={4}
                  value={testMethodDesc}
                  onChange={e => setTestMethodDesc(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-[11px]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">조건 상세 (우측 텍스트)</label>
                <textarea 
                  rows={4}
                  value={testMethodConditionsDesc}
                  onChange={e => setTestMethodConditionsDesc(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-[11px]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">시험 규격 및 SPEC 기준 설명</label>
                <textarea 
                  rows={2}
                  value={testSpecsDesc}
                  onChange={e => setTestSpecsDesc(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-[11px]"
                />
              </div>
            </div>
          </div>

          {/* Condition Headers Configuration */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 shadow-sm text-xs">
            <h3 className="font-bold text-slate-800 text-xs border-b pb-2 text-slate-500">
              ■ 조건별 채널 헤더명 (3유형 칼럼 매핑)
            </h3>
            
            <div className="space-y-3 text-[11px]">
              <div>
                <label className="block font-bold text-slate-600 mb-1">1)번 조건 헤더</label>
                <input 
                  type="text" 
                  value={conditionHeader1} 
                  onChange={e => setConditionHeader1(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">2)번 조건 헤더</label>
                <input 
                  type="text" 
                  value={conditionHeader2} 
                  onChange={e => setConditionHeader2(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">3)번 조건 헤더</label>
                <input 
                  type="text" 
                  value={conditionHeader3} 
                  onChange={e => setConditionHeader3(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded"
                />
              </div>
            </div>
          </div>

          {/* Measurement Row Actions */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3 shadow-sm text-xs no-print">
            <p className="font-bold text-slate-700">측정 시퀀스 규격 조절</p>
            <p className="text-[11px] text-slate-400">데이터를 담을 표의 가로 측정 제어 조건 단계 개수를 가감합니다.</p>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={handleAddRow}
                className="py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 rounded font-semibold text-xs cursor-pointer"
              >
                + 측정 단계 추가
              </button>
              <button 
                onClick={handleRemoveLastRow}
                className="py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded font-semibold text-xs cursor-pointer"
              >
                - 측정 단계 제거
              </button>
            </div>
          </div>

        </div>

        {/* --- RIGHT WORKSPACE COLUMN (High Fidelity A4 Landscape Document Sheets) --- */}
        <div className="xl:col-span-8 space-y-12 overflow-x-auto p-1 bg-slate-50/20 border border-transparent rounded-2xl">
          
          <div className="text-center no-print pb-2">
            <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full font-medium inline-flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-500" />
              아래 프리뷰는 A4 가로(297mm x 210mm) 규격의 고정 인쇄 레이아웃입니다. 화면 폭이 좁은 경우 스크롤하여 참조하십시오.
            </span>
          </div>

          {/* =======================================================
              PAGE 1: OFFICIAL DATA SHEET & AUTOMATIC JUDGMENT TABLE
              ======================================================= */}
          <div className="a4-landscape-page text-black font-sans leading-relaxed border-black/80 ring-1 ring-slate-200 my-4 shadow-2xl scale-[0.98] origin-top">
            
            {/* Header section representing the high density bordered table */}
            <div className="w-full border-2 border-collapse border-black grid grid-cols-12 text-center text-xs font-semibold leading-tight select-none">
              
              {/* Row 1 */}
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-100/50 p-2 flex flex-col justify-center items-center">
                <span className="text-[10px] text-slate-500 font-bold">Test House</span>
                <span className="font-sans font-black text-slate-800 mt-0.5">{testHouse}</span>
              </div>
              <div className="col-span-6 border-r-2 border-b-2 border-black flex items-center justify-center py-2">
                <span className="text-3xl font-extrabold tracking-widest text-black font-sans font-black">
                  (Test) Report
                </span>
              </div>
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-100/50 p-2 flex flex-col justify-center items-center">
                <span className="text-[10px] text-slate-500 font-bold">Report No.</span>
              </div>
              <div className="col-span-2 border-b-2 border-black bg-white p-2 flex flex-col justify-center items-center font-mono font-bold text-slate-800">
                <span>{reportNo || '-'}</span>
              </div>

              {/* Row 2 */}
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-100/50 p-1 flex justify-center items-center text-[10px] text-slate-600 font-bold">
                {testRoom}
              </div>
              <div className="col-span-6 border-r-2 border-b-2 border-black bg-white"></div>
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-100/50 p-2 flex flex-col justify-center items-center">
                <span className="text-[10px] text-slate-500 font-bold">Test Date</span>
              </div>
              <div className="col-span-2 border-b-2 border-black bg-white p-2 flex items-center justify-center font-mono font-bold text-slate-800">
                <span>{testDate}</span>
              </div>

              {/* Row 3 */}
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-slate-500">
                Part Number
              </div>
              <div className="col-span-3 border-r-2 border-b-2 border-black bg-white p-2 flex justify-center items-center font-mono font-bold text-sm text-slate-900 leading-none">
                {partNumber}
              </div>
              <div className="col-span-1 border-r-2 border-b-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-slate-500">
                Lot No.
              </div>
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-white p-1 flex justify-center items-center font-mono text-xs">
                {lotNo}
              </div>
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-slate-500 whitespace-pre-wrap leading-tight text-[10px]">
                Requester Dept.
              </div>
              <div className="col-span-2 border-b-2 border-black bg-white p-1.5 flex justify-center items-center whitespace-pre-wrap leading-tight font-medium text-[10px] text-slate-800">
                {requesterDept}
              </div>

              {/* Row 4 */}
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-slate-500">
                Part Name
              </div>
              <div className="col-span-6 border-r-2 border-b-2 border-black bg-white p-2 flex justify-center items-center font-bold text-xs text-slate-800">
                {partName}
              </div>
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-slate-500">
                Manufacturer
              </div>
              <div className="col-span-2 border-b-2 border-black bg-white p-2 flex justify-center items-center font-bold text-slate-800">
                {manufacturer}
              </div>

              {/* Row 5 */}
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-slate-500">
                Purpose
              </div>
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-white p-2 flex justify-center items-center font-medium">
                {purpose}
              </div>
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-slate-500">
                Request Date
              </div>
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-white p-2 flex justify-center items-center font-mono font-bold">
                {requestDate}
              </div>
              <div className="col-span-2 border-r-2 border-b-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-[10px] text-slate-500 leading-tight">
                Vehicle(Model)Name
              </div>
              <div className="col-span-2 border-b-2 border-black bg-white p-2 flex justify-center items-center font-black text-blue-800 text-sm">
                {selectedVehicle?.name || 'SM5.1'}
              </div>

              {/* Row 6 */}
              <div className="col-span-2 border-r-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-slate-500">
                Test Item
              </div>
              <div className="col-span-6 border-r-2 border-black bg-white p-2 flex justify-center items-center font-black text-rose-700 text-xs">
                {selectedTestItem}
              </div>
              <div className="col-span-2 border-r-2 border-black bg-slate-50 p-2 flex justify-center items-center font-bold text-slate-500">
                Test Operator
              </div>
              <div className="col-span-2 bg-white p-2 flex justify-center items-center font-black text-slate-800">
                {testOperator}
              </div>
            </div>

            {/* Document Body Blocks */}
            <div className="mt-4 space-y-3 text-xs select-text">
              
              {/* BLOCK 1: Purpose Info */}
              <div className="space-y-1">
                <p className="font-extrabold text-black font-semibold text-[11px]">
                  1. 시험목적 (Test Purpose) :
                </p>
                <div className="pl-4 whitespace-pre-wrap leading-relaxed text-slate-800 font-semibold bg-slate-50/50 p-2 rounded border border-slate-100">
                  {testPurposeDesc}
                </div>
              </div>

              {/* BLOCK 2: Equipment Name */}
              <div className="flex items-baseline gap-1.5">
                <span className="font-extrabold text-black font-semibold text-[11px]">2. 시험기명 :</span>
                <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-mono text-[11.5px]">
                  {testEquipmentName}
                </span>
              </div>

              {/* BLOCK 3: High Fidelity Measurements Block */}
              <div className="space-y-1.5">
                <p className="font-extrabold text-black font-semibold text-[11px]">
                  3. 시험결과 (Test Result)
                </p>

                {/* Sub Metadata Summary Panels - Left: Method, Right: Conditions */}
                <div className="border border-black grid grid-cols-12 text-[10px] leading-relaxed">
                  
                  {/* Left Column Method */}
                  <div className="col-span-7 p-2 border-r border-black flex flex-col justify-start">
                    <div className="bg-[#e6f4ea] text-slate-900 border border-emerald-300 font-bold text-center py-1 mb-1.5 rounded-sm">
                      시험 방법 및 조건 (Validation Procedure Methods)
                    </div>
                    <div className="whitespace-pre-wrap leading-normal font-medium text-slate-700 px-1">
                      {testMethodDesc}
                    </div>
                  </div>

                  {/* Right Column Conditions */}
                  <div className="col-span-5 p-2 flex flex-col justify-start">
                    <div className="bg-[#f0f4f9] text-slate-900 border border-slate-300 font-bold text-center py-1 mb-1.5 rounded-sm">
                      조건 (Setup Constraints parameter)
                    </div>
                    <div className="whitespace-pre-wrap leading-normal font-medium text-slate-600 font-mono text-[9px] px-1">
                      {testMethodConditionsDesc}
                    </div>
                  </div>

                  {/* Complete bottom spec line */}
                  <div className="col-span-12 border-t border-black bg-slate-50 p-2 text-[10.5px]">
                    <div className="flex items-baseline gap-2">
                      <span className="font-bold text-rose-700 border border-rose-300 bg-rose-50 px-1.5 py-0.5 rounded text-[9.5px]">
                        시험 규격 및 SPEC
                      </span>
                      <div className="whitespace-pre font-mono font-bold text-slate-800 flex-1 leading-normal">
                        {testSpecsDesc}
                      </div>
                    </div>
                  </div>
                </div>

                {/* --- MEGA DYNAMIC RESULTS MEASUREMENT TABLE --- */}
                <div className="border border-black overflow-hidden select-text text-[9px] max-w-full">
                  <table className="w-full border-collapse text-center leading-none">
                    <thead>
                      
                      {/* Row 1 Headers */}
                      <tr className="bg-[#e6f4ea]/85 border-b border-black text-[10px] font-bold text-black h-8">
                        <th className="border-r border-black w-8">No</th>
                        <th className="border-r border-black w-14 font-mono">제어 조건<br/>(PWM)</th>
                        <th className="border-r border-black px-1 leading-tight text-center font-medium max-w-[200px]" style={{ fontSize: '8.5px' }}>
                          {conditionHeader1}
                        </th>
                        <th className="border-r border-black px-1 leading-tight text-center font-medium max-w-[200px]" style={{ fontSize: '8.5px' }}>
                          {conditionHeader2}
                        </th>
                        <th className="border-r border-black px-1 leading-tight text-center font-medium max-w-[200px]" style={{ fontSize: '8.5px' }}>
                          {conditionHeader3}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/60 font-mono text-[9.5px]">
                      {measurements.map((row, index) => {
                        const status1 = evaluateValue(row.val1);
                        const status2 = evaluateValue(row.val2);
                        const status3 = evaluateValue(row.val3);

                        return (
                          <tr key={index} className="h-5 hover:bg-slate-50/70">
                            {/* Sequence number */}
                            <td className="border-r border-black font-sans font-bold text-black bg-slate-50 w-8 select-none">
                              {row.no}
                            </td>

                            {/* Control name input */}
                            <td className="border-r border-black bg-slate-100 font-bold text-slate-800 w-14 select-none">
                              <input 
                                type="text"
                                className="w-full text-center bg-transparent border-none font-bold text-slate-800 focus:outline-none p-0 h-4 uppercase text-[9px]"
                                value={row.conditionName}
                                onChange={e => handleEditConditionName(index, e.target.value)}
                              />
                            </td>

                            {/* Value 1 Cell */}
                            <td className="border-r border-black p-0 w-44">
                              <div className="flex items-center justify-center h-full">
                                <input 
                                  type="number"
                                  step="any"
                                  placeholder="-"
                                  className={`w-full text-center bg-transparent border-none font-bold font-mono focus:outline-none focus:ring-1 focus:ring-blue-400 p-0 h-4 text-[10px] ${
                                    status1 === 'FAIL' ? 'text-red-600 text-[10.5px] font-black underline' : 
                                    status1 === 'PASS' ? 'text-blue-700 font-extrabold' : 
                                    status1 === 'NOSPEC' ? 'text-slate-400' : 'text-slate-300'
                                  }`}
                                  value={row.val1 !== null ? row.val1 : ''}
                                  onChange={e => handleCellChange(index, 'val1', e.target.value)}
                                />
                              </div>
                            </td>

                            {/* Value 2 Cell */}
                            <td className="border-r border-black p-0 w-44">
                              <div className="flex items-center justify-center h-full">
                                <input 
                                  type="number"
                                  step="any"
                                  placeholder="-"
                                  className={`w-full text-center bg-transparent border-none font-bold font-mono focus:outline-none focus:ring-1 focus:ring-blue-400 p-0 h-4 text-[10px] ${
                                    status2 === 'FAIL' ? 'text-red-600 text-[10.5px] font-black underline' : 
                                    status2 === 'PASS' ? 'text-blue-700 font-extrabold' : 
                                    status2 === 'NOSPEC' ? 'text-slate-400' : 'text-slate-300'
                                  }`}
                                  value={row.val2 !== null ? row.val2 : ''}
                                  onChange={e => handleCellChange(index, 'val2', e.target.value)}
                                />
                              </div>
                            </td>

                            {/* Value 3 Cell */}
                            <td className="p-0 w-44 border-r border-black">
                              <div className="flex items-center justify-center h-full">
                                <input 
                                  type="number"
                                  step="any"
                                  placeholder="-"
                                  className={`w-full text-center bg-transparent border-none font-bold font-mono focus:outline-none focus:ring-1 focus:ring-blue-400 p-0 h-4 text-[10px] ${
                                    status3 === 'FAIL' ? 'text-red-600 text-[10.5px] font-black underline' : 
                                    status3 === 'PASS' ? 'text-blue-700 font-extrabold' : 
                                    status3 === 'NOSPEC' ? 'text-slate-400' : 'text-slate-300'
                                  }`}
                                  value={row.val3 !== null ? row.val3 : ''}
                                  onChange={e => handleCellChange(index, 'val3', e.target.value)}
                                  style={{ borderRight: 'none' }}
                                />
                              </div>
                            </td>

                          </tr>
                        );
                      })}

                      {/* --- JUDGMENT SUMMARY FOOTER INSIDE MEASUREMENTS TABLE --- */}
                      <tr className="bg-[#cbd5e1]/20 font-sans font-bold h-7 uppercase text-[10px]">
                        <td colSpan={2} className="border-r border-black font-extrabold text-black font-semibold text-center select-none bg-slate-100">
                          판정 (Judgment)
                        </td>
                        
                        {/* Col 1 overall OK/NOK */}
                        <td className="border-r border-black text-center font-black">
                          {colJudgment1 === 'OK' && (
                            <span className="text-blue-700 tracking-wider">OK</span>
                          )}
                          {colJudgment1 === 'NOK' && (
                            <span className="text-red-600 text-[10.5px] font-black bg-red-100 px-3 py-0.5 rounded tracking-widest border border-red-300">NOK</span>
                          )}
                          {colJudgment1 === 'NOSPEC' && (
                            <span className="text-slate-500 font-medium whitespace-nowrap bg-slate-100 border border-slate-300 px-2 py-0.5 rounded text-[8.5px]">SPEC 미수립</span>
                          )}
                          {colJudgment1 === 'PENDING' && (
                            <span className="text-slate-300 font-normal select-none">-</span>
                          )}
                        </td>

                        {/* Col 2 overall OK/NOK */}
                        <td className="border-r border-black text-center font-black">
                          {colJudgment2 === 'OK' && (
                            <span className="text-blue-700 tracking-wider">OK</span>
                          )}
                          {colJudgment2 === 'NOK' && (
                            <span className="text-red-600 text-[10.5px] font-black bg-red-100 px-3 py-0.5 rounded tracking-widest border border-red-300">NOK</span>
                          )}
                          {colJudgment2 === 'NOSPEC' && (
                            <span className="text-slate-500 font-medium whitespace-nowrap bg-slate-100 border border-slate-300 px-2 py-0.5 rounded text-[8.5px]">SPEC 미수립</span>
                          )}
                          {colJudgment2 === 'PENDING' && (
                            <span className="text-slate-300 font-normal select-none">-</span>
                          )}
                        </td>

                        {/* Col 3 overall OK/NOK */}
                        <td className="text-center font-black border-r border-black">
                          {colJudgment3 === 'OK' && (
                            <span className="text-blue-700 tracking-wider">OK</span>
                          )}
                          {colJudgment3 === 'NOK' && (
                            <span className="text-red-600 text-[10.5px] font-black bg-red-100 px-3 py-0.5 rounded tracking-widest border border-red-300">NOK</span>
                          )}
                          {colJudgment3 === 'NOSPEC' && (
                            <span className="text-slate-500 font-medium whitespace-nowrap bg-slate-100 border border-slate-300 px-2 py-0.5 rounded text-[8.5px]">SPEC 미수립</span>
                          )}
                          {colJudgment3 === 'PENDING' && (
                            <span className="text-slate-300 font-normal select-none">-</span>
                          )}
                        </td>

                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="text-[9px] text-right text-slate-400 font-mono tracking-wider mt-1 select-none">
                  - Continue -
                </div>
              </div>

            </div>

            {/* Official Stamps & E-Signatures Board */}
            <div className="w-full border-t border-black/30 pt-4 mt-auto flex justify-between items-end">
              <div className="flex gap-1.5 items-end select-none">
                <span className="text-lg font-black text-slate-800 tracking-tighter">Issue Dept.</span>
                <span className="text-xl font-bold font-sans tracking-tight text-slate-700 border-b-2 border-black/60 pb-0.5 whitespace-nowrap">
                  Safety Performance Testing Team
                </span>
              </div>

              {/* Approval Box Table */}
              <div className="border border-black flex divide-x divide-black select-none text-[9px] text-center w-52 overflow-hidden h-14 bg-white shadow-sm">
                
                {/* Charge Sign */}
                <div className="flex-1 flex flex-col justify-between">
                  <div className="bg-slate-100/80 border-b border-black py-0.5 font-bold h-4">Charge</div>
                  <div 
                    onClick={() => openSignaturePad('charge')}
                    className="flex-1 select-none flex items-center justify-center cursor-pointer hover:bg-rose-50/30 overflow-hidden group"
                    title="담당자 자필 검인 서명 입력"
                  >
                    {signatureCharge ? (
                      signatureCharge === 'signed_charge' ? (
                        <div className="text-blue-600 font-serif italic font-bold leading-none transform -rotate-12 text-[11px]">이근진</div>
                      ) : (
                        <img src={signatureCharge} alt="Sign" className="max-h-8 object-contain" />
                      )
                    ) : (
                      <span className="text-[8px] text-slate-300 uppercase font-mono group-hover:text-blue-500 flex items-center gap-0.5">
                        <PenTool className="w-2.5 h-2.5" /> 서명
                      </span>
                    )}
                  </div>
                </div>

                {/* Checked Sign */}
                <div className="flex-1 flex flex-col justify-between">
                  <div className="bg-slate-100/80 border-b border-black py-0.5 font-bold h-4">Checked</div>
                  <div 
                    onClick={() => openSignaturePad('checked')}
                    className="flex-1 select-none flex items-center justify-center cursor-pointer hover:bg-rose-50/30 overflow-hidden group"
                    title="중간 검토자 서명 입력"
                  >
                    {signatureChecked ? (
                      signatureChecked === 'signed_checked' ? (
                        <div className="text-blue-600 font-serif italic font-bold leading-none transform -rotate-12 text-[11px]">박민준</div>
                      ) : (
                        <img src={signatureChecked} alt="Sign" className="max-h-8 object-contain" />
                      )
                    ) : (
                      <span className="text-[8px] text-slate-300 uppercase font-mono group-hover:text-blue-500 flex items-center gap-0.5">
                        <PenTool className="w-2.5 h-2.5" /> 서명
                      </span>
                    )}
                  </div>
                </div>

                {/* Approved Sign */}
                <div className="flex-1 flex flex-col justify-between">
                  <div className="bg-slate-100/80 border-b border-black py-0.5 font-bold h-4">Approved</div>
                  <div 
                    onClick={() => openSignaturePad('approved')}
                    className="flex-1 select-none flex items-center justify-center cursor-pointer hover:bg-rose-50/30 overflow-hidden group"
                    title="최종 승인 검인 서명 입력"
                  >
                    {signatureApproved ? (
                      signatureApproved === 'signed_approved' ? (
                        <div className="text-blue-600 font-serif italic font-bold leading-none transform -rotate-12 text-[11px]">김수현</div>
                      ) : (
                        <img src={signatureApproved} alt="Sign" className="max-h-8 object-contain" />
                      )
                    ) : (
                      <span className="text-[8px] text-slate-300 uppercase font-mono group-hover:text-blue-500 flex items-center gap-0.5">
                        <PenTool className="w-2.5 h-2.5" /> 서명
                      </span>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* Micro footer milestones */}
            <div className="w-full border-t border-black border-dashed pt-1.5 mt-2 flex justify-between text-[8.5px] text-slate-400 font-mono select-none">
              <span>SOP-1010-01-10-02</span>
              <span>SAMSONG INDUSTRIES, LTD.</span>
              <span className="font-bold text-slate-600">A4(297mm x 210mm)</span>
            </div>

          </div>

          {/* =======================================================
              PAGE 2: VISUAL PROOFS & FAILURES DISINTEGRATION MODULE
              ======================================================= */}
          <div className="a4-landscape-page text-black font-sans leading-relaxed border-black/80 ring-1 ring-slate-200 shadow-2xl scale-[0.98] origin-top">
            
            {/* Page 2 Miniature Header */}
            <div className="flex justify-between items-end border-b-2 border-black pb-1.5 select-none">
              <div className="space-y-0.5">
                <h4 className="text-sm font-black text-slate-900 tracking-tight">
                  4. 시험사진 및 증빙 시각 자료 (Visual Evidence Data Sheet)
                </h4>
                <p className="text-[8px] text-slate-500">발행인증번호: {reportNo} &bull; 이 성적서에 매핑된 차량: {selectedVehicle?.name}</p>
              </div>
              <div className="text-right text-[9px] font-mono font-bold text-slate-400">
                Page (2 / 2)
              </div>
            </div>

            <div className="mt-3 grid grid-cols-12 gap-x-4">
              
              {/* Left Side: Mounting & Attachment views (4 photos grid) */}
              <div className="col-span-8 flex flex-col h-full justify-between">
                
                {/* Section A: Mounting views 1, 2 */}
                <div className="space-y-1">
                  <div className="bg-[#cbd5e1]/45 border border-black/80 text-[10px] text-black font-extrabold text-center py-0.5 tracking-wide uppercase select-none">
                    장착 사진 (Mounting Analysis Photo views)
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {/* Mount Image 1 */}
                    <div 
                      className="drop-zone border border-slate-300 h-44 cursor-pointer relative overflow-hidden group"
                      onDragOver={e => e.preventDefault()}
                      onDrop={createDropImageHandler(setMountImage1)}
                    >
                      {mountImage1 ? (
                        <>
                          <img src={mountImage1} alt="Mounting 1" className="w-full h-full object-cover" />
                          <button 
                            onClick={(e) => { e.stopPropagation(); setMountImage1(null); }}
                            className="no-print absolute top-1.5 right-1.5 bg-slate-900/85 hover:bg-rose-600 text-white text-[8px] px-2 py-0.5 rounded transition"
                          >
                            제거
                          </button>
                        </>
                      ) : (
                        <label className="absolute inset-0 flex flex-col justify-center items-center text-slate-400 cursor-pointer text-center p-3 select-none">
                          <Upload className="w-4 h-4 mb-1 text-slate-300 group-hover:text-blue-500" />
                          <span className="text-[8px] font-semibold text-slate-500">[1] 장착 전경 사진</span>
                          <span className="text-[7px] text-slate-400">드래그 혹은 클릭 업로드</span>
                          <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUploadHelper(e, setMountImage1)} />
                        </label>
                      )}
                    </div>

                    {/* Mount Image 2 */}
                    <div 
                      className="drop-zone border border-slate-300 h-44 cursor-pointer relative overflow-hidden group"
                      onDragOver={e => e.preventDefault()}
                      onDrop={createDropImageHandler(setMountImage2)}
                    >
                      {mountImage2 ? (
                        <>
                          <img src={mountImage2} alt="Mounting 2" className="w-full h-full object-cover" />
                          <button 
                            onClick={(e) => { e.stopPropagation(); setMountImage2(null); }}
                            className="no-print absolute top-1.5 right-1.5 bg-slate-900/85 hover:bg-rose-600 text-white text-[8px] px-2 py-0.5 rounded transition"
                          >
                            제거
                          </button>
                        </>
                      ) : (
                        <label className="absolute inset-0 flex flex-col justify-center items-center text-slate-400 cursor-pointer text-center p-3 select-none">
                          <Upload className="w-4 h-4 mb-1 text-slate-300 group-hover:text-blue-500" />
                          <span className="text-[8px] font-semibold text-slate-500">[2] 측정 프로브 지그 상세</span>
                          <span className="text-[7px] text-slate-400">드래그 혹은 클릭 업로드</span>
                          <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUploadHelper(e, setMountImage2)} />
                        </label>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section B: Testing Diagrams / attachment charts */}
                <div className="space-y-1 mt-3">
                  <div className="bg-[#cbd5e1]/45 border border-black/80 text-[10px] text-black font-extrabold text-center py-0.5 tracking-wide uppercase select-none">
                    첨부 사진 (Engineering Drawings or Graphs schematic)
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {/* Attachment 1 */}
                    <div 
                      className="drop-zone border border-slate-300 h-44 cursor-pointer relative overflow-hidden group"
                      onDragOver={e => e.preventDefault()}
                      onDrop={createDropImageHandler(setAttachmentImage1)}
                    >
                      {attachmentImage1 ? (
                        <>
                          <img src={attachmentImage1} alt="Attachment Diagram 1" className="w-full h-full object-contain p-1" />
                          <button 
                            onClick={(e) => { e.stopPropagation(); setAttachmentImage1(null); }}
                            className="no-print absolute top-1.5 right-1.5 bg-slate-900/85 hover:bg-rose-600 text-white text-[8px] px-2 py-0.5 rounded transition"
                          >
                            제거
                          </button>
                        </>
                      ) : (
                        <label className="absolute inset-0 flex flex-col justify-center items-center text-slate-400 cursor-pointer text-center p-3 select-none">
                          <Upload className="w-4 h-4 mb-1 text-slate-300 group-hover:text-blue-500" />
                          <span className="text-[8px] font-semibold text-slate-500">[3] 계통 전도율 선도 또는 그래프</span>
                          <span className="text-[7px] text-slate-400">드래그 혹은 클릭 업로드</span>
                          <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUploadHelper(e, setAttachmentImage1)} />
                        </label>
                      )}
                    </div>

                    {/* Attachment 2 */}
                    <div 
                      className="drop-zone border border-slate-300 h-44 cursor-pointer relative overflow-hidden group"
                      onDragOver={e => e.preventDefault()}
                      onDrop={createDropImageHandler(setAttachmentImage2)}
                    >
                      {attachmentImage2 ? (
                        <>
                          <img src={attachmentImage2} alt="Attachment Diagram 2" className="w-full h-full object-contain p-1" />
                          <button 
                            onClick={(e) => { e.stopPropagation(); setAttachmentImage2(null); }}
                            className="no-print absolute top-1.5 right-1.5 bg-slate-900/85 hover:bg-rose-600 text-white text-[8px] px-2 py-0.5 rounded transition"
                          >
                            제거
                          </button>
                        </>
                      ) : (
                        <label className="absolute inset-0 flex flex-col justify-center items-center text-slate-400 cursor-pointer text-center p-3 select-none">
                          <Upload className="w-4 h-4 mb-1 text-slate-300 group-hover:text-blue-500" />
                          <span className="text-[8px] font-semibold text-slate-500">[4] 하중 변위 특성 곡선</span>
                          <span className="text-[7px] text-slate-400">드래그 혹은 클릭 업로드</span>
                          <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUploadHelper(e, setAttachmentImage2)} />
                        </label>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Side: Structural Disintegration views representing 3 columns of testing gear elements */}
              <div className="col-span-4 flex flex-col h-full justify-between">
                
                <div className="space-y-1 flex-1 flex flex-col">
                  <div className="bg-[#cbd5e1]/45 border border-black/80 text-[10px] text-black font-extrabold text-center py-0.5 tracking-wide uppercase select-none">
                    5. 첨부 자료(시험 조건 전개 모드)
                  </div>

                  <p className="text-[7px] leading-tight text-slate-500 select-none pb-0.5">
                    * 아래는 3개 분해 시험 기어 조건 (1 GEAR A/B/C 소결재, 2 GEAR A POM, 3 GEAR A/B POM)의 결합 사진 및 실물 외관 증빙입니다.
                  </p>

                  <div className="flex-1 grid grid-cols-1 gap-2">
                    
                    {/* Condition Item Photo 1 */}
                    <div className="border border-slate-300 rounded p-1 flex items-center bg-slate-50 select-text gap-2">
                      <div 
                        className="drop-zone w-16 h-20 bg-white cursor-pointer relative overflow-hidden flex items-center justify-center shrink-0 border-dashed"
                        onDragOver={e => e.preventDefault()}
                        onDrop={createDropImageHandler(setConditionSampleImage1)}
                      >
                        {conditionSampleImage1 ? (
                          <>
                            <img src={conditionSampleImage1} alt="Cond 1" className="w-full h-full object-cover" />
                            <button 
                              onClick={(e) => { e.stopPropagation(); setConditionSampleImage1(null); }}
                              className="no-print absolute top-0.5 right-0.5 bg-slate-900/90 text-white text-[6px] px-1 rounded transition"
                            >
                              x
                            </button>
                          </>
                        ) : (
                          <label className="absolute inset-0 flex flex-col justify-center items-center text-slate-400 cursor-pointer pointer-events-none p-1">
                            <Upload className="w-3.5 h-3.5" />
                            <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUploadHelper(e, setConditionSampleImage1)} />
                          </label>
                        )}
                      </div>
                      <div className="text-[8px] leading-snug">
                        <p className="font-bold text-black border-b pb-0.5 text-blue-600">1)번 소형 구조</p>
                        <p className="text-slate-500 font-mono text-[7px] line-clamp-3">GEAR A/B/C 소결재 사양 750mm 인출 모드 동작 사진</p>
                      </div>
                    </div>

                    {/* Condition Item Photo 2 */}
                    <div className="border border-slate-300 rounded p-1 flex items-center bg-slate-50 select-text gap-2">
                      <div 
                        className="drop-zone w-16 h-20 bg-white cursor-pointer relative overflow-hidden flex items-center justify-center shrink-0 border-dashed"
                        onDragOver={e => e.preventDefault()}
                        onDrop={createDropImageHandler(setConditionSampleImage2)}
                      >
                        {conditionSampleImage2 ? (
                          <>
                            <img src={conditionSampleImage2} alt="Cond 2" className="w-full h-full object-cover" />
                            <button 
                              onClick={(e) => { e.stopPropagation(); setConditionSampleImage2(null); }}
                              className="no-print absolute top-0.5 right-0.5 bg-slate-900/90 text-white text-[6px] px-1 rounded transition"
                            >
                              x
                            </button>
                          </>
                        ) : (
                          <label className="absolute inset-0 flex flex-col justify-center items-center text-slate-400 cursor-pointer pointer-events-none p-1">
                            <Upload className="w-3.5 h-3.5" />
                            <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUploadHelper(e, setConditionSampleImage2)} />
                          </label>
                        )}
                      </div>
                      <div className="text-[8px] leading-snug">
                        <p className="font-bold text-black border-b pb-0.5 text-emerald-600">2)번 실물 상세</p>
                        <p className="text-slate-500 font-mono text-[7px] line-clamp-3">POM GEAR 하이 덴시티 고온 결곡 마찰 검인 세팅</p>
                      </div>
                    </div>

                    {/* Condition Item Photo 3 */}
                    <div className="border border-slate-300 rounded p-1 flex items-center bg-slate-50 select-text gap-2">
                      <div 
                        className="drop-zone w-16 h-20 bg-white cursor-pointer relative overflow-hidden flex items-center justify-center shrink-0 border-dashed"
                        onDragOver={e => e.preventDefault()}
                        onDrop={createDropImageHandler(setConditionSampleImage3)}
                      >
                        {conditionSampleImage3 ? (
                          <>
                            <img src={conditionSampleImage3} alt="Cond 3" className="w-full h-full object-cover" />
                            <button 
                              onClick={(e) => { e.stopPropagation(); setConditionSampleImage3(null); }}
                              className="no-print absolute top-0.5 right-0.5 bg-slate-900/90 text-white text-[6px] px-1 rounded transition"
                            >
                              x
                            </button>
                          </>
                        ) : (
                          <label className="absolute inset-0 flex flex-col justify-center items-center text-slate-400 cursor-pointer pointer-events-none p-1">
                            <Upload className="w-3.5 h-3.5" />
                            <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUploadHelper(e, setConditionSampleImage3)} />
                          </label>
                        )}
                      </div>
                      <div className="text-[8px] leading-snug">
                        <p className="font-bold text-black border-b pb-0.5 text-purple-600">3)번 파절 외관</p>
                        <p className="text-slate-500 font-mono text-[7px] line-clamp-3">소음 및 파단 치수 잔존율 측정기 인계 부지</p>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>

            {/* Stamp Page 2 */}
            <div className="w-full border-t border-black/30 pt-4 mt-auto flex justify-between text-[8px] text-slate-400 font-mono select-none">
              <span>SAMSONG AUTOMATED CERTIFICATION LAB // No Alteration Allowed</span>
              <span className="font-bold">- End -</span>
            </div>

            {/* Micro footer Page 2 */}
            <div className="w-full border-t border-black border-dashed pt-1 mt-2 flex justify-between text-[8.5px] text-slate-400 font-mono select-none">
              <span>SOP-1010-01-10-02</span>
              <span>SAMSONG INDUSTRIES, LTD.</span>
              <span className="font-bold text-slate-600">A4(297mm x 210mm)</span>
            </div>

          </div>

        </div>

      </div>

      {/* --- 자필 직접서명 캔버스 드로잉 모달 --- */}
      {isSigning && (
        <div className="no-print fixed inset-0 z-50 bg-black/50 overflow-hidden flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden max-w-sm w-full">
            <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h4 className="text-xs uppercase font-mono tracking-wider font-bold text-blue-400">Official Quality Endorsement</h4>
                <p className="text-sm font-bold mt-0.5">안전성능 전결 결재 자필 서명 입력</p>
              </div>
              <button 
                onClick={() => { setIsSigning(false); setActiveSignRole(null); }}
                className="text-slate-400 hover:text-white transition font-black text-xs px-2 py-1 rounded"
              >
                닫기
              </button>
            </div>
            
            <div className="p-4 space-y-4">
              <p className="text-xs text-slate-400 leading-normal">
                지그를 사용한 임의적 조작 및 변개를 절대 영구 차조하기 위해, 성적서 발행 원장에 기입될 지휘관 및 실무자의 디지털 수기 서명을 취득합니다.
              </p>

              <div className="flex justify-center bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <canvas 
                  ref={sigCanvasRef}
                  width={340}
                  height={150}
                  className="signature-canvas border border-slate-200"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const canvas = sigCanvasRef.current;
                    if (canvas) {
                      const ctx = canvas.getContext('2d');
                      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
                    }
                  }}
                  className="flex-1 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded text-xs font-semibold cursor-pointer"
                >
                  지우기
                </button>
                <button
                  onClick={saveSignature}
                  className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  서명 기입
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
