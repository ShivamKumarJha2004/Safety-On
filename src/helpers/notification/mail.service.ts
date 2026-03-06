/* eslint-disable prettier/prettier */
import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { emailSubject, emailContent } from '../../templates/uiTemplate';
import { WinstonLoggerService } from '../../logger/winston-logger.service';

@Injectable()
export class MailService {
  constructor(
    private readonly mailerService: MailerService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  async sendOtpEmail(email: string, otp: string, language: string = 'en') {
    try {
      console.log('Sending OTP email to:', email);
      const result = await this.mailerService.sendMail({
        to: email,
        subject: emailSubject.emailVerification(language),
        html: emailContent.emailVerification(otp, language),
      });
      console.log('Email sent result:', result);
      return true;
    } catch (error) {
      this.loggers.error(error, 'helpers -> notification -> mail -> sendOtpEmail -> error');
      throw error;
    }
  }

  async sendPasswordResetEmail(email: string, otp: string, language: string = 'en') {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: emailSubject.forgotPassword(language),
        html: emailContent.forgotPassword(otp, language),
      });
      return true;
    } catch (error) {
      this.loggers.error(
        error,
        'helpers -> notification -> mail -> sendPasswordResetEmail -> error',
      );
      throw error;
    }
  }

  async emailChangeVerification(options: {
    email: string;
    verificationLink: string;
    language?: string;
  }) {
    try {
      await this.mailerService.sendMail({
        to: options.email,
        subject: emailSubject.emailChange(options.language || 'en'),
        template: `${options.language || 'en'}/change_email`,
        context: {
          verificationLink: options.verificationLink,
        },
      });
      return true;
    } catch (error) {
      this.loggers.error(
        error,
        'helpers -> notification -> mail -> emailChangeVerification -> error',
      );
      throw error;
    }
  }

  async passwordChangeVerification(options: {
    email: string;
    verificationLink: string;
    language?: string;
  }) {
    try {
      await this.mailerService.sendMail({
        to: options.email,
        subject: emailSubject.passwordChange(options.language || 'en'),
        template: `${options.language || 'en'}/change_password`,
        context: {
          verificationLink: options.verificationLink,
        },
      });
      return true;
    } catch (error) {
      this.loggers.error(
        error,
        'helpers -> notification -> mail -> passwordChangeVerification -> error',
      );
      throw error;
    }
  }
}
