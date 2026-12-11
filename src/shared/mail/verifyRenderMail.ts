import { Injectable } from '@nestjs/common';
import { type EmailVerificationLink } from '@nestjs/authentication';
import { type Mailable } from '@nestjs/mail';

@Injectable()
export class VerifyEmailMail implements Mailable<EmailVerificationLink> {
  render({ url }: EmailVerificationLink) {
    return {
      subject: 'Confirm your email address',
      template: 'verify-mail',
      context: { url },
    };
  }
}
