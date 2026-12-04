import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { DEFAULT_PROCESS_STEPS, DEFAULT_WHY_ITEMS, SiteSettings } from '../models/SiteSettings';
import { Service } from '../models/Service';
import { DEFAULT_SERVICES } from '../utils/defaultCatalog';

export const initializeCleanDatabase = async (opts?: {
  name?: string;
  email?: string;
  password?: string;
}): Promise<{ createdAdmin: boolean; email: string }> => {
  const name = opts?.name || process.env.INITIAL_ADMIN_NAME || 'Rivyant Admin';
  const email = (opts?.email || process.env.INITIAL_ADMIN_EMAIL || 'admin@rivyant.com')
    .toLowerCase()
    .trim();
  const password =
    opts?.password || process.env.INITIAL_ADMIN_PASSWORD || 'ChangeThisStrongPassword123!';

  let createdAdmin = false;
  const existing = await User.findOne({ email });

  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      name,
      email,
      passwordHash,
      role: 'admin',
      accountStatus: 'approved',
      specialization: 'Platform Administration',
      bio: 'Main administrator for the Rivyant platform.',
      showOnPublicTeam: false,
    });
    createdAdmin = true;
  }

  const settings = await SiteSettings.findOneAndUpdate(
    { singletonKey: 'nexorvy_main' },
    { $setOnInsert: { singletonKey: 'nexorvy_main' } },
    { upsert: true, new: true }
  );

  // Backfill new schema sections onto an existing singleton document if missing
  let settingsDirty = false;
  if (!settings.whyItems || settings.whyItems.length === 0) {
    settings.whyItems = DEFAULT_WHY_ITEMS;
    settingsDirty = true;
  }
  if (!settings.processSteps || settings.processSteps.length === 0) {
    settings.processSteps = DEFAULT_PROCESS_STEPS;
    settingsDirty = true;
  }
  if (settingsDirty) {
    await settings.save();
  }

  if ((await Service.countDocuments()) === 0) {
    await Service.insertMany(DEFAULT_SERVICES);
  }

  return { createdAdmin, email };
};
