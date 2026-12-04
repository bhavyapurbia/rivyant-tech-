import fs from 'fs';
import path from 'path';
import { Model } from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { env } from '../config/env';
import { ActivityLog } from '../models/ActivityLog';
import { Client } from '../models/Client';
import { ContactInquiry } from '../models/ContactInquiry';
import { MediaAsset } from '../models/MediaAsset';
import { Milestone } from '../models/Milestone';
import { Notification } from '../models/Notification';
import { PricingPlan } from '../models/PricingPlan';
import { Project } from '../models/Project';
import { ProjectFile } from '../models/ProjectFile';
import { ProjectUpdate } from '../models/ProjectUpdate';
import { Service } from '../models/Service';
import { SiteSettings } from '../models/SiteSettings';
import { Task } from '../models/Task';
import { Testimonial } from '../models/Testimonial';
import { User } from '../models/User';
import { initializeCleanDatabase } from './initializeCleanDb';

const ALL_ADMIN_AND_SITE_MODELS: Model<any>[] = [
  User,
  Project,
  Task,
  Milestone,
  ProjectUpdate,
  ProjectFile,
  MediaAsset,
  Client,
  Service,
  PricingPlan,
  Testimonial,
  ContactInquiry,
  Notification,
  ActivityLog,
  SiteSettings,
];

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
};

export const migrateLocalUploadsToMongo = async (): Promise<number> => {
  if (env.storageDriver !== 'mongodb' || env.nodeEnv === 'test') return 0;

  let migratedCount = 0;

  for (const visibility of ['public', 'private'] as const) {
    const dir = path.join(env.uploadDir, visibility);
    if (!fs.existsSync(dir)) continue;

    const files = await fs.promises.readdir(dir);
    for (const fileName of files) {
      const fullPath = path.join(dir, fileName);
      const stat = await fs.promises.stat(fullPath);
      if (!stat.isFile()) continue;

      const exists = await MediaAsset.exists({ storedName: fileName });
      if (!exists) {
        const buffer = await fs.promises.readFile(fullPath);
        const ext = path.extname(fileName).toLowerCase();
        await MediaAsset.create({
          storedName: fileName,
          originalName: fileName,
          mimeType: MIME_BY_EXT[ext] || 'application/octet-stream',
          size: buffer.length,
          visibility,
          data: buffer,
        });
        migratedCount += 1;
      }
    }
  }

  // Upgrade legacy /uploads/public/* paths in existing DB records to /api/files/media/*
  const upgradePath = (val?: string) =>
    val && val.startsWith('/uploads/public/') ? val.replace('/uploads/public/', '/api/files/media/') : val;

  const settings = await SiteSettings.findOne({ singletonKey: 'nexorvy_main' });
  if (settings) {
    let changed = false;
    if (settings.logoUrl?.startsWith('/uploads/public/')) {
      settings.logoUrl = upgradePath(settings.logoUrl);
      changed = true;
    }
    if (settings.heroImageUrl?.startsWith('/uploads/public/')) {
      settings.heroImageUrl = upgradePath(settings.heroImageUrl);
      changed = true;
    }
    if (changed) await settings.save();
  }

  const users = await User.find({ profileImage: { $regex: '^/uploads/public/' } });
  for (const u of users) {
    u.profileImage = upgradePath(u.profileImage);
    await u.save();
  }

  const projects = await Project.find({
    $or: [
      { images: { $regex: '^/uploads/public/' } },
      { 'publicConfig.thumbnail': { $regex: '^/uploads/public/' } },
      { 'publicConfig.galleryImages': { $regex: '^/uploads/public/' } },
    ],
  });
  for (const p of projects) {
    p.images = (p.images || []).map((img) => upgradePath(img) || img);
    if (p.publicConfig?.thumbnail) {
      p.publicConfig.thumbnail = upgradePath(p.publicConfig.thumbnail);
    }
    if (p.publicConfig?.galleryImages?.length) {
      p.publicConfig.galleryImages = p.publicConfig.galleryImages.map((img) => upgradePath(img) || img);
    }
    await p.save();
  }

  const publicFiles = await ProjectFile.find({ url: { $regex: '^/uploads/public/' } });
  for (const f of publicFiles) {
    f.url = upgradePath(f.url) || f.url;
    f.storageDriver = 'mongodb';
    await f.save();
  }

  return migratedCount;
};

export const syncAllCollectionsAndIndexes = async (): Promise<string[]> => {
  const synced: string[] = [];

  for (const model of ALL_ADMIN_AND_SITE_MODELS) {
    try {
      await model.createCollection();
    } catch {
      // Collection already exists — continue syncing indexes
    }
    await model.syncIndexes();
    synced.push(model.collection.collectionName);
  }

  await migrateLocalUploadsToMongo();

  return synced;
};

if (require.main === module) {
  (async () => {
    await connectDatabase();
    const collections = await syncAllCollectionsAndIndexes();
    const result = await initializeCleanDatabase();
    console.log(`[DB Init] Synced ${collections.length} collections & indexes:`, collections.join(', '));
    console.log(
      `[DB Init] Admin ready (${result.email}, createdAdmin=${result.createdAdmin}), SiteSettings & Services initialized.`
    );
    await disconnectDatabase();
  })().catch((err) => {
    console.error('[DB Init Failed]', err);
    process.exit(1);
  });
}
