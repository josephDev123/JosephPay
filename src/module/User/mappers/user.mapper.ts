import type {
  Kyc,
  LedgerAccount,
  Wallet,
  WalletBalance,
} from '../../../lib/prisma/generated/client.js';
import type { SupportedCurrency } from '../../../shared/constants/currencies.js';
import {
  mapProfile,
  type ProfileRecord,
  type ProfileView,
} from '../../Profile/mappers/profile.mapper.js';

export interface WalletView {
  id: string;
  accountNumber: string;
  currency: SupportedCurrency;
  balance: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface KycView {
  id: string;
  userId: string;
  status: Kyc['status'];
  reviewNote: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;

  documentType: Kyc['documentType'];
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  dateOfBirth?: Date | null;
  nationality?: string | null;
  documentNumber?: string | null;
  documentIssueDate?: Date | null;
  documentExpiryDate?: Date | null;
  provider?: Kyc['provider'] | null;
  providerReference?: string | null;
}

export interface RoleItemView {
  id: string;
  roleId: string;
  roleName?: string;
  roleCode?: string;
  permissions?: string[];
  assignedBy?: string | null;
  assignedAt: Date;
  expiresAt: Date | null;
}

export interface UserView {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  middleName: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfileView extends UserView {
  wallets: WalletView[];
  kyc: KycView | null;
  profile: ProfileView | null;
  roles: RoleItemView[];
}

export function mapWallet(
  wallet: WalletBalance & {
    ledgerAccount: Pick<LedgerAccount, 'accountNumber'>;
  },
): WalletView {
  return {
    id: wallet.id,
    accountNumber: wallet.ledgerAccount.accountNumber as string,
    currency: wallet.currency as SupportedCurrency,
    balance: wallet.balance.toString(),
    createdAt: wallet.createdAt,
    updatedAt: wallet.updatedAt,
  };
}

export function mapKyc(kyc: Kyc | null): KycView | null {
  if (!kyc) {
    return null;
  }

  return {
    id: kyc.id,
    userId: kyc.userId,
    status: kyc.status,
    documentType: kyc.documentType,
    reviewNote: kyc.reviewNote,
    reviewedAt: kyc.reviewedAt,
    createdAt: kyc.createdAt,
    updatedAt: kyc.updatedAt,
    firstName: kyc.firstName,
    lastName: kyc.lastName,
    dateOfBirth: kyc.dateOfBirth,
    documentExpiryDate: kyc.documentExpiryDate,
    documentIssueDate: kyc.documentIssueDate,
    documentNumber: kyc.documentNumber,
    middleName: kyc.middleName,
    nationality: kyc.nationality,
    provider: kyc.provider,
    providerReference: kyc.providerReference,
  };
}

export type UserRecord = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  middleName: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type UserRoleItem = {
  id: string;
  roleId: string;
  roleName?: string;
  roleCode?: string;
  assignedBy?: string | null;
  assignedAt: Date;
  expiresAt?: Date | null;
  role?: {
    name?: string;
    code?: string;
    permissions?: {
      permission?: {
        code?: string;
      } | null;
    }[];
  } | null;
};

export type UserWithRelations = UserRecord & {
  wallet:
    | (Wallet & {
        balances: (WalletBalance & {
          ledgerAccount: Pick<LedgerAccount, 'accountNumber'>;
        })[];
      })
    | null;
  kyc: Kyc | null;
  profile?: ProfileRecord | null;
  userRole?: UserRoleItem[];
  roles?: UserRoleItem[];
};

export function mapUserProfile(user: UserWithRelations): UserProfileView {
  const rolesList: RoleItemView[] = (user.userRole || user.roles || []).map(
    (ur) => ({
      id: ur.id,
      roleId: ur.roleId,
      roleName: ur.roleName ?? ur.role?.name,
      roleCode: ur.roleCode ?? ur.role?.code,
      permissions:
        ur.role?.permissions
          ?.map((rp) => rp.permission?.code)
          .filter((code): code is string => Boolean(code)) ?? [],
      assignedBy: ur.assignedBy ?? null,
      assignedAt: ur.assignedAt,
      expiresAt: ur.expiresAt ?? null,
    }),
  );

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    middleName: user.middleName,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    wallets: user.wallet?.balances.map(mapWallet) ?? [],
    kyc: mapKyc(user.kyc),
    profile: mapProfile(user.profile ?? null),
    roles: rolesList,
  };
}
