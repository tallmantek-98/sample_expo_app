import React, { createContext, useContext, useState, useEffect } from 'react';

export type TransactionType = 'sent' | 'received' | 'payment' | 'deposit';
export type TransactionStatus = 'pending' | 'completed' | 'failed';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  recipient?: string;
  description: string;
  status: TransactionStatus;
  date: Date;
  reference: string;
}

interface TransactionContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date' | 'reference'>) => Promise<Transaction>;
  getTransactions: (filters?: { type?: TransactionType; status?: TransactionStatus }) => Transaction[];
  isLoading: boolean;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export function TransactionProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Mock initial transactions
    const mockTransactions: Transaction[] = [
      {
        id: '1',
        type: 'received',
        amount: 50000,
        currency: 'NGN',
        recipient: 'Jane Smith',
        description: 'Payment for services',
        status: 'completed',
        date: new Date(Date.now() - 86400000), // Yesterday
        reference: 'TXN001',
      },
      {
        id: '2',
        type: 'sent',
        amount: 15000,
        currency: 'NGN',
        recipient: 'Mike Johnson',
        description: 'Transfer to friend',
        status: 'completed',
        date: new Date(Date.now() - 172800000), // 2 days ago
        reference: 'TXN002',
      },
      {
        id: '3',
        type: 'payment',
        amount: 5000,
        currency: 'NGN',
        description: 'QR Code Payment - Coffee Shop',
        status: 'completed',
        date: new Date(Date.now() - 259200000), // 3 days ago
        reference: 'TXN003',
      },
      {
        id: '4',
        type: 'deposit',
        amount: 100000,
        currency: 'NGN',
        description: 'Bank deposit',
        status: 'completed',
        date: new Date(Date.now() - 345600000), // 4 days ago
        reference: 'TXN004',
      },
    ];
    setTransactions(mockTransactions);
    setIsLoading(false);
  }, []);

  const addTransaction = async (
    transactionData: Omit<Transaction, 'id' | 'date' | 'reference'>
  ): Promise<Transaction> => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: Date.now().toString(),
      date: new Date(),
      reference: `TXN${Date.now()}`,
    };

    setTransactions(prev => [newTransaction, ...prev]);
    return newTransaction;
  };

  const getTransactions = (filters?: { type?: TransactionType; status?: TransactionStatus }) => {
    if (!filters) return transactions;
    
    return transactions.filter(txn => {
      if (filters.type && txn.type !== filters.type) return false;
      if (filters.status && txn.status !== filters.status) return false;
      return true;
    });
  };

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        addTransaction,
        getTransactions,
        isLoading,
      }}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);
  if (context === undefined) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return context;
}

