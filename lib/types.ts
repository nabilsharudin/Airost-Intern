export type Role = "member" | "treasurer" | "admin";
export type ExpenseStatus = "pending" | "approved" | "rejected";
export interface Profile {
  id: string;
  email: string;
  role: Role;
  full_name: string | null;
  onboarding_completed_at: string | null;
}
export interface Project {
  id: string;
  name: string;
  allocated_budget: number;
  current_spent: number;
  created_at: string;
  archived_at: string | null;
  archived_by: string | null;
}
export interface Expense {
  id: string; project_id: string; user_id: string; amount: number; description: string; receipt_url: string | null;
  status: ExpenseStatus; submitted_at: string; projects?: { name: string } | null; users?: { email: string } | null;
  signedReceiptUrl?: string | null;
}
