import type { BranchId } from "./employee";
export interface BranchStatusToday {
  branchId: BranchId;
  assignedCount: number;
  minimumRequired: number;
  isCovered: boolean;
  missingCount: number;
}