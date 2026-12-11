import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  EmailVerificationHandler,
  type EmailVerificationLink,
} from '@nestjs/authentication';
import { Mailer } from '@nestjs/mail';
import { UserRepository } from './UserRepository.js';
import { PrismaService } from '../../lib/prisma/prisma.service.js';
import { VerifyEmailMail } from '../../shared/mail/verifyRenderMail.js';

@Injectable()
export class EmailVerificationMailer extends EmailVerificationHandler {
  constructor(
    private readonly usersRepository: UserRepository,
    private readonly mailer: Mailer,
    registry: AuthenticationRegistry,
    private readonly prismaService: PrismaService,
  ) {
    super();
    registry.registerHandler('emailVerification', this);
  }

  async send(link: EmailVerificationLink) {
    await this.mailer.send(VerifyEmailMail, { to: link.email, data: link });
  }

  // Runs when the link is used. It verifies nothing if the address changed since.
  async markVerified(userId: string, email: string) {
    return this.usersRepository.markEmailVerified(
      this.prismaService,
      userId,
      email,
      new Date(),
    );
  }
}
