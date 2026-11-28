import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { KycStatus } from '../lib/prisma/generated/enums.js';
import { SUPPORTED_CURRENCIES } from '../shared/constants/currencies.js';

const PROFILE_GENDERS = [
  'MALE',
  'FEMALE',
  'OTHER',
  'PREFER_NOT_TO_SAY',
] as const;

export class ProfileDto {
  @ApiProperty({
    example: 'c2d1f7f5-7f87-45ed-86d1-4f3f6a5c4e01',
  })
  id!: string;

  @ApiProperty({
    example: '4b0ebf08-1c4c-4a7d-8b0a-9f4d42c1f4bc',
  })
  userId!: string;

  @ApiPropertyOptional({
    example: '+2348012345678',
    nullable: true,
  })
  phoneNumber!: string | null;

  @ApiPropertyOptional({
    example: '2026-08-06T11:15:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  phoneVerifiedAt!: string | null;

  @ApiPropertyOptional({
    example: '1994-05-20',
    format: 'date',
    nullable: true,
  })
  dateOfBirth!: string | null;

  @ApiPropertyOptional({
    enum: PROFILE_GENDERS,
    example: 'PREFER_NOT_TO_SAY',
    nullable: true,
  })
  gender!: (typeof PROFILE_GENDERS)[number] | null;

  @ApiPropertyOptional({
    example: 'https://cdn.example.com/avatars/user-123.png',
    nullable: true,
  })
  avatarUrl!: string | null;

  @ApiPropertyOptional({
    example: '14 Admiralty Way',
    nullable: true,
  })
  addressLine1!: string | null;

  @ApiPropertyOptional({
    example: 'Lekki Phase 1',
    nullable: true,
  })
  addressLine2!: string | null;

  @ApiPropertyOptional({
    example: 'Lagos',
    nullable: true,
  })
  city!: string | null;

  @ApiPropertyOptional({
    example: 'Lagos',
    nullable: true,
  })
  state!: string | null;

  @ApiPropertyOptional({
    example: 'NG',
    nullable: true,
  })
  country!: string | null;

  @ApiPropertyOptional({
    example: '100001',
    nullable: true,
  })
  postalCode!: string | null;

  @ApiProperty({
    example: '2026-08-06T11:00:00.000Z',
    format: 'date-time',
  })
  createdAt!: string;

  @ApiProperty({
    example: '2026-08-06T11:00:00.000Z',
    format: 'date-time',
  })
  updatedAt!: string;
}

export class UserRoleItemDto {
  @ApiProperty({
    example: '1d3a8e2e-4a8f-4a1a-9a3f-6c2f55f1a222',
  })
  id!: string;

  @ApiProperty({
    example: 'c2d1f7f5-7f87-45ed-86d1-4f3f6a5c4e01',
  })
  roleId!: string;

  @ApiPropertyOptional({
    example: 'Customer',
  })
  roleName?: string;

  @ApiPropertyOptional({
    example: 'CUSTOMER',
  })
  roleCode?: string;

  @ApiPropertyOptional({
    example: 'SYSTEM_REGISTRATION',
    nullable: true,
  })
  assignedBy?: string | null;

  @ApiProperty({
    example: '2026-11-28T12:00:00.000Z',
    format: 'date-time',
  })
  assignedAt!: string;

  @ApiPropertyOptional({
    example: null,
    format: 'date-time',
    nullable: true,
  })
  expiresAt?: string | null;
}

export class UserProfileDto {
  @ApiProperty({
    example: '4b0ebf08-1c4c-4a7d-8b0a-9f4d42c1f4bc',
  })
  id!: string;

  @ApiProperty({
    example: 'jane.doe@example.com',
  })
  email!: string;

  @ApiProperty({
    example: 'Jane',
  })
  firstName!: string;

  @ApiProperty({
    example: 'Doe',
  })
  lastName!: string;

  @ApiProperty({
    example: 'Mary',
  })
  middleName!: string;

  @ApiPropertyOptional({
    example: '2026-08-06T11:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  emailVerifiedAt!: string | null;

  @ApiProperty({
    example: '2026-08-06T11:00:00.000Z',
    format: 'date-time',
  })
  createdAt!: string;

  @ApiProperty({
    example: '2026-08-06T11:00:00.000Z',
    format: 'date-time',
  })
  updatedAt!: string;

  @ApiProperty({
    type: () => ProfileDto,
    nullable: true,
  })
  profile!: ProfileDto | null;

  @ApiProperty({
    type: () => [WalletDto],
  })
  wallets!: WalletDto[];

  @ApiProperty({
    type: () => KycDto,
    nullable: true,
  })
  kyc!: KycDto | null;

  @ApiProperty({
    type: () => [UserRoleItemDto],
  })
  roles!: UserRoleItemDto[];
}

export class AuthLoginResponseDto {
  @ApiProperty({
    example: true,
  })
  success!: true;

  @ApiProperty({
    example: 'Login successful',
  })
  message!: string;

  @ApiProperty({
    type: () => UserProfileDto,
  })
  data!: UserProfileDto;
}

export class ProfileResponseDto {
  @ApiProperty({
    example: true,
  })
  success!: true;

  @ApiProperty({
    example: 'User profile fetched successfully',
  })
  message!: string;

  @ApiProperty({
    type: () => ProfileDto,
  })
  data!: ProfileDto;
}

export class AuthLoginRequestDto {
  @ApiProperty({
    example: 'jane.doe@example.com',
  })
  email!: string;

  @ApiProperty({
    example: 'StrongPassword123!',
    minLength: 8,
  })
  password!: string;
}

export class CreateUserRequestDto {
  @ApiProperty({
    example: 'jane.doe@example.com',
  })
  email!: string;

  @ApiProperty({
    example: 'Jane Doe',
  })
  firstName!: string;

  @ApiProperty({
    example: 'Doe',
  })
  lastName!: string;

  @ApiProperty({
    example: 'Doe',
  })
  middleName!: string;

  @ApiProperty({
    example: 'StrongPassword123!',
    minLength: 8,
  })
  password!: string;

  @ApiPropertyOptional({
    example: 'CUSTOMER',
    description:
      'Initial role code for the user. Defaults to CUSTOMER. Public self-registration allows CUSTOMER or MERCHANT.',
  })
  roleCode?: string;
}

export class VerifyEmailRequestDto {
  @ApiProperty({
    example: 'jane.doe@example.com',
  })
  email!: string;

  @ApiProperty({
    example: '123456',
    minLength: 6,
    maxLength: 6,
  })
  otp!: string;
}

export class ResendVerificationRequestDto {
  @ApiProperty({
    example: 'jane.doe@example.com',
  })
  email!: string;
}

export class VerificationEmailResponseDto {
  @ApiProperty({
    example: true,
  })
  success!: true;

  @ApiProperty({
    example: 'Verification email sent successfully',
  })
  message!: string;

  @ApiProperty({
    type: Object,
    example: {
      email: 'jane.doe@example.com',
    },
  })
  data!: {
    email: string;
  };
}

export class WalletDto {
  @ApiProperty({
    example: 'b3f22c43-6f8d-4b7f-b3a9-6de7b3a2b6c1',
  })
  id!: string;

  @ApiProperty({
    enum: SUPPORTED_CURRENCIES,
    example: 'NGN',
  })
  currency!: (typeof SUPPORTED_CURRENCIES)[number];

  @ApiProperty({
    example: '1000000001',
    description: 'Immutable customer-facing account number for this currency.',
  })
  accountNumber!: string;

  @ApiProperty({
    example: '0',
    description: 'Wallet balance in the smallest currency unit.',
  })
  balance!: string;

  @ApiProperty({
    example: '2026-08-06T11:00:00.000Z',
    format: 'date-time',
  })
  createdAt!: string;

  @ApiProperty({
    example: '2026-08-06T11:00:00.000Z',
    format: 'date-time',
  })
  updatedAt!: string;
}

export class KycDto {
  @ApiProperty({
    example: '8f9db6fd-1d87-4d8c-9ccf-9f16a8d8be8d',
  })
  id!: string;

  @ApiProperty({
    example: '7d4ef0d2-0b37-4b1d-a9fd-81d1d4ce9c4f',
  })
  userId!: string;

  @ApiProperty({
    enum: Object.values(KycStatus),
    example: 'PENDING',
  })
  status!: keyof typeof KycStatus;

  @ApiProperty({
    enum: [
      'NIN',
      'PASSPORT',
      'BVN',
      'DRIVERS_LICENSE',
      'VOTERS_CARD',
      'NATIONAL_ID_CARD',
    ],
    example: 'BVN',
  })
  documentType!: string;

  @ApiPropertyOptional({
    example: 'Verified by compliance team',
    nullable: true,
  })
  reviewNote!: string | null;

  @ApiPropertyOptional({
    example: '2026-08-06T11:15:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  reviewedAt!: string | null;

  @ApiProperty({
    example: '2026-08-06T11:00:00.000Z',
    format: 'date-time',
  })
  createdAt!: string;

  @ApiProperty({
    example: '2026-08-06T11:00:00.000Z',
    format: 'date-time',
  })
  updatedAt!: string;
}

export class UserProfileResponseDto {
  @ApiProperty({
    example: true,
  })
  success!: true;

  @ApiProperty({
    example: 'User profile fetched successfully',
  })
  message!: string;

  @ApiProperty({
    type: () => UserProfileDto,
  })
  data!: UserProfileDto;
}

export class CreateWalletRequestDto {
  @ApiProperty({
    example: '4b0ebf08-1c4c-4a7d-8b0a-9f4d42c1f4bc',
  })
  userId!: string;
}

export class WalletListResponseDto {
  @ApiProperty({
    example: true,
  })
  success!: true;

  @ApiProperty({
    example: 'Wallet created successfully',
  })
  message!: string;

  @ApiProperty({
    type: () => [WalletDto],
  })
  data!: WalletDto[];
}

export class ReviewKycRequestDto {
  @ApiProperty({
    enum: ['VERIFIED', 'FAILED'],
    example: 'VERIFIED',
  })
  status!: 'VERIFIED' | 'FAILED';

  @ApiPropertyOptional({
    example: 'All submitted documents are valid.',
    minLength: 2,
    maxLength: 500,
  })
  reviewNote?: string;
}

export class SubmitKycRequestDto {
  @ApiProperty({
    description: 'The identity value to verify with the KYC provider.',
    example: '12345678901',
  })
  value!: string;

  @ApiProperty({
    enum: [
      'NIN',
      'PASSPORT',
      'BVN',
      'DRIVERS_LICENSE',
      'VOTERS_CARD',
      'NATIONAL_ID_CARD',
    ],
    example: 'BVN',
  })
  documentType!: string;
}

export class KycResponseDto {
  @ApiProperty({
    example: true,
  })
  success!: true;

  @ApiProperty({
    example: 'KYC submitted successfully',
  })
  message!: string;

  @ApiProperty({
    type: () => KycDto,
  })
  data!: KycDto;
}

export class LedgerEntryResponseDto {
  @ApiProperty({ example: '4c8e5f7e-5ac8-4f39-a2af-2d5c5b9df5d1' })
  id!: string;

  @ApiProperty({ example: 'DEBIT', enum: ['DEBIT', 'CREDIT'] })
  entryType!: 'DEBIT' | 'CREDIT';

  @ApiProperty({ example: '2000000', description: 'Amount in minor currency units.' })
  amount!: string;

  @ApiProperty({ example: 'NGN', enum: ['NGN', 'USD'] })
  currency!: 'NGN' | 'USD';

  @ApiProperty({ example: '2026-09-27T10:00:00.000Z', format: 'date-time' })
  createdAt!: string;
}

export class TransactionDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-4789-9012-345678901234' })
  id!: string;

  @ApiProperty({ example: 'TRF-20260927-8F92K' })
  reference!: string;

  @ApiProperty({ example: 'TRANSFER', enum: ['TRANSFER', 'DEPOSIT', 'WITHDRAWAL', 'PAYMENT', 'REFUND', 'FEE', 'REVERSAL'] })
  type!: string;

  @ApiProperty({ example: 'SUCCESS', enum: ['PENDING', 'PROCESSING', 'SUCCESS', 'FAILED', 'REVERSED', 'CANCELLED'] })
  status!: string;

  @ApiProperty({ example: '2000000', description: 'Amount in minor currency units.' })
  amount!: string;

  @ApiProperty({ example: 'NGN', enum: ['NGN', 'USD'] })
  currency!: 'NGN' | 'USD';

  @ApiPropertyOptional({ example: 'Wallet funding', nullable: true, maxLength: 500 })
  description!: string | null;

  @ApiPropertyOptional({ example: 'PAYSTACK', enum: ['PAYSTACK', 'STRIPE', 'FLUTTERWAVE'], nullable: true })
  provider!: 'PAYSTACK' | 'STRIPE' | 'FLUTTERWAVE' | null;

  @ApiPropertyOptional({ example: 'DEP-7A2F91C4E9D3', nullable: true })
  providerReference!: string | null;

  @ApiPropertyOptional({ example: 'https://checkout.paystack.com/example', nullable: true })
  paymentUrl!: string | null;

  @ApiPropertyOptional({ example: 'customer@example.com', nullable: true, format: 'email' })
  customerEmail!: string | null;

  @ApiPropertyOptional({ example: '2026-09-27T10:00:00.000Z', nullable: true, format: 'date-time' })
  paidAt!: string | null;

  @ApiPropertyOptional({ example: '4c8e5f7e-5ac8-4f39-a2af-2d5c5b9df5d1', nullable: true })
  sourceAccountId!: string | null;

  @ApiPropertyOptional({ example: '9d8c7b6a-5f4e-4321-9012-345678901234', nullable: true })
  destinationAccountId!: string | null;

  @ApiProperty({ type: () => [LedgerEntryResponseDto] })
  ledgerEntries!: LedgerEntryResponseDto[];

  @ApiProperty({ example: '2026-09-27T10:00:00.000Z', format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ example: '2026-09-27T10:00:00.000Z', format: 'date-time' })
  updatedAt!: string;
}

export class TransactionResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Transaction fetched successfully' })
  message!: string;

  @ApiProperty({ type: () => TransactionDto })
  data!: TransactionDto;
}

export class TransactionListResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Transactions fetched successfully' })
  message!: string;

  @ApiProperty({ type: () => [TransactionDto] })
  data!: TransactionDto[];
}

export class TransferRequestDto {
  @ApiProperty({
    example: '1000000001',
    description: '10-digit customer wallet account number.',
    pattern: '^\\d{10}$',
  })
  recipientAccountNumber!: string;

  @ApiProperty({ example: 'NGN', enum: ['NGN', 'USD'] })
  currency!: 'NGN' | 'USD';

  @ApiProperty({ example: '2000000', description: 'Amount in minor currency units.' })
  amount!: string;

  @ApiPropertyOptional({
    example: 'Payment for services',
    description: 'Optional transfer description stored with the transaction.',
    maxLength: 500,
  })
  description?: string;

  @ApiProperty({ example: 'transfer-request-123', minLength: 8, maxLength: 128 })
  idempotencyKey!: string;
}

export class TransferResponseDto extends TransactionResponseDto {
}

export class WalletFundingRequestDto {
  @ApiProperty({ example: '2500000', description: 'Amount in minor currency units.' })
  amount!: string;

  @ApiProperty({ example: 'NGN', enum: ['NGN', 'USD'] })
  currency!: 'NGN' | 'USD';

  @ApiProperty({ example: 'customer@example.com', format: 'email' })
  customerEmail!: string;

  @ApiPropertyOptional({ example: 'Ada Lovelace' })
  customerName?: string;

  @ApiPropertyOptional({ example: 'PAYSTACK', enum: ['PAYSTACK', 'STRIPE', 'FLUTTERWAVE'], default: 'PAYSTACK' })
  provider?: 'PAYSTACK' | 'STRIPE' | 'FLUTTERWAVE';

  @ApiProperty({ example: 'funding-request-123', minLength: 8, maxLength: 128 })
  idempotencyKey!: string;
}

export class WebhookResponseDataDto {
  @ApiProperty({ example: true })
  accepted!: true;

  @ApiProperty({
    example: false,
    description:
      'True when the provider webhook was already stored and processed.',
  })
  duplicate!: boolean;
}

export class WebhookResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Webhook accepted' })
  message!: string;

  @ApiProperty({ type: () => WebhookResponseDataDto })
  data!: WebhookResponseDataDto;
}

// ==========================================
// AUTHORIZATION & RBAC SWAGGER MODELS
// ==========================================

export class PermissionDto {
  @ApiProperty({ example: 'e3b0c442-98fc-1c14-9afb-4c7fa3b74501' })
  id!: string;

  @ApiProperty({ example: 'Create Users' })
  name!: string;

  @ApiProperty({ example: 'users:create' })
  code!: string;

  @ApiProperty({ example: 'users' })
  resource!: string;

  @ApiProperty({ example: 'create' })
  action!: string;

  @ApiPropertyOptional({ example: 'Allows creating new user accounts', nullable: true })
  description!: string | null;

  @ApiProperty({ example: '2026-11-28T12:00:00.000Z', format: 'date-time' })
  createdAt!: string;
}

export class CreatePermissionRequestDto {
  @ApiProperty({ example: 'Create Users', description: 'Human-readable permission name' })
  name!: string;

  @ApiProperty({ example: 'users:create', description: 'Unique permission code formatted as resource:action' })
  code!: string;

  @ApiProperty({ example: 'users', description: 'Resource entity being protected' })
  resource!: string;

  @ApiProperty({ example: 'create', description: 'Action allowed on the resource' })
  action!: string;

  @ApiPropertyOptional({ example: 'Allows creating new user accounts', description: 'Optional description of permission' })
  description?: string;
}

export class UpdatePermissionRequestDto {
  @ApiPropertyOptional({ example: 'Create Customer Accounts', description: 'Updated permission name' })
  name?: string;

  @ApiPropertyOptional({ example: 'users:create', description: 'Updated unique permission code' })
  code?: string;

  @ApiPropertyOptional({ example: 'users', description: 'Updated target resource' })
  resource?: string;

  @ApiPropertyOptional({ example: 'create', description: 'Updated action' })
  action?: string;

  @ApiPropertyOptional({ example: 'Updated description for creating customer accounts', nullable: true })
  description?: string | null;
}

export class PermissionResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Permission created successfully' })
  message!: string;

  @ApiProperty({ type: () => PermissionDto })
  data!: PermissionDto;
}

export class PaginatedPermissionsDataDto {
  @ApiProperty({ type: () => [PermissionDto] })
  items!: PermissionDto[];

  @ApiProperty({ example: 42 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 3 })
  totalPages!: number;
}

export class PaginatedPermissionsResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Permissions retrieved successfully' })
  message!: string;

  @ApiProperty({ type: () => PaginatedPermissionsDataDto })
  data!: PaginatedPermissionsDataDto;
}

export class DeleteActionDataDto {
  @ApiProperty({ example: true })
  deleted!: boolean;
}

export class DeletePermissionResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Permission deleted successfully' })
  message!: string;

  @ApiProperty({ type: () => DeleteActionDataDto })
  data!: DeleteActionDataDto;
}

export class RoleDto {
  @ApiProperty({ example: 'c2d1f7f5-7f87-45ed-86d1-4f3f6a5c4e01' })
  id!: string;

  @ApiProperty({ example: 'Finance Officer' })
  name!: string;

  @ApiProperty({ example: 'FINANCE_OFFICER' })
  code!: string;

  @ApiPropertyOptional({ example: 'Can view transactions and manage settlements', nullable: true })
  description!: string | null;

  @ApiProperty({ example: false, description: 'True for immutable core system roles' })
  isSystem!: boolean;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: '2026-11-28T12:00:00.000Z', format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ example: '2026-11-28T12:00:00.000Z', format: 'date-time' })
  updatedAt!: string;

  @ApiProperty({ type: () => [PermissionDto] })
  permissions!: PermissionDto[];
}

export class CreateRoleRequestDto {
  @ApiProperty({ example: 'Finance Officer', description: 'Human-readable role name' })
  name!: string;

  @ApiProperty({ example: 'FINANCE_OFFICER', description: 'Unique uppercase role code' })
  code!: string;

  @ApiPropertyOptional({ example: 'Can view transactions and manage settlements', description: 'Optional role description' })
  description?: string;

  @ApiPropertyOptional({ example: false, default: false, description: 'Whether this is a protected system role' })
  isSystem?: boolean;

  @ApiPropertyOptional({ example: true, default: true, description: 'Whether the role is active' })
  isActive?: boolean;

  @ApiPropertyOptional({
    type: [String],
    example: ['e3b0c442-98fc-1c14-9afb-4c7fa3b74501'],
    description: 'Initial permission UUIDs to attach upon creation',
    default: [],
  })
  permissionIds?: string[];
}

export class UpdateRoleRequestDto {
  @ApiPropertyOptional({ example: 'Senior Finance Officer', description: 'Updated role name' })
  name?: string;

  @ApiPropertyOptional({ example: 'Updated role description', nullable: true })
  description?: string | null;

  @ApiPropertyOptional({ example: true, description: 'Activate or deactivate this role' })
  isActive?: boolean;

  @ApiPropertyOptional({
    type: [String],
    example: ['e3b0c442-98fc-1c14-9afb-4c7fa3b74501'],
    description: 'Sync role permissions: omitted IDs will be detached, newly included attached',
  })
  permissionIds?: string[];
}

export class ManageRolePermissionsRequestDto {
  @ApiProperty({
    type: [String],
    example: ['e3b0c442-98fc-1c14-9afb-4c7fa3b74501'],
    description: 'Array of permission UUIDs to attach or detach',
  })
  permissionIds!: string[];
}

export class RoleResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Role created successfully' })
  message!: string;

  @ApiProperty({ type: () => RoleDto })
  data!: RoleDto;
}

export class PaginatedRolesDataDto {
  @ApiProperty({ type: () => [RoleDto] })
  items!: RoleDto[];

  @ApiProperty({ example: 6 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 1 })
  totalPages!: number;
}

export class PaginatedRolesResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Roles retrieved successfully' })
  message!: string;

  @ApiProperty({ type: () => PaginatedRolesDataDto })
  data!: PaginatedRolesDataDto;
}

export class DeleteRoleResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Role deleted successfully' })
  message!: string;

  @ApiProperty({ type: () => DeleteActionDataDto })
  data!: DeleteActionDataDto;
}

export class AssignUserRoleRequestDto {
  @ApiProperty({ example: '4b0ebf08-1c4c-4a7d-8b0a-9f4d42c1f4bc', description: 'Target user UUID' })
  userId!: string;

  @ApiProperty({ example: 'c2d1f7f5-7f87-45ed-86d1-4f3f6a5c4e01', description: 'Role UUID to assign' })
  roleId!: string;

  @ApiPropertyOptional({
    example: '2027-12-31T23:59:59.000Z',
    format: 'date-time',
    description: 'Optional role expiration date',
    nullable: true,
  })
  expiresAt?: string | null;
}

export class RevokeUserRoleRequestDto {
  @ApiProperty({ example: '4b0ebf08-1c4c-4a7d-8b0a-9f4d42c1f4bc', description: 'Target user UUID' })
  userId!: string;

  @ApiProperty({ example: 'c2d1f7f5-7f87-45ed-86d1-4f3f6a5c4e01', description: 'Role UUID to revoke' })
  roleId!: string;
}

export class UserRoleResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Role assigned to user successfully' })
  message!: string;

  @ApiProperty({ type: () => UserRoleItemDto })
  data!: UserRoleItemDto;
}

export class RevokeActionDataDto {
  @ApiProperty({ example: true })
  revoked!: boolean;
}

export class RevokeUserRoleResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'Role revoked from user successfully' })
  message!: string;

  @ApiProperty({ type: () => RevokeActionDataDto })
  data!: RevokeActionDataDto;
}

export class UserRolesListResponseDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ example: 'User roles retrieved successfully' })
  message!: string;

  @ApiProperty({ type: () => [UserRoleItemDto] })
  data!: UserRoleItemDto[];
}
