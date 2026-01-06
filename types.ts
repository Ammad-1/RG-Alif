export enum PaymentType {
  DOWN_PAYMENT = 'Down Payment',
  INSTALLMENT = 'Installment',
  FULL_PAYMENT = 'Full Payment',
  OTHER = 'Other'
}

export enum PaymentMethod {
  CASH = 'Cash',
  BANK_TRANSFER = 'Bank Transfer',
  CREDIT_CARD = 'Credit Card',
  CHECK = 'Check'
}

export interface ReceiptData {
  id: string;
  timestamp: number;
  receiptNumber: string;
  date: string;

  // Customer Details
  customerName: string;
  customerCNIC?: string;
  customerPhone?: string;
  customerAddress?: string;

  // Product/Asset Details
  productDescription?: string;
  assetModel?: string;

  // Financial Details
  amount: number;
  currency: string;
  totalFinancedAmount?: number;
  balanceRemaining?: number;

  // Payment Details
  paymentType: PaymentType;
  paymentMethod: PaymentMethod;
  bankReference?: string;
  transactionId?: string;

  // Installment Details
  installmentNumber?: number;
  totalInstallments?: number;
  installmentDueDate?: string;

  // Other
  description: string;
  receivedBy: string;
}