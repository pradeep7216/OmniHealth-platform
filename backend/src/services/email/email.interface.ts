export interface ISendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface ISendEmailResult {
  success: boolean;
  messageId?: string;
  previewUrl?: string | null;
  error?: string;
}

export interface IEmailProvider {
  name: string;
  sendEmail(options: ISendEmailOptions): Promise<ISendEmailResult>;
}
