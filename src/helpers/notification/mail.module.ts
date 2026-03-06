/* eslint-disable prettier/prettier */
import * as AWS from 'aws-sdk';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { Global, Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { join } from 'path';
import { ConfigService } from '@nestjs/config';
import { WinstonLoggerModule } from '../../logger/winston-logger.module';

@Global()
@Module({
  imports: [
    WinstonLoggerModule,
    MailerModule.forRootAsync({
      useFactory: async (config: ConfigService) => {
        const templatesDir = join(__dirname, '../../templates');
        return {
          transport: {
            service: 'ses',
            auth: {
              accessKeyId: config.get('AWS_SES_ACCESS_KEY_ID'),
              secretAccessKey: config.get('AWS_SES_SECRET_ACCESS_KEY'),
            },
            SES: new AWS.SES({
              apiVersion: '2010-12-01',
              region: config.get('AWS_SES_REGION'),
              credentials: {
                accessKeyId: config.get('AWS_SES_ACCESS_KEY_ID'),
                secretAccessKey: config.get('AWS_SES_SECRET_ACCESS_KEY'),
              },
            }),
          },
          defaults: {
            from: config.get('AWS_SES_FROM_EMAIL'),
          },
          template: {
            dir: templatesDir,
            adapter: new HandlebarsAdapter(),
            options: {
              strict: true,
            },
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
