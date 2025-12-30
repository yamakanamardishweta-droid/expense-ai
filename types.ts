export enum ExpenseCategory {
  Travel = "Travel",
  OfficeSupplies = "Office Supplies",
  Software = "Software",
  Utilities = "Utilities",
  Meals = "Meals",
  Inventory = "Inventory",
  Legal = "Legal",
  Marketing = "Marketing",
  Uncategorized = "Uncategorized"
}

export interface LineItem {
  description: string;
  quantity?: number;
  unit_price?: number;
  total: number;
}

export interface ExpenseData {
  id: string;
  vendor_name: string;
  date: string;
  total_amount: number;
  currency: string;
  tax_amount: number | null;
  line_items: LineItem[];
  category: ExpenseCategory;
  anomalies: string[];
  spending_insight: string;
  timestamp: number;
}

export interface AnalysisState {
  status: 'idle' | 'uploading' | 'analyzing' | 'complete' | 'error' | 'history';
  data: ExpenseData | null;
  error: string | null;
  file: File | null;
  previewUrl: string | null;
  history: ExpenseData[];
}