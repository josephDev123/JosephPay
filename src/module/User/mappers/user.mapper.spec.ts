import { mapUserProfile } from './user.mapper.js';

describe('mapUserProfile', () => {
  it('maps ledger account numbers from wallet balances', () => {
    const createdAt = new Date('2026-12-10T12:00:00.000Z');

    const result = mapUserProfile({
      id: 'user-1',
      email: 'user@example.com',
      firstName: 'Test',
      lastName: 'User',
      middleName: 'M',
      emailVerifiedAt: createdAt,
      createdAt,
      updatedAt: createdAt,
      wallet: {
        id: 'wallet-1',
        userId: 'user-1',
        status: 'ACTIVE',
        createdAt,
        updatedAt: createdAt,
        balances: [
          {
            id: 'balance-1',
            walletId: 'wallet-1',
            ledgerAccountId: 'ledger-account-1',
            currency: 'NGN',
            balance: 125000n,
            createdAt,
            updatedAt: createdAt,
            ledgerAccount: { accountNumber: '1000000001' },
          },
        ],
      },
      kyc: null,
      profile: null,
      roles: [],
    });

    expect(result.wallets).toEqual([
      {
        id: 'balance-1',
        accountNumber: '1000000001',
        currency: 'NGN',
        balance: '125000',
        createdAt,
        updatedAt: createdAt,
      },
    ]);
  });
});
