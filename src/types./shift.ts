import type { BranchId } from "./employee";
export interface ShortBreak {
  start: string; // HH:mm
  end: string;   // HH:mm
  minutes: 15;
}
export interface Shift {
  id: string;
  employeeId: string;
  branchId: BranchId;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  lunchStart: string; // HH:mm
  lunchEnd: string;   // HH:mm
  shortBreaks: ShortBreak[];
  notes?: string;
}