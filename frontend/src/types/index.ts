// ─── Golden Records ───────────────────────────────────────────────────────────

export interface GoldenRecordSummary {
  id: string;
  sourceDealershipId: string;
  sourceDealerGroupId: string | null;
  dealerGroupName: string | null;
  dealershipLegalName: string;
  currentVersion: number;
  recordStatus: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  firstSeenAt: string;
  lastProcessedAt: string | null;
  lastChangedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// Full record includes JSONB payload
export interface GoldenRecord extends GoldenRecordSummary {
  payload: GoldenPayload;
}

// ─── Payload structure (matches mdm_gold snapshot builder output) ─────────────

export interface GoldenPayload {
  dealership: PayloadDealership;
  dealer_group: PayloadDealerGroup | null;
  rooftops: {
    VEHICLE_SALES?: PayloadRooftop;
    VEHICLE_SERVICE?: PayloadRooftop;
    PARTS_WAREHOUSE?: PayloadRooftop;
  };
  contacts: Record<string, PayloadContact>;   // key = role (DEALER_PRINCIPAL, etc.)
  oem_relationships: PayloadOemRelationship[];
  addresses: PayloadAddress[];
  licenses: PayloadLicense[];
  bank_accounts: PayloadBankAccount[];
}

export interface PayloadDealership {
  legal_name: string;
  dba_name: string | null;
  primary_phone: string | null;
  website: string | null;
  primary_email: string | null;
  status: string;
}

export interface PayloadDealerGroup {
  name: string;
  region: string | null;
  website: string | null;
  primary_phone: string | null;
  primary_email: string | null;
}

export interface PayloadRooftop {
  rooftop_type: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  status: string;
  // sales-specific
  franchises?: string[];
  new_vehicle_capacity?: number | null;
  used_vehicle_capacity?: number | null;
  // service-specific
  service_bays?: number | null;
  loaner_vehicles?: number | null;
  // parts-specific
  warehouse_sq_ft?: number | null;
  parts_manager?: string | null;
}

export interface PayloadContact {
  role: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  title: string | null;
  is_primary: boolean;
}

export interface PayloadOemRelationship {
  oem_brand: string;
  franchise_code: string | null;
  relationship_type: string;
  status: string;
  contract_start_date: string | null;
  contract_end_date: string | null;
}

export interface PayloadAddress {
  address_type: string;
  street1: string;
  street2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_primary: boolean;
}

export interface PayloadLicense {
  license_type: string;
  license_number: string;
  issuing_authority: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  status: string;
}

export interface PayloadBankAccount {
  account_type: string;
  bank_name: string;
  account_number_last4: string;  // last 4 digits only; routing_number excluded
  is_primary: boolean;
}

// ─── Golden Record Versions ───────────────────────────────────────────────────

export interface GoldenRecordVersion {
  id: string;
  goldenRecordId: string;
  version: number;
  snapshot: GoldenPayload;
  processingRunId: string | null;
  createdAt: string;
}

// ─── Golden Record Audits ─────────────────────────────────────────────────────

export type ChangeType = 'ADDED' | 'REMOVED' | 'CHANGED';

export interface GoldenRecordAudit {
  id: string;
  goldenRecordId: string;
  version: number;
  fieldPath: string;
  oldValue: unknown;
  newValue: unknown;
  changeType: ChangeType;
  processingRunId: string | null;
  createdAt: string;
}

// ─── Processing Runs ──────────────────────────────────────────────────────────

export type ProcessingRunStatus = 'RUNNING' | 'COMPLETED' | 'FAILED';

export interface ProcessingRun {
  id: string;
  triggeredBy: string;
  status: ProcessingRunStatus;
  startedAt: string;
  completedAt: string | null;
  totalProcessed: number;
  totalCreated: number;
  totalUpdated: number;
  totalUnchanged: number;
  totalErrors: number;
  errorDetails: unknown | null;
}

export interface AffectedRecord {
  goldenRecordId: string;
  version: number;
  createdAt: string;
  goldenRecord: {
    dealershipLegalName: string;
    dealerGroupName: string | null;
    sourceDealershipId: string;
  };
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export interface GoldenRecordStats {
  total: number;
  active: number;
  changedLast24h: number;
}
