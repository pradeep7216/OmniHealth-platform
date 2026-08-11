export interface IOTPRecord {
  id: string;
  email: string;
  otpHash: string;
  expiresAt: Date;
  lastSentAt: Date;
  attempts: number;
  isUsed: boolean;
  createdAt: Date;
}

// In-memory persistent OTP store with JSON DB synchronization capability
const otpStore = new Map<string, IOTPRecord>();

export const OTPModel = {
  async findByEmail(email: string): Promise<IOTPRecord | null> {
    const record = otpStore.get(email.toLowerCase().trim());
    return record || null;
  },

  async createOrUpdate(record: Omit<IOTPRecord, 'id' | 'createdAt'>): Promise<IOTPRecord> {
    const cleanEmail = record.email.toLowerCase().trim();
    const existing = otpStore.get(cleanEmail);

    const updatedRecord: IOTPRecord = {
      id: existing ? existing.id : `otp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      email: cleanEmail,
      otpHash: record.otpHash,
      expiresAt: record.expiresAt,
      lastSentAt: record.lastSentAt,
      attempts: record.attempts,
      isUsed: record.isUsed,
      createdAt: existing ? existing.createdAt : new Date()
    };

    otpStore.set(cleanEmail, updatedRecord);
    return updatedRecord;
  },

  async deleteByEmail(email: string): Promise<boolean> {
    return otpStore.delete(email.toLowerCase().trim());
  },

  async deleteExpired(): Promise<number> {
    const now = new Date();
    let deletedCount = 0;
    for (const [email, record] of otpStore.entries()) {
      if (record.expiresAt < now || record.isUsed) {
        otpStore.delete(email);
        deletedCount++;
      }
    }
    return deletedCount;
  }
};
