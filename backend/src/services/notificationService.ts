import { Types } from 'mongoose';
import { Notification, INotification } from '../models/Notification';
import { User } from '../models/User';
import { SiteSettings } from '../models/SiteSettings';
import { sendEmailNotification } from '../utils/email';
import { env } from '../config/env';

interface NotifyInput {
  recipientId: string | Types.ObjectId;
  type: INotification['type'];
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, unknown>;
}

export const createNotification = async (input: NotifyInput): Promise<void> => {
  try {
    await Notification.create({
      recipient: input.recipientId,
      type: input.type,
      title: input.title,
      message: input.message,
      link: input.link,
      metadata: input.metadata,
    });
  } catch (err) {
    console.error('[Notification Error]', err);
  }
};

export const notifyAllAdmins = async (
  type: INotification['type'],
  title: string,
  message: string,
  link?: string,
  emailSubject?: string,
  emailHtml?: string
): Promise<void> => {
  try {
    const admins = await User.find({ role: 'admin', accountStatus: 'approved' }).select('_id email');
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((admin) => ({
          recipient: admin._id,
          type,
          title,
          message,
          link,
        }))
      );
    }

    if (emailSubject && emailHtml) {
      const settings = await SiteSettings.findOne({ singletonKey: 'nexorvy_main' });
      const emailEnabled = settings ? settings.emailNotificationsEnabled : true;
      if (emailEnabled) {
        const targetEmail =
          env.adminNotificationEmail || settings?.contactEmail || admins[0]?.email || '';
        if (targetEmail) {
          await sendEmailNotification({
            to: targetEmail,
            subject: emailSubject,
            html: emailHtml,
          });
        }
      }
    }
  } catch (err) {
    console.error('[NotifyAllAdmins Error]', err);
  }
};
