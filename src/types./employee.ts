export type ContractType = "TERMINO_FIJO" | "PRESTACION_SERVICIOS";
export type BranchId = "A" | "B";
export interface Employee {
  id: string;
  document: string;
  fullName: string;
  contractType: ContractType;
  active: boolean;
  baseBranchId: BranchId;
  hourlyRate?: number; // prestación de servicios
}