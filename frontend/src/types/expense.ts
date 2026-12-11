export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Makanan'
  | 'Transportasi'
  | 'Kos'
  | 'Tagihan'
  | 'Belanja'
  | 'Pendidikan'
  | 'Lainnya'
  // Income categories
  | 'Keluarga'
  | 'Freelance'
  | 'Gaji';

// Lampiran struk/bukti transaksi.
// Sumbernya bisa dari kamera (expo-camera) atau file di perangkat (expo-document-picker).
export type ReceiptSource = 'camera' | 'document';

export type ReceiptAttachment = {
  uri: string;
  name: string;
  mimeType?: string;
  size?: number; // bytes
  source: ReceiptSource;
  attachedAt: string;
};

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
  title?: string; // backwards compatibility with legacy components
  category: string;
  createdAt: string;
  updatedAt?: string;
  receipt?: ReceiptAttachment;
};

// Alias for compatibility
export type Expense = Transaction;

export type CreateTransactionInput = {
  type: TransactionType;
  amount: number;
  date: string;
  note: string;
  title?: string;
  category: string;
};

export type CreateExpenseInput = CreateTransactionInput;
export type UpdateTransactionInput = Partial<CreateTransactionInput>;
export type UpdateExpenseInput = UpdateTransactionInput;
