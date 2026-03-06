import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class BrevoService {
    private readonly logger = new Logger(BrevoService.name);
    private readonly brevoApiKey: string;

    constructor(private readonly configService: ConfigService) {
        this.brevoApiKey = this.configService.get<string>('BREVO_API_KEY') || '';
        if (!this.brevoApiKey) {
            this.logger.warn('BREVO_API_KEY not found in environment variables. Email sending will be disabled.');
        }
    }

    async sendOtp(email: string, otp: string) {
        if (!this.brevoApiKey) {
            this.logger.warn(`Skipping email sending to ${email} - BREVO_API_KEY not configured`);
            return true;
        }

        try {
            this.logger.log(`Sending OTP via Brevo API to ${email}`);

            const data = {
                sender: {
                    name: 'Gaurdian Sphere',
                    email: 'robinhood24978@gmail.com',
                },
                to: [{ email: email }],
                subject: 'Verify your email - Gaurdian Sphere',
                htmlContent: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Email Verification</h2>
          <p>Your OTP for registration is:</p>
          <h1 style="color: #4CAF50; letter-spacing: 5px;">${otp}</h1>
          <p>This OTP is valid for 5 minutes.</p>
        </div>
      `,
            };

            const response = await axios.post('https://api.brevo.com/v3/smtp/email', data, {
                headers: {
                    'api-key': this.brevoApiKey,
                    'Content-Type': 'application/json',
                    'accept': 'application/json'
                },
            });

            this.logger.log(`Email sent successfully: ${response.data.messageId}`);
            return true;
        } catch (error) {
            this.logger.error('Error sending email via Brevo:', error.response?.data || error.message);
            throw error;
        }
    }

    async sendPasswordResetOtp(email: string, otp: string) {
        if (!this.brevoApiKey) {
            this.logger.warn(`Skipping password reset email to ${email} - BREVO_API_KEY not configured`);
            return true;
        }

        try {
            this.logger.log(`Sending Password Reset OTP via Brevo API to ${email}`);

            const data = {
                sender: {
                    name: 'Gaurdian Sphere',
                    email: 'robinhood24978@gmail.com',
                },
                to: [{ email: email }],
                subject: 'Password Reset - Gaurdian Sphere',
                htmlContent: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Password Reset</h2>
          <p>Your password reset OTP is:</p>
          <h1 style="color: #FF6B6B; letter-spacing: 5px;">${otp}</h1>
          <p>This OTP is valid for 5 minutes.</p>
          <p>If you did not request this password reset, please ignore this email.</p>
        </div>
      `,
            };

            const response = await axios.post('https://api.brevo.com/v3/smtp/email', data, {
                headers: {
                    'api-key': this.brevoApiKey,
                    'Content-Type': 'application/json',
                    'accept': 'application/json'
                },
            });

            this.logger.log(`Password reset email sent successfully: ${response.data.messageId}`);
            return true;
        } catch (error) {
            this.logger.error('Error sending password reset email via Brevo:', error.response?.data || error.message);
            throw error;
        }
    }
}
