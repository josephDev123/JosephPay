import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './module/Auth/auth.module.js';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './lib/prisma/prisma.module.js';
import { Envalidate } from './config/validate-env.js';
import { KycModule } from './module/Kyc/kyc.module.js';
import { ProfileModule } from './module/Profile/profile.module.js';
import { UserModule } from './module/User/user.module.js';
import { WalletModule } from './module/Wallet/wallet.module.js';
import { LedgerModule } from './module/Ledger/ledger.module.js';
import { TransactionModule } from './module/Transaction/transaction.module.js';
import { TransferModule } from './module/Transfer/transfer.module.js';
import { WalletFundingModule } from './module/WalletFunding/wallet-funding.module.js';
import { WebhookModule } from './module/Webhook/webhook.module.js';
import { LedgerAccountModule } from './module/ledgerAccount/ledger-account.module.js';
import { AuthorizationModule } from './module/Authorization/authorization.module.js';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { HttpExceptionHandler } from './shared/exception/HttpExceptionHandler.js';
import { AuthGuard } from './shared/guards/auth.guard.js';
import { getAppConfig } from './shared/lib/app-config.js';
import { AuthenticationModule } from '@nestjs/authentication';
import {
  FileTemplateEngine,
  LogMailTransport,
  MailModule,
  ResendTransport,
} from '@nestjs/mail';
import { join } from 'node:path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [getAppConfig],
      validate: Envalidate,
    }),

    MailModule.forRootAsync({
      useFactory: () => ({
        transport: process.env.RESEND_API_KEY
          ? new ResendTransport({ apiKey: process.env.RESEND_API_KEY })
          : new LogMailTransport(),
        templates: new FileTemplateEngine({
          dir: join(import.meta.dirname, 'shared/mail/templates'),
        }),
        from: `Accounts <${process.env.RESEND_FROM_EMAIL}>`,
      }),
    }),

    AuthenticationModule.forRootAsync({
      useFactory: () => ({
        accessToken: {
          key: process.env.JWT_SECRET!,
          issuer: process.env.ISSUER!,
          audience: process.env.AUDIENCE!,
          ttl: process.env.JWT_ACCESS_TTL! as never,
        },
        emailVerification: { url: `${process.env.APP_URL}/verify-email` },
      }),
    }),

    PrismaModule,
    KycModule,
    ProfileModule,
    UserModule,
    AuthModule,
    WalletModule,
    LedgerModule,
    TransactionModule,
    TransferModule,
    WalletFundingModule,
    WebhookModule,
    LedgerAccountModule,
    AuthorizationModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionHandler,
    },
    // {
    //   provide: APP_GUARD,
    //   useClass: AuthGuard,
    // },
  ],
})
export class AppModule {}
