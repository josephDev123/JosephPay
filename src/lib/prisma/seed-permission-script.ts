import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/client.js';

interface PermissionSeed {
  name: string;
  code: string;
  resource: string;
  action: string;
  description: string;
}

const logger = new Logger('SeedPermissions');

const PERMISSIONS: readonly PermissionSeed[] = [
  // PROFILE
  {
    name: 'View Profile',
    code: 'profile:read',
    resource: 'profile',
    action: 'read',
    description: 'Allows viewing own profile',
  },
  {
    name: 'Update Profile',
    code: 'profile:update',
    resource: 'profile',
    action: 'update',
    description: 'Allows updating own profile',
  },

  // USERS
  {
    name: 'View Users',
    code: 'users:read',
    resource: 'users',
    action: 'read',
    description: 'Allows viewing user accounts',
  },
  {
    name: 'Create Users',
    code: 'users:create',
    resource: 'users',
    action: 'create',
    description: 'Allows creating new user accounts',
  },
  {
    name: 'Update Users',
    code: 'users:update',
    resource: 'users',
    action: 'update',
    description: 'Allows updating user account information',
  },
  {
    name: 'Suspend Users',
    code: 'users:suspend',
    resource: 'users',
    action: 'suspend',
    description: 'Allows suspending user accounts',
  },
  {
    name: 'Activate Users',
    code: 'users:activate',
    resource: 'users',
    action: 'activate',
    description: 'Allows reactivating suspended user accounts',
  },

  // WALLETS
  {
    name: 'View Wallet',
    code: 'wallets:read',
    resource: 'wallets',
    action: 'read',
    description: 'Allows viewing wallet information',
  },
  {
    name: 'Create Wallet',
    code: 'wallets:create',
    resource: 'wallets',
    action: 'create',
    description: 'Allows creating a wallet',
  },
  {
    name: 'Freeze Wallet',
    code: 'wallets:freeze',
    resource: 'wallets',
    action: 'freeze',
    description: 'Allows freezing a wallet',
  },
  {
    name: 'Unfreeze Wallet',
    code: 'wallets:unfreeze',
    resource: 'wallets',
    action: 'unfreeze',
    description: 'Allows unfreezing a wallet',
  },

  // BALANCES
  {
    name: 'View Wallet Balances',
    code: 'balances:read',
    resource: 'balances',
    action: 'read',
    description: 'Allows viewing wallet balances',
  },

  // TRANSACTIONS
  {
    name: 'View Transactions',
    code: 'transactions:read',
    resource: 'transactions',
    action: 'read',
    description: 'Allows viewing transaction history',
  },
  {
    name: 'Create Transactions',
    code: 'transactions:create',
    resource: 'transactions',
    action: 'create',
    description: 'Allows initiating financial transactions',
  },
  {
    name: 'Cancel Transactions',
    code: 'transactions:cancel',
    resource: 'transactions',
    action: 'cancel',
    description: 'Allows cancelling eligible transactions',
  },
  {
    name: 'Reverse Transactions',
    code: 'transactions:reverse',
    resource: 'transactions',
    action: 'reverse',
    description: 'Allows reversing eligible transactions',
  },

  // DEPOSITS
  {
    name: 'View Deposits',
    code: 'deposits:read',
    resource: 'deposits',
    action: 'read',
    description: 'Allows viewing deposit transactions',
  },
  {
    name: 'Initiate Deposits',
    code: 'deposits:create',
    resource: 'deposits',
    action: 'create',
    description: 'Allows initiating wallet deposits',
  },
  {
    name: 'Verify Deposits',
    code: 'deposits:verify',
    resource: 'deposits',
    action: 'verify',
    description: 'Allows verifying incoming deposit transactions',
  },
  {
    name: 'Reverse Deposits',
    code: 'deposits:reverse',
    resource: 'deposits',
    action: 'reverse',
    description: 'Allows reversing eligible deposit transactions',
  },

  // WITHDRAWALS
  {
    name: 'View Withdrawals',
    code: 'withdrawals:read',
    resource: 'withdrawals',
    action: 'read',
    description: 'Allows viewing withdrawal requests',
  },
  {
    name: 'Create Withdrawals',
    code: 'withdrawals:create',
    resource: 'withdrawals',
    action: 'create',
    description: 'Allows initiating withdrawal requests',
  },
  {
    name: 'Approve Withdrawals',
    code: 'withdrawals:approve',
    resource: 'withdrawals',
    action: 'approve',
    description: 'Allows approving eligible withdrawal requests',
  },
  {
    name: 'Reject Withdrawals',
    code: 'withdrawals:reject',
    resource: 'withdrawals',
    action: 'reject',
    description: 'Allows rejecting withdrawal requests',
  },
  {
    name: 'Process Withdrawals',
    code: 'withdrawals:process',
    resource: 'withdrawals',
    action: 'process',
    description: 'Allows executing approved withdrawals',
  },

  // TRANSFERS
  {
    name: 'View Transfers',
    code: 'transfers:read',
    resource: 'transfers',
    action: 'read',
    description: 'Allows viewing transfer records',
  },
  {
    name: 'Initiate Transfers',
    code: 'transfers:create',
    resource: 'transfers',
    action: 'create',
    description: 'Allows initiating wallet transfers',
  },
  {
    name: 'Cancel Transfers',
    code: 'transfers:cancel',
    resource: 'transfers',
    action: 'cancel',
    description: 'Allows cancelling eligible transfers',
  },
  {
    name: 'Reverse Transfers',
    code: 'transfers:reverse',
    resource: 'transfers',
    action: 'reverse',
    description: 'Allows reversing eligible transfers',
  },

  // BENEFICIARIES
  {
    name: 'View Beneficiaries',
    code: 'beneficiaries:read',
    resource: 'beneficiaries',
    action: 'read',
    description: 'Allows viewing saved beneficiaries',
  },
  {
    name: 'Create Beneficiaries',
    code: 'beneficiaries:create',
    resource: 'beneficiaries',
    action: 'create',
    description: 'Allows adding beneficiaries',
  },
  {
    name: 'Update Beneficiaries',
    code: 'beneficiaries:update',
    resource: 'beneficiaries',
    action: 'update',
    description: 'Allows updating beneficiary information',
  },
  {
    name: 'Delete Beneficiaries',
    code: 'beneficiaries:delete',
    resource: 'beneficiaries',
    action: 'delete',
    description: 'Allows deleting saved beneficiaries',
  },

  // KYC
  {
    name: 'View KYC',
    code: 'kyc:read',
    resource: 'kyc',
    action: 'read',
    description: 'Allows viewing customer KYC information',
  },
  {
    name: 'Submit KYC',
    code: 'kyc:create',
    resource: 'kyc',
    action: 'create',
    description: 'Allows submitting KYC information',
  },
  {
    name: 'Approve KYC',
    code: 'kyc:approve',
    resource: 'kyc',
    action: 'approve',
    description: 'Allows approving KYC submissions',
  },
  {
    name: 'Reject KYC',
    code: 'kyc:reject',
    resource: 'kyc',
    action: 'reject',
    description: 'Allows rejecting KYC submissions',
  },

  // LEDGER
  {
    name: 'View Ledger',
    code: 'ledger:read',
    resource: 'ledger',
    action: 'read',
    description: 'Allows viewing ledger entries',
  },
  {
    name: 'View Ledger Accounts',
    code: 'ledger_accounts:read',
    resource: 'ledger_accounts',
    action: 'read',
    description: 'Allows viewing ledger accounts',
  },

  // RECONCILIATION
  {
    name: 'Reconcile Transactions',
    code: 'reconciliation:create',
    resource: 'reconciliation',
    action: 'create',
    description: 'Allows initiating financial reconciliation',
  },
  {
    name: 'View Reconciliation',
    code: 'reconciliation:read',
    resource: 'reconciliation',
    action: 'read',
    description: 'Allows viewing reconciliation reports',
  },

  // ROLES
  {
    name: 'View Roles',
    code: 'roles:read',
    resource: 'roles',
    action: 'read',
    description: 'Allows viewing available roles',
  },
  {
    name: 'Create Roles',
    code: 'roles:create',
    resource: 'roles',
    action: 'create',
    description: 'Allows creating new roles',
  },
  {
    name: 'Update Roles',
    code: 'roles:update',
    resource: 'roles',
    action: 'update',
    description: 'Allows modifying roles',
  },
  {
    name: 'Delete Roles',
    code: 'roles:delete',
    resource: 'roles',
    action: 'delete',
    description: 'Allows deleting roles',
  },

  // PERMISSIONS
  {
    name: 'Assign Permissions',
    code: 'permissions:assign',
    resource: 'permissions',
    action: 'assign',
    description: 'Allows assigning permissions to roles',
  },
  {
    name: 'View Permissions',
    code: 'permissions:read',
    resource: 'permissions',
    action: 'read',
    description: 'Allows viewing available permissions',
  },

  // AUDIT LOGS
  {
    name: 'View Audit Logs',
    code: 'audit_logs:read',
    resource: 'audit_logs',
    action: 'read',
    description: 'Allows viewing system audit logs',
  },
  {
    name: 'Export Audit Logs',
    code: 'audit_logs:export',
    resource: 'audit_logs',
    action: 'export',
    description: 'Allows exporting audit logs',
  },

  // DISPUTES
  {
    name: 'View Disputes',
    code: 'disputes:read',
    resource: 'disputes',
    action: 'read',
    description: 'Allows viewing transaction disputes',
  },
  {
    name: 'Create Disputes',
    code: 'disputes:create',
    resource: 'disputes',
    action: 'create',
    description: 'Allows customers to raise transaction disputes',
  },
  {
    name: 'Resolve Disputes',
    code: 'disputes:resolve',
    resource: 'disputes',
    action: 'resolve',
    description: 'Allows resolving transaction disputes',
  },
  {
    name: 'Reject Disputes',
    code: 'disputes:reject',
    resource: 'disputes',
    action: 'reject',
    description: 'Allows rejecting invalid dispute claims',
  },

  // REPORTS
  {
    name: 'View Financial Reports',
    code: 'reports:read',
    resource: 'reports',
    action: 'read',
    description: 'Allows viewing financial and operational reports',
  },
  {
    name: 'Export Financial Reports',
    code: 'reports:export',
    resource: 'reports',
    action: 'export',
    description: 'Allows exporting financial reports',
  },

  // SETTINGS
  {
    name: 'View Settings',
    code: 'settings:read',
    resource: 'settings',
    action: 'read',
    description: 'Allows viewing platform settings',
  },
  {
    name: 'Update Settings',
    code: 'settings:update',
    resource: 'settings',
    action: 'update',
    description: 'Allows modifying platform settings',
  },

  // FEES
  {
    name: 'Manage Fees',
    code: 'fees:update',
    resource: 'fees',
    action: 'update',
    description: 'Allows modifying platform transaction fees',
  },
];

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

try {
  await prisma.$transaction(
    PERMISSIONS.map((permission) =>
      prisma.permission.upsert({
        where: { code: permission.code },
        create: permission,
        update: {
          name: permission.name,
          resource: permission.resource,
          action: permission.action,
          description: permission.description,
        },
      }),
    ),
  );
  logger.log(`Seeded ${PERMISSIONS.length} permissions successfully.`);
} finally {
  await prisma.$disconnect();
}
