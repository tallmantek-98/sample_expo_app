// Mock API service layer
// In a real app, this would make actual HTTP requests

export interface TransferRequest {
  recipientAccount: string;
  amount: number;
  description: string;
  pin?: string;
}

export interface TransferResponse {
  success: boolean;
  transactionId: string;
  reference: string;
  message?: string;
}

export class ApiService {
  static async transferMoney(request: TransferRequest): Promise<TransferResponse> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock validation
    if (request.amount <= 0) {
      return {
        success: false,
        transactionId: '',
        reference: '',
        message: 'Amount must be greater than 0',
      };
    }

    if (request.amount > 100000) {
      return {
        success: false,
        transactionId: '',
        reference: '',
        message: 'Amount exceeds daily limit',
      };
    }

    return {
      success: true,
      transactionId: `TXN${Date.now()}`,
      reference: `REF${Date.now()}`,
      message: 'Transfer successful',
    };
  }

  static async validateAccount(accountNumber: string): Promise<{ valid: boolean; name?: string }> {
    await new Promise(resolve => setTimeout(resolve, 800));

    // Mock validation - in real app, this would check with bank API
    const mockAccounts: Record<string, string> = {
      '1234567890': 'John Doe',
      '0987654321': 'Jane Smith',
      '5555555555': 'Mike Johnson',
    };

    return {
      valid: accountNumber in mockAccounts,
      name: mockAccounts[accountNumber],
    };
  }

  static async processQRPayment(qrData: string, amount: number): Promise<TransferResponse> {
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Parse QR data (in real app, this would be more sophisticated)
    const accountMatch = qrData.match(/account:(\d+)/);
    if (!accountMatch) {
      return {
        success: false,
        transactionId: '',
        reference: '',
        message: 'Invalid QR code format',
      };
    }

    return {
      success: true,
      transactionId: `TXN${Date.now()}`,
      reference: `QR${Date.now()}`,
      message: 'Payment processed successfully',
    };
  }
}

