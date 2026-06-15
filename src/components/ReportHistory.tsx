import React, { useState } from 'react';
import { SavedReport, VehicleMaster, MeasurementRow } from '../types';
import { Search, Filter, Trash2, Eye, Calendar, AlertTriangle, FileText, CheckCircle2, XCircle } from 'lucide-react';

interface ReportHistoryProps {
  reports: SavedReport[];
  setReports: React.Dispatch<React.SetStateAction<SavedReport[]>>;
  vehicles: VehicleMaster[];
  onViewReport: (report: SavedReport) => void;
}

export default function ReportHistory({
  reports,
  setReports,
  vehicles,
  onViewReport
}: ReportHistoryProps) {
  const [filterSpecMissing, setFilterSpecMissing] = useState<boolean>(false);
  const [selectedVehicleFilter, setSelectedVehicleFilter] = useState<string>('all');
  const [searchPartNo, setSearchPartNo] = useState<string>('');
  const [searchOperator, setSearchOperator] = useState<string>('');

  // Delete a report
  const handleDeleteReport = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('이 성적서 기록을 데이터베이스에서 영구 삭제하시겠습니까? 복구할 수 없습니다.')) {
      setReports(prev => prev.filter(r => r.id !== id));
    }
  };

  // Helper to count measurements & check inner faults
  const getMeasurementSummary = (report: SavedReport) => {
    const limits = report.specLimit1; // Current spec bound definition
    if (!limits) {
      return { total: report.measurements.length, passed: 0, failed: 0, isNoSpec: true };
    }

    let passed = 0;
    let failed = 0;
    
    report.measurements.forEach(row => {
      // Check cols
      [row.val1, row.val2, row.val3].forEach(val => {
        if (val !== null) {
          if (val >= limits.min && val <= limits.max) {
            passed++;
          } else {
            failed++;
          }
        }
      });
    });

    return {
      total: report.measurements.length,
      passed,
      failed,
      isNoSpec: false
    };
  };

  // Filter logic
  const filteredReports = reports.filter(report => {
    // Spec missing filter logic
    if (filterSpecMissing) {
      const summary = getMeasurementSummary(report);
      const isNoSpec = summary.isNoSpec || report.overallStatus === 'NOSPEC';
      if (!isNoSpec) return false;
    }

    // Vehicle Filter
    if (selectedVehicleFilter !== 'all' && report.vehicleName !== selectedVehicleFilter) {
      // Compare by vehicle label name
      const vehicleObj = vehicles.find(v => v.id === selectedVehicleFilter);
      if (!vehicleObj || report.vehicleName !== vehicleObj.name) {
        return false;
      }
    }

    // Part Number Search
    if (searchPartNo.trim() && !report.partNumber.toLowerCase().includes(searchPartNo.toLowerCase())) {
      return false;
    }

    // Examiner Search (testOperator)
    if (searchOperator.trim() && !report.testOperator.toLowerCase().includes(searchOperator.toLowerCase())) {
      return false;
    }

    return true;
  });

  return (
    <div className="space-y-6 no-print">
      {/* Filters Card */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-xs font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-600" />
          발행 성적서 통합 필터 및 실시간 모니터링 (A4 가로형 전결 레코드)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end text-xs">
          {/* Filter 1: Spec 부재 필터 */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5">SPEC 부재 예외 분석</label>
            <button
              onClick={() => setFilterSpecMissing(prev => !prev)}
              className={`w-full py-2 px-3 rounded text-xs font-semibold border flex items-center justify-between transition-all ${
                filterSpecMissing
                  ? 'bg-amber-50 border-amber-300 text-amber-800 ring-2 ring-amber-200 shadow-sm'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <AlertTriangle className={`w-3.5 h-3.5 ${filterSpecMissing ? 'text-amber-500 fill-amber-50' : 'text-slate-400'}`} />
                {filterSpecMissing ? '● SPEC 없음 복기 중' : 'SPEC 없음 필터 꺼짐'}
              </span>
              {filterSpecMissing && (
                <span className="bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded-full text-[9px] font-bold">
                  ACTIVE
                </span>
              )}
            </button>
          </div>

          {/* Filter 2: Select Vehicle */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5">차종 선택 (Vehicle)</label>
            <select
              value={selectedVehicleFilter}
              onChange={e => setSelectedVehicleFilter(e.target.value)}
              className="w-full text-xs p-2 border border-slate-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">전체 차종 ({vehicles.length})</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>

          {/* Filter 3: Search Part Number */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5">품번 (Part Number)</label>
            <div className="relative">
              <input
                type="text"
                placeholder="예: XSM51-0001"
                value={searchPartNo}
                onChange={e => setSearchPartNo(e.target.value)}
                className="w-full text-xs p-2 pr-8 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Filter 4: Search Operator */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5">시험원명 (Operator)</label>
            <div className="relative">
              <input
                type="text"
                placeholder="시험원 이름"
                value={searchOperator}
                onChange={e => setSearchOperator(e.target.value)}
                className="w-full text-xs p-2 pr-8 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Table list */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs">
          <p className="text-xs text-slate-500 font-medium">
            조회 결과: 총 <strong className="text-blue-600 font-bold">{filteredReports.length}</strong>건의 무결점 보증 성적서 이력이 검색되었습니다.
          </p>
          {filterSpecMissing && (
            <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded font-medium">
              [안전성능시험팀장 감사모드] 미수립 SPEC 보강용 기록 조회 중
            </span>
          )}
        </div>

        {filteredReports.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <div className="inline-flex p-3 bg-slate-50 text-slate-400 rounded-full">
              <FileText className="w-8 h-8" />
            </div>
            <p className="text-sm text-slate-700 font-semibold">검색 조건에 합당한 보증 검증 이력이 없습니다.</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {filterSpecMissing 
                ? "현재 'SPEC 없음' 판정이 설정된 성적서가 존재하지 않거나 필터 조합에 매칭되는 보고서가 없습니다."
                : "[실시간 성적서 작성] 탭에서 테스트 측정를 실행하고 상단 우측 '성적서 DB 저장'을 완비해 주시기 바랍니다."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">시험 완료일자</th>
                  <th className="p-4">성적서 번호</th>
                  <th className="p-4">차종 / 품번 / 시험항목</th>
                  <th className="p-4">시험원 / 제조사</th>
                  <th className="p-4 text-center">측정 데이터 요약</th>
                  <th className="p-4 text-center">종합 판정</th>
                  <th className="p-4 text-center w-28">작업</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                {filteredReports.map(report => {
                  const summary = getMeasurementSummary(report);
                  const isWrong = summary.failed > 0;
                  
                  return (
                    <tr 
                      key={report.id} 
                      className={`hover:bg-slate-50/80 group transition-all cursor-pointer ${
                        summary.isNoSpec ? 'bg-amber-50/25' : ''
                      }`}
                      onClick={() => onViewReport(report)}
                    >
                      {/* Date */}
                      <td className="p-4 font-medium text-slate-500 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {report.testDate}
                        </div>
                      </td>

                      {/* Report ID */}
                      <td className="p-4 font-mono font-bold text-slate-700 whitespace-nowrap">
                        {report.reportNo}
                      </td>

                      {/* Vehicle & Part & Item */}
                      <td className="p-4">
                        <div>
                          <p className="font-bold text-slate-800">{report.vehicleName}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-slate-400 bg-slate-100/70 px-1.5 py-0.5 rounded font-mono">{report.partNumber}</span>
                            <span className="text-[10px] text-rose-600 bg-rose-50 px-1.5 rounded font-medium">{report.testItem}</span>
                          </div>
                        </div>
                      </td>

                      {/* Examiner & Manufacturer */}
                      <td className="p-4 text-slate-600">
                        <div>
                          <p className="font-medium text-slate-800">{report.testOperator} (Operator)</p>
                          <p className="text-[10px] text-slate-400">{report.manufacturer}</p>
                        </div>
                      </td>

                      {/* Summary stats */}
                      <td className="p-4 text-center whitespace-nowrap">
                        <div className="text-[11px] text-slate-400">
                          총 시퀀스: {summary.total}개 | 
                          <span className="text-blue-600 font-bold ml-1">
                            NG 수: {summary.failed}
                          </span>
                        </div>
                      </td>

                      {/* Overall grading flag */}
                      <td className="p-4 text-center whitespace-nowrap">
                        {report.overallStatus === 'PASS' && (
                          <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> PASS
                          </span>
                        )}
                        {report.overallStatus === 'FAIL' && (
                          <span className="px-2.5 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-full font-bold inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> FAIL
                          </span>
                        )}
                        {report.overallStatus === 'NOSPEC' && (
                          <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-bold inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 animate-pulse" /> SPEC 없음
                          </span>
                        )}
                        {report.overallStatus === 'PENDING' && (
                          <span className="px-2.5 py-0.5 bg-slate-100 text-slate-500 rounded-full font-medium inline-block">
                            측정 대기
                          </span>
                        )}
                      </td>

                      {/* Item manipulation */}
                      <td className="p-4 text-center" onClick={e => e.stopPropagation()}>
                        <div className="flex gap-1 justify-center opacity-85 group-hover:opacity-100">
                          <button
                            onClick={() => onViewReport(report)}
                            className="p-1.5 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 rounded border border-slate-200 transition"
                            title="성적서 열람"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteReport(report.id, e)}
                            className="p-1.5 bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded border border-slate-200 transition"
                            title="삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {filterSpecMissing && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-amber-800">[품질팀장 유지 원칙 작동 알림]</p>
            <p className="text-amber-700 mt-1 font-medium leading-relaxed">
              품질 보증 스펙이 정의되지 않은 테스트 항목은 데이터의 무결성을 무색하게 만들 수 있는 중대한 관리 영역입니다. 이 보정 리스트에 감지된 차량들의 검사 규격은 <strong>'SPEC 마스터 데이터 설정'</strong> 탭으로 이동하여 해당 차종의 상/하한치를 입력하면 시스템적으로 완벽히 해소할 수 있습니다.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
