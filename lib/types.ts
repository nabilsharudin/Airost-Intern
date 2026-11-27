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
  status: ExpenseStatus; submitted_at: string; projects?: { name: string } | null; users?: { email: string; full_name?: string | null } | null;
  signedReceiptUrl?: string | null;
}
export type ProjectActivityAction = "project_created" | "project_updated" | "project_archived" | "project_restored" | "expense_submitted" | "expense_approved" | "expense_rejected";
export interface ProjectActivity {
  id: string;
  project_id: string;
  actor_id: string | null;
  action: ProjectActivityAction;
  details: Record<string, string | number | boolean | null>;
  created_at: string;
  actor?: { email: string; full_name: string | null } | null;
}
