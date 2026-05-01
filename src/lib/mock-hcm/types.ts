export interface BalanceRecord {
  employeeId: string;
  locationId: string;
  locationName: string;
  daysAvailable: number;
  corpusVersion: number;
}

export interface HcmTimeOffRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  locationId: string;
  locationName: string;
  days: number;
  startDate: string;
  endDate: string;
  status: "pending" | "approved" | "denied";
  submittedAt: string;
  /** False when mock simulates “success” without deducting balance */
  balanceAdjustedOnSubmit?: boolean;
}

export interface BatchBalancesResponse {
  employeeId: string;
  balances: BalanceRecord[];
  corpusVersion: number;
  fetchedAt: string;
}

export interface BalanceCellResponse extends BalanceRecord {
  fetchedAt: string;
}
