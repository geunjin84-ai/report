export interface SpecCriteria {
  min: number;
  max: number;
  unit: string;
}

export interface SpecMap {
  [testItemName: string]: SpecCriteria;
}

export interface VehicleMaster {
  id: string;
  name: string;
  description: string;
  specs: SpecMap;
}

export interface MeasurementRow {
  no: number;
  conditionName: string; // e.g. "1500" PWM, or custom sequence
  val1: number | null;   // Condition 1 measurement
  val2: number | null;   // Condition 2 measurement
  val3: number | null;   // Condition 3 measurement
}

export interface SavedReport {
  id: string;
  reportNo: string;
  testDate: string;
  testHouse: string;
  testRoom: string;
  partNumber: string;
  lotNo: string;
  requesterDept: string;
  partName: string;
  manufacturer: string;
  purpose: string;
  requestDate: string;
  vehicleName: string;
  vehicleId?: string;
  testItem: string;
  testOperator: string;
  
  // High fidelity textual records
  testPurposeDesc: string; // Paragraph 1
  testEquipmentName: string; // Paragraph 2
  testMethodDesc: string; // Bottom details: Method & conditions
  testMethodConditionsDesc: string; // Method right constraints
  testSpecsDesc: string; // Specs reference (e.g. -.VW LAH DUM 857 T V6...)
  
  // Multi-column active specifications limit definitions
  specLimit1: { min: number; max: number; unit: string } | null;
  specLimit2: { min: number; max: number; unit: string } | null;
  specLimit3: { min: number; max: number; unit: string } | null;

  // Measurement headers
  conditionHeader1: string; // e.g. "GEAR A/B/C FD0205-HT"
  conditionHeader2: string; // e.g. "GEAR A POM, GEAR B/C FD0205-HT"
  conditionHeader3: string; // e.g. "GEAR A/B POM, GEAR C FD0205-HT"
  
  // Measurements
  measurements: MeasurementRow[];
  
  // Visual attachments
  mountImage1: string | null; // Mounting view 1
  mountImage2: string | null; // Mounting view 2
  attachmentImage1: string | null; // Drawings 1
  attachmentImage2: string | null; // Drawings 2
  conditionSampleImage1: string | null; // Condition analysis 1
  conditionSampleImage2: string | null; // Condition analysis 2
  conditionSampleImage3: string | null; // Condition analysis 3

  // E-Signatures
  signatureCharge: string | null; // base64
  signatureChecked: string | null; // base64
  signatureApproved: string | null; // base64

  // Overall metadata
  overallStatus: 'PASS' | 'FAIL' | 'NOSPEC' | 'PENDING';
}
