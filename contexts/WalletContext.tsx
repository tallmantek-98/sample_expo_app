import React, { createContext, useContext, useState, useEffect } from 'react';

interface Wallet {
  balance: number;
  currency: string;
  accountNumber: string;
  bankName: string;
}

interface WalletContextType {
  wallet: Wallet;
  updateBalance: (amount: number) => void;
  isLoading: boolean;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [wallet, setWallet] = useState<Wallet>({
    balance: 0,
    currency: 'NGN',
    accountNumber: '0123456789',
    bankName: 'Interswitch Bank',
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading wallet data
    setTimeout(() => {
      setWallet({
        balance: 125000.50,
        currency: 'NGN',
        accountNumber: '0123456789',
        bankName: 'Interswitch Bank',
      });
      setIsLoading(false);
    }, 500);
  }, []);

  const updateBalance = (amount: number) => {
    setWallet(prev => ({
      ...prev,
      balance: prev.balance + amount,
    }));
  };

  return (
    <WalletContext.Provider
      value={{
        wallet,
        updateBalance,
        isLoading,
      }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}

