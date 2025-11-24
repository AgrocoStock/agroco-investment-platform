
export interface User {
  id: number;
  name: string;
  email: string;
  mainBalance: number;
  profitBalance: number;
  createdAt: string;
  role?: 'user' | 'admin';
  affiliateCode?: string;
  referralEarnings?: number;
}

export interface Investment {
  id: number;
  userId: number;
  plan: string;
  planName: string;
  amount: number;
  status: 'active' | 'completed';
  createdAt: string;
  currentReturn: number;
  daysActive: number;
  dailyRate: number;
}

export interface Transaction {
  id: number;
  userId: number;
  userName?: string; // Added for admin view
  type: 'deposit' | 'withdrawal' | 'investment' | 'profit' | 'escrow_debit' | 'escrow_credit' | 'referral_bonus';
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'rejected';
  createdAt: string;
  description: string;
  method?: string;
  address?: string;
}

export interface Plan {
  id: string;
  name: string;
  minAmount: number;
  maxAmount?: number;
  dailyRate: string;
  dailyRateNum: number;
  description: string;
  features: string[];
  recommended?: boolean;
}

export interface DashboardStats {
  mainBalance: number;
  profitBalance: number;
  totalInvested: number;
  totalProfit: number;
  totalDeposits: number;
  activeInvestments: number;
  totalBalance: number;
  referralEarnings: number;
}

export interface WaitlistEntry {
  email: string;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalInvested: number;
  totalDeposits: number;
  pendingWithdrawals: number;
  pendingWithdrawalsAmount: number;
  totalWaitlist: number;
}

// Marketplace Types

export interface Business {
  id: number;
  userId: number;
  name: string;
  description: string;
  category: string;
  verified: boolean;
  joinedAt: string;
  ownerIdImage?: string; // Security: URL/Path to ID
  businessImage?: string; // Security: URL/Path to Business Photo
}

export interface Product {
  id: number;
  businessId: number;
  sellerName: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category: string;
  createdAt: string;
}

export interface EscrowOrder {
  id: number;
  buyerId: number;
  sellerId: number;
  productId: number;
  productName: string;
  amount: number; // Total amount paid by buyer
  fee: number; // 1% Ecosystem fee
  netAmount: number; // Amount seller receives
  currency: 'AGC'; // Agroco Coin
  // Updated statuses for a complete lifecycle
  status: 'pending_fulfillment' | 'fulfilled' | 'completed' | 'disputed' | 'cancelled';
  verificationStatus: 'unverified' | 'verified';
  fulfillmentDetails?: string; // Tracking number or service note
  disputeReason?: string;
  createdAt: string;
  updatedAt: string;
}
