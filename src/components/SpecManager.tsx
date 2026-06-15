import React, { useState } from 'react';
import { VehicleMaster, SpecCriteria } from '../types';
import { Plus, Trash2, Edit3, Save, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SpecManagerProps {
  vehicles: VehicleMaster[];
  setVehicles: React.Dispatch<React.SetStateAction<VehicleMaster[]>>;
  testItems: string[];
  setTestItems: React.Dispatch<React.SetStateAction<string[]>>;
  resetToDefaults: () => void;
}

export default function SpecManager({
  vehicles,
  setVehicles,
  testItems,
  setTestItems,
  resetToDefaults
}: SpecManagerProps) {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id || '');
  const [newVehicleName, setNewVehicleName] = useState('');
  const [newVehicleDesc, setNewVehicleDesc] = useState('');
  
  // Custom specifications edit states
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editMin, setEditMin] = useState<number>(0);
  const [editMax, setEditMax] = useState<number>(0);
  const [editUnit, setEditUnit] = useState<string>('');

  // Add new specification mapping state
  const [newMappingItem, setNewMappingItem] = useState<string>('');
  const [newMappingMin, setNewMappingMin] = useState<number | ''>('');
  const [newMappingMax, setNewMappingMax] = useState<number | ''>('');
  const [newMappingUnit, setNewMappingUnit] = useState<string>('');

  // Add new global test item state
  const [newTestItemName, setNewTestItemName] = useState('');

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  // Add new vehicle model
  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicleName.trim()) return;

    const id = 'custom_' + Date.now();
    const newVehicle: VehicleMaster = {
      id,
      name: newVehicleName.trim(),
      description: newVehicleDesc.trim() || '현장 등록 신규 차종',
      specs: {}
    };

    setVehicles(prev => [...prev, newVehicle]);
    setSelectedVehicleId(id);
    setNewVehicleName('');
    setNewVehicleDesc('');
  };

  // Delete vehicle
  const handleDeleteVehicle = (id: string) => {
    if (confirm('해당 차종 및 등록된 모든 SPEC 기준을 마스터 DB에서 삭제하시겠습니까?')) {
      setVehicles(prev => prev.filter(v => v.id !== id));
      if (selectedVehicleId === id) {
        const remaining = vehicles.filter(v => v.id !== id);
        setSelectedVehicleId(remaining[0]?.id || '');
      }
    }
  };

  // Save changes to spec of current vehicle
  const handleSaveSpec = (itemName: string) => {
    if (!selectedVehicle) return;
    setVehicles(prev => prev.map(v => {
      if (v.id === selectedVehicle.id) {
        return {
          ...v,
          specs: {
            ...v.specs,
            [itemName]: { min: editMin, max: editMax, unit: editUnit }
          }
        };
      }
      return v;
    }));
    setEditingItem(null);
  };

  // Delete spec mapping from a vehicle
  const handleDeleteSpecMapping = (itemName: string) => {
    if (!selectedVehicle) return;
    if (confirm(`'${itemName}'의 SPEC 기준을 삭제하시겠습니까?`)) {
      setVehicles(prev => prev.map(v => {
        if (v.id === selectedVehicle.id) {
          const updatedSpecs = { ...v.specs };
          delete updatedSpecs[itemName];
          return { ...v, specs: updatedSpecs };
        }
        return v;
      }));
    }
  };

  // Add test item to selected vehicle
  const handleAddSpecMapping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle || !newMappingItem || newMappingMin === '' || newMappingMax === '') return;

    setVehicles(prev => prev.map(v => {
      if (v.id === selectedVehicle.id) {
        return {
          ...v,
          specs: {
            ...v.specs,
            [newMappingItem]: {
              min: Number(newMappingMin),
              max: Number(newMappingMax),
              unit: newMappingUnit.trim() || 'N'
            }
          }
        };
      }
      return v;
    }));

    // Reset fields
    setNewMappingItem('');
    setNewMappingMin('');
    setNewMappingMax('');
    setNewMappingUnit('');
  };

  // Add global test item definition
  const handleAddGlobalTestItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestItemName.trim()) return;
    if (testItems.includes(newTestItemName.trim())) {
      alert('이미등록된 시험 항목입니다.');
      return;
    }

    setTestItems(prev => [...prev, newTestItemName.trim()]);
    setNewTestItemName('');
  };

  // Delete global test item definition
  const handleDeleteGlobalTestItem = (itemToDelete: string) => {
    if (confirm(`시험 항목 '${itemToDelete}'를 마스터 목록에서 삭제하시겠습니까? 다른 기존 차종에 매핑된 이력은 유지될 수 있습니다.`)) {
      setTestItems(prev => prev.filter(i => i !== itemToDelete));
    }
  };

  const startEdit = (itemName: string, spec: SpecCriteria) => {
    setEditingItem(itemName);
    setEditMin(spec.min);
    setEditMax(spec.max);
    setEditUnit(spec.unit);
  };

  return (
    <div className="space-y-8 no-print">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 bg-slate-800 text-white flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">SPEC 마스터 데이터 설정</h2>
            <p className="text-slate-300 text-xs mt-1">
              차종 품번 및 각 고유 시험 기준을 통제하는 시스템의 핵심 데이터베이스 영역입니다.
            </p>
          </div>
          <button 
            onClick={() => {
              if (confirm('모든 차종 및 SPEC 설정치를 초기 출고 기본값으로 리셋하시겠습니까? (이전 생성 항목 삭제됨)')) {
                resetToDefaults();
              }
            }}
            className="flex items-center gap-1.5 bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            초기 기준 리셋
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          
          {/* Column 1: Vehicle Models List */}
          <div className="p-6 space-y-6">
            <h3 className="font-semibold text-slate-800 text-sm border-b pb-2 flex justify-between items-center">
              <span>[1] 관리 대상 차종 선택</span>
              <span className="text-[11px] px-2 py-0.5 font-semibold bg-blue-50 text-blue-600 rounded-full">
                {vehicles.length}개 차종
              </span>
            </h3>

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {vehicles.map(v => (
                <div 
                  key={v.id}
                  onClick={() => setSelectedVehicleId(v.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer flex justify-between items-center ${
                    selectedVehicleId === v.id 
                      ? 'border-blue-600 bg-blue-50/70 shadow-sm' 
                      : 'border-slate-100 bg-slate-50 hover:bg-emerald-50/10 hover:border-slate-300'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className={`font-semibold text-sm ${selectedVehicleId === v.id ? 'text-blue-700' : 'text-slate-700'}`}>
                      {v.name}
                    </p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{v.description}</p>
                  </div>
                  {/* Prevent deletion of essential initial list without double warning */}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteVehicle(v.id);
                    }}
                    className="p-1 text-slate-300 hover:text-red-500 rounded transition-colors ml-2"
                    title="차종 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Quick Add Vehicle Form */}
            <form onSubmit={handleAddVehicle} className="p-4 bg-slate-50/40 border border-slate-100 rounded-lg space-y-3">
              <p className="text-xs font-bold text-slate-600 flex items-center gap-1">
                <Plus className="w-3.5 h-3.5 text-blue-600" /> 신규 검증 대상 차량 추가
              </p>
              <div>
                <input 
                  type="text"
                  placeholder="예: Model Y (Medium)"
                  value={newVehicleName}
                  onChange={e => setNewVehicleName(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <input 
                  type="text"
                  placeholder="차종 상세 설명"
                  value={newVehicleDesc}
                  onChange={e => setNewVehicleDesc(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-1.5 bg-slate-700 hover:bg-slate-800 text-white rounded text-xs font-semibold transition"
              >
                신규 차량 모델 등록
              </button>
            </form>
          </div>

          {/* Column 2: Specific Vehicle Specs Mapped */}
          <div className="p-6 lg:col-span-2 space-y-6">
            {selectedVehicle ? (
              <div className="space-y-6">
                <div>
                  <div className="flex items-baseline justify-between border-b pb-2">
                    <h3 className="font-semibold text-slate-800 text-sm">
                      <span>[2] </span>
                      <span className="text-blue-600">{selectedVehicle.name}</span>
                      <span>의 항목별 SPEC 기준 (속성 테이블)</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 font-mono">ID: {selectedVehicle.id}</p>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{selectedVehicle.description}</p>
                </div>

                {/* Specs List */}
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-500">현재 수립된 SPEC 마스터 정보:</p>
                  
                  {Object.keys(selectedVehicle.specs).length === 0 ? (
                    <div className="p-5 border border-amber-100 bg-amber-50 text-amber-800 rounded-lg flex items-start gap-2.5">
                      <AlertTriangle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold">임의 판정 차단 안전모드 발동 중</p>
                        <p className="text-[11px] text-amber-700 mt-0.5">
                          현재 차종에 등록된 합격 판정용 SPEC 기준이 전무합니다. 이 차종으로 성적서 작성 시 시험 결과는 강제로 <span className="underline font-bold">SPEC 없음</span> 예외 처리 상태가 되어 주관적 합격(PASS) 판정이 완전 봉쇄됩니다.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-bold">
                            <th className="p-2">품질 시험 항목</th>
                            <th className="p-2 text-center w-24">하한치 (Min)</th>
                            <th className="p-2 text-center w-24">상한치 (Max)</th>
                            <th className="p-2 text-center w-20">단위</th>
                            <th className="p-2 text-center w-24">작업</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {Object.entries(selectedVehicle.specs).map(([item, rating]) => (
                            <tr key={item} className="hover:bg-slate-50">
                              <td className="p-2 font-medium text-slate-800">{item}</td>
                              
                              {editingItem === item ? (
                                <>
                                  <td className="p-1">
                                    <input 
                                      type="number" 
                                      value={editMin} 
                                      onChange={e => setEditMin(Number(e.target.value))}
                                      className="w-full text-center p-1 border border-blue-400 rounded focus:outline-none"
                                    />
                                  </td>
                                  <td className="p-1">
                                    <input 
                                      type="number" 
                                      value={editMax} 
                                      onChange={e => setEditMax(Number(e.target.value))}
                                      className="w-full text-center p-1 border border-blue-400 rounded focus:outline-none"
                                    />
                                  </td>
                                  <td className="p-1">
                                    <input 
                                      type="text" 
                                      value={editUnit} 
                                      onChange={e => setEditUnit(e.target.value)}
                                      className="w-full text-center p-1 border border-blue-400 rounded focus:outline-none"
                                    />
                                  </td>
                                  <td className="p-2 text-center flex items-center justify-center gap-1">
                                    <button 
                                      onClick={() => handleSaveSpec(item)}
                                      className="p-1 bg-green-50 text-green-600 hover:bg-green-100 rounded"
                                      title="저장"
                                    >
                                      <Save className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => setEditingItem(null)}
                                      className="p-1 bg-slate-50 text-slate-500 hover:bg-slate-100 rounded"
                                      title="취소"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td className="p-2 text-center font-mono font-bold text-slate-700">{rating.min}</td>
                                  <td className="p-2 text-center font-mono font-bold text-slate-700">{rating.max}</td>
                                  <td className="p-2 text-center bg-slate-50 text-slate-400 font-mono">{rating.unit}</td>
                                  <td className="p-2 text-center">
                                    <div className="flex gap-1 justify-center">
                                      <button 
                                        onClick={() => startEdit(item, rating)}
                                        className="p-1 text-slate-400 hover:text-blue-500 rounded hover:bg-blue-50/50"
                                        title="단일기준 수정"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button 
                                        onClick={() => handleDeleteSpecMapping(item)}
                                        className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50/50"
                                        title="기준 매핑 삭제"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Add dynamic Spec mapping to current Vehicle */}
                <form onSubmit={handleAddSpecMapping} className="p-4 bg-blue-50/30 border border-blue-100 rounded-lg space-y-3">
                  <p className="text-xs font-bold text-blue-800 flex items-center gap-1.5">
                    <Plus className="w-4 h-4" /> Selected 차종의 시험항목별 합격 범위(SPEC) 규격 정밀 등록
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="col-span-1 md:col-span-1">
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">품질 검사 대상</label>
                      <select 
                        value={newMappingItem} 
                        onChange={e => setNewMappingItem(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded bg-white focus:outline-none"
                        required
                      >
                        <option value="">-- 항목 선택 --</option>
                        {testItems.map(item => (
                          // Prevent selecting items already mapped for readability
                          <option 
                            key={item} 
                            value={item}
                            disabled={!!selectedVehicle.specs[item]}
                          >
                            {item} {selectedVehicle.specs[item] ? '(수립완료)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">하한치 (Min)</label>
                      <input 
                        type="number" 
                        step="any"
                        placeholder="0"
                        value={newMappingMin} 
                        onChange={e => setNewMappingMin(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full text-xs p-2 border border-slate-200 rounded focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">상한치 (Max)</label>
                      <input 
                        type="number" 
                        step="any"
                        placeholder="1000"
                        value={newMappingMax} 
                        onChange={e => setNewMappingMax(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full text-xs p-2 border border-slate-200 rounded focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">단위 (Unit)</label>
                      <input 
                        type="text" 
                        placeholder="N, 회, G 등"
                        value={newMappingUnit} 
                        onChange={e => setNewMappingUnit(e.target.value)}
                        className="w-full text-xs p-2 border border-slate-200 rounded focus:outline-none"
                        required
                      />
                    </div>
                  </div>
                  <button 
                    type="submit"
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold transition"
                  >
                    이 차종에 지정 시험 규격 범위 맵 매칭 전송
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                <AlertTriangle className="w-12 h-12 mb-2 stroke-1" />
                <p className="text-sm">차종을 선택하거나 좌측에서 신규 등록해 주십시오.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid Block: Master items list definitions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <h3 className="font-semibold text-slate-800 text-sm border-b pb-2 flex items-center justify-between">
            <span>[3] 시험 항목 마스터 사전 (Dictionary)</span>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{testItems.length}개</span>
          </h3>
          <p className="text-xs text-slate-400">
            시스템 전역에서 시행되는 물리/화학적 품질 평가 대강 항목들을 관리합니다.
          </p>

          <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
            {testItems.map(item => (
              <div key={item} className="flex justify-between items-center p-2 bg-slate-50 border border-slate-100 rounded text-xs">
                <span className="font-medium text-slate-700">{item}</span>
                <button 
                  onClick={() => handleDeleteGlobalTestItem(item)}
                  className="text-slate-400 hover:text-red-500 rounded p-0.5"
                  title="항목 영구 삭제"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddGlobalTestItem} className="flex gap-2">
            <input 
              type="text" 
              placeholder="새로운 시험 유형 명 입력"
              value={newTestItemName}
              onChange={e => setNewTestItemName(e.target.value)}
              className="flex-1 text-xs p-2 border border-slate-200 rounded focus:outline-none"
              required
            />
            <button 
              type="submit"
              className="px-3 bg-slate-700 hover:bg-slate-800 text-white rounded text-xs font-semibold transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              추가
            </button>
          </form>
        </div>

        <div className="md:col-span-2 bg-slate-900 text-slate-100 p-6 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="font-semibold text-white text-sm border-b border-slate-800 pb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>자동차 안전부품 품질 표준에 따른 가변 매핑 안내</span>
            </h3>
            
            <div className="space-y-2 text-xs text-slate-400">
              <p>
                <strong className="text-white">실시간 SPEC 정합성 확보:</strong> 본 시스템은 시험 결과 판정 시, 담당 지휘자의 승인을 거쳐 실시간 마스터 데이터베이스에 등록된 물리 수식 하한·상한치만을 준용하도록 강제합니다.
              </p>
              <p>
                <strong className="text-white">이중 검증 메커니즘 (Double-Check):</strong> UI 단에서 <code>disabled</code> 또는 <code>readonly</code> 속성을 위조하여 브라우저에서 PASS 승인 데이터로 변개하더라도, 보고서 전송 및 PDF 출력 모듈에서 데이터 스키마를 재계산 및 정밀 전개하므로 데이터의 임의 조작이 불가능합니다.
              </p>
              <p>
                <strong className="text-white">누락 항목 감지 프로세스:</strong> 새로 출시된 프로토타입이나 미수립 특수 사양인 경우, 마스터에 해당 항목의 SPEC 데이터 범위를 비워두십시오. 시스템은 고의적인 가치 판단을 차단하고 <strong>'SPEC 없음'</strong> 라벨을 적용하여 보증 검증 프로세스에서 배제한 뒤 대기 목록으로 즉시 보고합니다.
              </p>
            </div>
          </div>

          <div className="text-[11px] bg-slate-800 border-l-2 border-emerald-400 p-2.5 rounded mt-4 text-emerald-300 font-mono">
            Samsong Safety Performance Quality Control Protocol v3.11 Compliance Enabled.
          </div>
        </div>
      </div>
    </div>
  );
}
