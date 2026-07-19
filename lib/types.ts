export type PaymentMethod =
  | "Credit Card"
  | "Debit Card"
  | "Credit/Debit Card"
  | "PayPal"
  | "Venmo"
  | "Apple Pay"
  | "Stripe"
  | "GPay"
  | "UPI"
  | "NetBanking"
  | "Razorpay"
  | "Instamojo"
  | "Paytm"
  | "Bank Transfer"
  | "Direct Debit"
  | "CashApp"
  | "Mobile Money (MoMo)"
  | "PayFast"
  | "M-Pesa"
  | "MercadoPago"
  | "Crypto Gateway"
  | "Online Gateway"
  | "International Credit Cards"
  | "Secure Portal"
  | "Direct Bank Transfer Gateway"
  | "Website Payment Gateway"
  | "Online Payment Gateway"
  | "Wire Transfer";

export type NGOCategory =
  | "Food Scarcity"
  | "Zero Waste"
  | "Inclusivity"
  | "Corporate Pollution Cleanup"
  | "Corporate Pollution Cleanup & Accountability"
  | "Pollution Cleanup"
  | "Climate Justice"
  | "Civic Action"
  | "Clean Tech"
  | "Eco-conscious"
  | "Environmental Justice"
  | "Education"
  | "Digital Empowerment"
  | "Reforestation"
  | "Clean Energy";

export interface NGO {
  id: string;
  name: string;
  country: string;
  focus: string;
  categories: NGOCategory[];
  paymentMethods: PaymentMethod[];
  siteUrl: string;
  palette: {
    ink: string;
    fill: string;
    accent: string;
  };
}

export type SubmissionStatus = "pending_approval" | "approved" | "rejected";

export interface ProofSubmission {
  id: string;
  user_id: string;
  ngo_id: string;
  proof_url: string | null;
  storage_path: string | null;
  file_name: string;
  status: SubmissionStatus;
  created_at: string;
  approved_at: string | null;
  reviewer_user_id: string | null;
  proof_deleted: boolean;
}

export interface MasterProofQueueItem {
  id: string;
  user_id: string;
  ngo_id: string;
  file_name: string;
  status: SubmissionStatus;
  created_at: string;
  storage_path: string | null;
  signedProofUrl: string | null;
  user_email?: string;
}

export interface GoodieDelivery {
  id: string;
  status: "available" | "claimed";
  created_at: string;
  month_key: string;
  donationCardUrl: string | null;
  recipeCardUrl: string | null;
}
