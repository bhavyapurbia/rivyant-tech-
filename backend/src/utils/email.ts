import nodemailer from 'nodemailer';
import { env } from '../config/env';

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

let cachedTransporter: nodemailer.Transporter | null = null;

const getTransporter = (): nodemailer.Transporter | null => {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    return null;
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }
  return cachedTransporter;
};

export const sendEmailNotification = async (payload: EmailPayload): Promise<boolean> => {
  if (!payload.to) return false;
  const transporter = getTransporter();
  if (!transporter) {
    if (!env.isProd) {
      console.log(`[Email Skipped - SMTP not configured] To: ${payload.to} | Subject: ${payload.subject}`);
    }
    return false;
  }

  try {
    await transporter.sendMail({
      from: env.smtpFrom,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    });
    return true;
  } catch (err) {
    console.error('[Email Error]', err);
    return false;
  }
};
