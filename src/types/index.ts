export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

export interface Roommate {
  id: string;
  name: string;
  created_at: string;
  upi_id?: string | null;
}

export interface Group {
  id: string;
  name: string;
  member_ids: string[];
  created_at: string;
  updated_at?: string;
}


export interface Expense {
  id: string;
  date: string;
  payer_id: string;
  amount: number;
  description: string;
  participants: string[] | null; // null means all roommates, otherwise specific IDs
  created_at: string;
  updated_at: string;
}

export interface ExpenseWithPayer extends Expense {
  payer_name: string;
  participant_names?: string[]; // Names of participants for display
}

export interface RoommateBalance {
  roommate_id: string;
  roommate_name: string;
  total_paid: number;
  total_owed: number;
  balance: number;
}

export interface Settlement {
  from_id: string;
  from_name: string;
  to_id: string;
  to_name: string;
  amount: number;
}

export interface ExpenseParticipant {
  expense_id: string;
  roommate_id: string;
}
