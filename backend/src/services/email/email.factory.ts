import { IEmailProvider } from './email.interface';
import { EtherealEmailProvider } from './ethereal.service';
import { env } from '../../config/env';

export class EmailProviderFactory {
  private static instance: IEmailProvider | null = null;

  public static getProvider(): IEmailProvider {
    if (this.instance) return this.instance;

    switch (env.EMAIL_PROVIDER.toLowerCase()) {
      case 'ethereal':
      default:
        this.instance = new EtherealEmailProvider();
        break;
    }

    return this.instance;
  }
}
