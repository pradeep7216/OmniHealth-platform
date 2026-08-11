import nodemailer from 'nodemailer';
import { IEmailProvider, ISendEmailOptions, ISendEmailResult } from './email.interface';
import { logger } from '../../utils/logger';
import { env } from '../../config/env';

export class EtherealEmailProvider implements IEmailProvider {
  public readonly name = 'Ethereal SMTP';
  private transporter: nodemailer.Transporter | null = null;

  private async getTransporter(): Promise<nodemailer.Transporter> {
    if (this.transporter) return this.transporter;

    try {
      if (env.SMTP.USER && env.SMTP.PASS) {
        this.transporter = nodemailer.createTransport({
          host: env.SMTP.HOST,
          port: env.SMTP.PORT,
          secure: false,
          auth: {
            user: env.SMTP.USER,
            pass: env.SMTP.PASS
          }
        });
      } else {
        const testAccount = await nodemailer.createTestAccount();
        logger.info(`[Ethereal SMTP] Auto-generated test account: ${testAccount.user}`);
        this.transporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass
          }
        });
      }
    } catch (err: any) {
      logger.warn(`[Ethereal SMTP] Dynamic account setup failed, falling back to static test credentials.`);
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: 'fohfkppxnfnz3b2q@ethereal.email',
          pass: 'MAXX8mbtTc1R5wfpwQ'
        }
      });
    }

    return this.transporter;
  }

  async sendEmail(options: ISendEmailOptions): Promise<ISendEmailResult> {
    try {
      const transporter = await this.getTransporter();
      const info = await transporter.sendMail({
        from: env.SMTP.FROM,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html
      });

      const previewUrl = nodemailer.getTestMessageUrl(info) || null;
      logger.info(`[Ethereal SMTP] Sent email to ${options.to} (Message ID: ${info.messageId})`);
      if (previewUrl) {
        logger.info(`[Ethereal SMTP] Preview URL: ${previewUrl}`);
      }

      return {
        success: true,
        messageId: info.messageId,
        previewUrl: typeof previewUrl === 'string' ? previewUrl : null
      };
    } catch (error: any) {
      logger.error(`[Ethereal SMTP] Dispatch failure: ${error.message}`);
      return {
        success: false,
        error: error.message,
        previewUrl: null
      };
    }
  }
}
