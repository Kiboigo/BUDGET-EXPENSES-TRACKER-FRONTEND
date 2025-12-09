// ============== USER TYPES ==============
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  currency: string;
  preferences: Record<string, any>;
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  groups?: Group[];
  recurringTransactions?: RecurringTransaction[];
  transactionTemplates?: TransactionTemplate[];
  billReminders?: BillReminder[];
  created_at?: string;
  updated_at?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  currency: string;
  preferences: Record<string, any>;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken?: string;
  isAuthenticated: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  currency?: string;
}

export interface RegisterResponse extends User {
  token?: string;
}

export type TUser = User;

export interface UserAuthenticatedState {
  user: TUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// ============== ACCOUNT TYPES ==============
export interface Account {
  id: string;
  name: string;
  type: "checking" | "savings" | "credit" | "investment" | "cash";
  balance: number;
  currency: string;
  isActive: boolean;
  created_at: string;
  updated_at?: string;
}

// ============== CATEGORY TYPES ==============
export interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
  color?: string;
  icon?: string;
  isDefault: boolean;
  created_at: string;
  updated_at?: string;
}

// ============== TRANSACTION TYPES ==============
export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  subcategory?: string;
  accountId: string;
  date: string;
  notes?: string;
  tags?: string[];
  isRecurring?: boolean;
  recurringId?: string;
  created_at: string;
  updated_at?: string;
}

// ============== TRANSACTION TEMPLATE TYPES ==============
export interface TransactionTemplate {
  id: string;
  name: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  subcategory?: string;
  accountId?: string; // Optional, can be set when using template
  notes?: string;
  tags?: string[];
  isFavorite?: boolean;
  usageCount?: number;
  created_at: string;
  updated_at?: string;
}

// ============== BILL REMINDER TYPES ==============
export interface BillReminder {
  id: string;
  name: string;
  description?: string;
  amount: number;
  dueDate: string; // ISO date string
  category: string;
  accountId?: string;
  isRecurring: boolean;
  frequency?: "weekly" | "monthly" | "quarterly" | "yearly";
  isPaid: boolean;
  paidDate?: string;
  reminderDays: number; // Days before due date to send reminder
  isActive: boolean;
  created_at: string;
  updated_at?: string;
}

// ============== BUDGET TYPES ==============
export interface Budget {
  id: string;
  name: string;
  category: string;
  amount: number;
  spent: number;
  period: "weekly" | "monthly" | "quarterly" | "yearly";
  startDate: string;
  endDate: string;
  isActive: boolean;
  created_at: string;
  updated_at?: string;
}

// ===============================================
//               UPDATED GOAL TYPES
// ===============================================

// Goal allocation: A transaction contributing to a goal
export interface GoalAllocation {
  id: string;
  goalId: string;
  transactionId: string;
  amount: number;
  created_at: string;
}

// Main Goal type
export interface Goal {
  id: string;
  name: string;
  description?: string;

  // Main target
  targetAmount: number;
  currentAmount: number;

  // For compatibility with your UI:
  // UI uses goal.deadline
  // Backend uses targetDate
  targetDate?: string | null;
  deadline?: string | null; // alias for frontend UI use

  category?: string;

  // UI field: color for display
  color?: string;

  isCompleted: boolean;
  created_at: string;
  updated_at?: string;
}

// ============== FINANCIAL SUMMARY (SavingsCard Needs This) ==============
export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  totalBalance: number;
  totalAccounts: number;
}

// ============== RECURRING TRANSACTION TYPES ==============
export interface RecurringTransaction {
  id: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  frequency:
    | "weekly"
    | "biweekly"
    | "monthly"
    | "quarterly"
    | "yearly";
  nextDueDate: string;
  accountId: string;
  isActive: boolean;
  created_at: string;
  updated_at?: string;
}

// ============== GROUP TYPES ==============
export interface Group {
  id: string;
  name: string;
  description?: string;
  members: GroupMember[];
  budgets: Budget[];
  totalBudget?: number;
  isActive: boolean;
  created_at: string;
  updated_at?: string;
}

export interface GroupMember {
  userId: string;
  role: "admin" | "member";
  joined_at: string;
}

// ============== EVENT, REGISTRATION, PAYMENT, FEEDBACK TYPES ==============
// (unchanged from your file, included below)

export interface Event {
  event_id: number;
  event_name: string;
  event_date: string;
  event_location: string;
  event_description: string;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface CreateEvent {
  event_name: string;
  event_date: string;
  event_location: string;
  event_description: string;
  created_by: number;
}

export interface UpdateEvent {
  event_name?: string;
  event_date?: string;
  event_location?: string;
  event_description?: string;
}

// Registration
export interface Registration {
  registration_id: number;
  registration_date: string;
  payment_status: "pending" | "completed" | "failed";
  payment_amount: number;
  created_at: string;
  updated_at: string;
  event_id: number;
  user_id: number;
}

export interface CreateRegistration {
  registration_date: string;
  payment_status: "pending" | "completed" | "failed";
  payment_amount: number;
  event_id: number;
  user_id: number;
}

export interface UpdateRegistration {
  registration_date?: string;
  payment_status?: "pending" | "completed" | "failed";
  payment_amount?: number;
}

// Payment
export interface Payment {
  payment_id: number;
  payment_date: string;
  payment_status: "pending" | "completed" | "failed";
  amount: number;
  payment_method: string;
  created_at: string;
  updated_at: string;
  registration_id: number;
}

export interface CreatePayment {
  payment_date: string;
  payment_status: "pending" | "completed" | "failed";
  amount: number;
  payment_method: string;
  registration_id: number;
}

export interface UpdatePayment {
  payment_date?: string;
  payment_status?: "pending" | "completed" | "failed";
  amount?: number;
  payment_method?: string;
}

// Feedback
export interface Feedback {
  feedback_id: number;
  rating: number;
  comments: string;
  created_at: string;
  updated_at: string;
  user_id: number;
  event_id: number;
}

export interface CreateFeedback {
  rating: number;
  comments: string;
  user_id: number;
  event_id: number;
}

export interface UpdateFeedback {
  rating?: number;
  comments?: string;
}

// Combined View Types
export interface EventWithDetails extends Event {
  registrations?: Registration[];
  feedbacks?: Feedback[];
  creator?: TUser;
}

export interface RegistrationWithDetails extends Registration {
  event?: Event;
  user?: TUser;
  payment?: Payment;
}

export interface UserWithEvents extends TUser {
  created_events?: Event[];
  registrations?: Registration[];
  feedbacks?: Feedback[];
}
