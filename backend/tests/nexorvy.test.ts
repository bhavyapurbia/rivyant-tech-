import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import app from '../src/app';
import { seedDevelopmentData } from '../src/scripts/seedData';

let mongod: MongoMemoryServer;
let adminToken = '';
let leader1Token = '';
let leader2Token = '';
let pendingLeaderToken = '';
let proj2Id = '';
let proj4Id = ''; // private NDA project assigned to leader1

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.INITIAL_ADMIN_EMAIL = 'admin@rivyant.com';
  process.env.INITIAL_ADMIN_PASSWORD = 'RivyantAdmin123!';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  const seeded = await seedDevelopmentData();
  proj2Id = seeded.proj2._id.toString();
  proj4Id = seeded.proj4._id.toString();
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('RIVYANT Full-Stack API & Security Integration Tests', () => {
  it('1. Public endpoints return services, plans, testimonials, and ONLY published projects without leaking secrets', async () => {
    const homeRes = await request(app).get('/api/public/home').expect(200);
    assert.equal(homeRes.body.success, true);
    assert.equal(homeRes.body.data.services.length, 9);
    assert.equal(homeRes.body.data.plans.length, 3);
    assert.equal(homeRes.body.data.testimonials.length, 3);

    const projRes = await request(app).get('/api/public/projects').expect(200);
    const slugs = projRes.body.data.projects.map((p: any) => p.slug);
    assert.ok(slugs.includes('modern-ecommerce-platform'));
    // Private NDA project must NEVER appear publicly
    assert.ok(!slugs.includes('veridian-internal-fleet-dispatch'));

    // Public project detail must hide unapproved updates and private fields
    const detailRes = await request(app)
      .get('/api/public/projects/cloud-analytics-saas-dashboard')
      .expect(200);
    const detail = detailRes.body.data.project;
    assert.equal(detail.budget, undefined);
    assert.equal(detail.internalNotes, undefined);
    assert.equal(detail.clientContact, undefined);
    assert.equal(detail.updates.length, 1);
    assert.equal(detail.updates[0].title, 'Phase 2 Telemetry APIs Live on Staging');

    // Direct access to private project slug returns 404
    await request(app).get('/api/public/projects/veridian-internal-fleet-dispatch').expect(404);
  });

  it('2. Public contact form saves inquiry to MongoDB', async () => {
    const res = await request(app)
      .post('/api/contact')
      .send({
        name: 'Test Client',
        email: 'client@testcorp.com',
        phone: '+1 555 800 9000',
        company: 'TestCorp',
        serviceInterestedIn: 'Website Development',
        budgetRange: '$5,000 - $15,000',
        message: 'We want to build a modern marketing and customer portal.',
      })
      .expect(201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.inquiryId);
  });

  it('3. Admin login works and grants access to admin endpoints', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@rivyant.com', password: 'RivyantAdmin123!' })
      .expect(200);
    adminToken = res.body.data.token;
    assert.equal(res.body.data.user.role, 'admin');

    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    assert.ok(dashRes.body.data.stats.totalProjects >= 4);
  });

  it('4. Team Leader registration creates pending account and blocks dashboard access until approved', async () => {
    const regRes = await request(app)
      .post('/api/auth/register-leader')
      .send({
        name: 'New Applicant',
        email: 'applicant@rivyant.com',
        phone: '+1 555 222 3333',
        password: 'StrongPassword123!',
        confirmPassword: 'StrongPassword123!',
        skills: 'React, Node.js, TypeScript',
        specialization: 'SaaS Platforms',
        experience: '6 years',
        bio: 'Experienced engineering leader building cloud web apps.',
      })
      .expect(201);

    assert.equal(regRes.body.data.user.accountStatus, 'pending');
    assert.match(regRes.body.message, /awaiting approval/i);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'applicant@rivyant.com', password: 'StrongPassword123!' })
      .expect(200);
    pendingLeaderToken = loginRes.body.data.token;

    // Can view /auth/me status
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${pendingLeaderToken}`)
      .expect(200);
    assert.equal(meRes.body.data.user.accountStatus, 'pending');

    // Blocked from leader dashboard & project endpoints
    await request(app)
      .get('/api/leader/dashboard')
      .set('Authorization', `Bearer ${pendingLeaderToken}`)
      .expect(403);
    await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${pendingLeaderToken}`)
      .expect(403);

    // Admin approves applicant
    const applicantId = regRes.body.data.user._id;
    await request(app)
      .patch(`/api/admin/leaders/${applicantId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Approved leader now accesses leader dashboard
    await request(app)
      .get('/api/leader/dashboard')
      .set('Authorization', `Bearer ${pendingLeaderToken}`)
      .expect(200);

    // Admin suspends leader -> immediately loses protected access
    await request(app)
      .patch(`/api/admin/leaders/${applicantId}/suspend`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app)
      .get('/api/leader/dashboard')
      .set('Authorization', `Bearer ${pendingLeaderToken}`)
      .expect(403);
  });

  it('5. Rejected leader cannot access leader dashboard', async () => {
    const regRes = await request(app)
      .post('/api/auth/register-leader')
      .send({
        name: 'Rejected Applicant',
        email: 'rejected@rivyant.com',
        phone: '+1 555 999 0000',
        password: 'StrongPassword123!',
        confirmPassword: 'StrongPassword123!',
        skills: 'JavaScript',
        specialization: 'Web',
        experience: '1 year',
        bio: 'Junior developer applying for team lead position.',
      })
      .expect(201);

    await request(app)
      .patch(`/api/admin/leaders/${regRes.body.data.user._id}/reject`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'rejected@rivyant.com', password: 'StrongPassword123!' })
      .expect(200);

    await request(app)
      .get('/api/leader/dashboard')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`)
      .expect(403);
  });

  it('6. Team Leader authorization strictly isolates assigned projects and blocks admin actions', async () => {
    const l1Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'elena.rostova@rivyant.com', password: 'LeaderPass123!' })
      .expect(200);
    leader1Token = l1Login.body.data.token;

    const l2Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'marcus.vance@rivyant.com', password: 'LeaderPass123!' })
      .expect(200);
    leader2Token = l2Login.body.data.token;

    // Leader1 can access proj4 (assigned to leader1) including price/budget
    const p4Res = await request(app)
      .get(`/api/projects/${proj4Id}`)
      .set('Authorization', `Bearer ${leader1Token}`)
      .expect(200);
    assert.equal(p4Res.body.data.project.budget, '$52,000 (Strict NDA)');

    // Leader2 CANNOT access proj4 (403!)
    await request(app)
      .get(`/api/projects/${proj4Id}`)
      .set('Authorization', `Bearer ${leader2Token}`)
      .expect(403);

    // Leader cannot access admin endpoints, delete projects, or publish projects
    await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${leader1Token}`)
      .expect(403);

    await request(app)
      .delete(`/api/projects/${proj2Id}`)
      .set('Authorization', `Bearer ${leader1Token}`)
      .expect(403);

    await request(app)
      .patch(`/api/projects/${proj2Id}/publish`)
      .set('Authorization', `Bearer ${leader1Token}`)
      .send({ isPublished: true })
      .expect(403);
  });

  it('7. Admin can create, publish, unpublish a project and dynamically reflect on public API', async () => {
    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'NextGen FinTech Portal',
        description: 'Secure wealth management portal with real-time reporting.',
        clientName: 'Summit Capital',
        category: 'Websites',
        status: 'Completed',
        priority: 'High',
        progress: 100,
        technologies: ['React', 'TypeScript', 'Node.js'],
        hosting: { productionUrl: 'https://summit-demo.rivyant.com' },
        budget: '$45,000',
        internalNotes: 'Top secret fee breakdown.',
      })
      .expect(201);

    const created = createRes.body.data.project;
    assert.ok(created.projectId.startsWith('NXV-'));

    // Not public yet
    await request(app).get(`/api/public/projects/${created.slug}`).expect(404);

    // Publish project
    await request(app)
      .patch(`/api/projects/${created._id}/publish`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        isPublished: true,
        publicTitle: 'NextGen FinTech Portal',
        publicDescription: 'Modern financial portal.',
        liveUrl: 'https://summit-demo.rivyant.com',
        showClientName: false,
      })
      .expect(200);

    // Now visible publicly without private fields
    const pubRes = await request(app).get(`/api/public/projects/${created.slug}`).expect(200);
    assert.equal(pubRes.body.data.project.title, 'NextGen FinTech Portal');
    assert.equal(pubRes.body.data.project.clientName, undefined);
    assert.equal(pubRes.body.data.project.budget, undefined);

    // Unpublish project
    await request(app)
      .patch(`/api/projects/${created._id}/publish`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isPublished: false })
      .expect(200);

    await request(app).get(`/api/public/projects/${created.slug}`).expect(404);

    // Admin adds standalone Public Portfolio showcase directly (no prior project / no clientName)
    const directRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Standalone Portfolio Showcase',
        description: 'End-to-end SaaS design & platform built by Rivyant.',
        category: 'Applications',
        status: 'Completed',
        publicVisibility: 'public',
        publicConfig: {
          isPublished: true,
          publicTitle: 'Standalone Portfolio Showcase',
          publicDescription: 'Visitor-friendly showcase description.',
          thumbnail: 'https://cdn.example.com/banner.jpg',
          liveUrl: 'https://demo.example.com',
          caseStudy: 'Full architecture overview for prospective clients.',
        },
      })
      .expect(201);

    const directProj = directRes.body.data.project;
    const directPub = await request(app)
      .get(`/api/public/projects/${directProj.slug}`)
      .expect(200);
    assert.equal(directPub.body.data.project.thumbnail, 'https://cdn.example.com/banner.jpg');
    assert.equal(directPub.body.data.project.liveUrl, 'https://demo.example.com');
    assert.equal(directPub.body.data.project.description, 'Visitor-friendly showcase description.');
    assert.equal(directPub.body.data.project.caseStudy, 'Full architecture overview for prospective clients.');
  });

  it('8. Leader can create, update, and complete tasks on assigned project', async () => {
    const taskRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${leader1Token}`)
      .send({
        title: 'Verify JWT Cookie Security',
        description: 'Run automated integration suite.',
        project: proj2Id,
        priority: 'High',
        status: 'Todo',
      })
      .expect(201);

    const taskId = taskRes.body.data.task._id;

    const updateRes = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${leader1Token}`)
      .send({ status: 'Completed' })
      .expect(200);

    assert.equal(updateRes.body.data.task.status, 'Completed');
    assert.ok(updateRes.body.data.task.completedAt);
  });

  it('9. Milestones, updates public approval, notifications, and global search work securely', async () => {
    // Leader creates milestone & update on assigned project proj2Id
    const msRes = await request(app)
      .post(`/api/projects/${proj2Id}/milestones`)
      .set('Authorization', `Bearer ${leader1Token}`)
      .send({ title: 'UAT Sign-off', status: 'Pending' })
      .expect(201);
    assert.equal(msRes.body.data.milestone.title, 'UAT Sign-off');

    const updRes = await request(app)
      .post(`/api/projects/${proj2Id}/updates`)
      .set('Authorization', `Bearer ${leader1Token}`)
      .send({
        title: 'Leader Milestone Update',
        description: 'Completed UAT checklist and verified staging deployment.',
        progressPercentage: 85,
        currentStatus: 'In Progress',
        isApprovedForPublic: true, // Leader attempt must be forced false server-side!
      })
      .expect(201);
    assert.equal(updRes.body.data.update.isApprovedForPublic, false);

    // Admin approves the update for public showcase
    await request(app)
      .patch(`/api/projects/${proj2Id}/updates/${updRes.body.data.update._id}/approve-public`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isApprovedForPublic: true })
      .expect(200);

    // Admin global search finds project & client
    const searchRes = await request(app)
      .get('/api/admin/search?q=Analytics')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    assert.ok(searchRes.body.data.projects.length >= 1);

    // Admin notifications exist & mark read works
    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    assert.ok(notifRes.body.data.notifications.length >= 1);
    await request(app)
      .patch('/api/notifications/read-all')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });

  it('10. Protected private project files enforce role & assignment authorization', async () => {
    const uploadRes = await request(app)
      .post('/api/files/project')
      .set('Authorization', `Bearer ${leader1Token}`)
      .field('projectId', proj4Id)
      .field('category', 'document')
      .attach('file', Buffer.from('Confidential Fleet Architecture Spec'), 'fleet-spec.txt')
      .expect(201);

    const fileUrl = uploadRes.body.data.file.url;
    assert.ok(fileUrl.startsWith('/api/files/stored/'));

    // Unauthenticated access blocked
    await request(app).get(fileUrl).expect(401);

    // Leader2 (not assigned to proj4) blocked
    await request(app).get(fileUrl).set('Authorization', `Bearer ${leader2Token}`).expect(403);

    // Leader1 (assigned) and Admin allowed
    const dlRes = await request(app)
      .get(fileUrl)
      .set('Authorization', `Bearer ${leader1Token}`)
      .expect(200);
    assert.equal(dlRes.text, 'Confidential Fleet Architecture Spec');

    await request(app)
      .get(fileUrl)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Public image upload persists in MongoDB MediaAsset & serves globally via /api/files/media/:storedName
    const pngStub = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex'
    );
    const imgRes = await request(app)
      .post('/api/files/upload-image')
      .attach('file', pngStub, { filename: 'banner.png', contentType: 'image/png' })
      .expect(201);
    const mediaUrl = imgRes.body.data.url;
    assert.ok(mediaUrl.startsWith('/api/files/media/') || mediaUrl.startsWith('/uploads/public/'));
    await request(app).get(mediaUrl).expect(200);
  });

  it('11. Leader cannot override publicVisibility/leader, but can update price, status, safe deployment info & request completion', async () => {
    const patchRes = await request(app)
      .patch(`/api/projects/${proj4Id}`)
      .set('Authorization', `Bearer ${leader1Token}`)
      .send({
        progress: 60,
        budget: '$55,000',
        publicVisibility: 'public',
        hosting: {
          provider: 'Render',
          platform: 'Managed Node',
          stagingUrl: 'https://staging-fleet.rivyant.com',
          productionUrl: 'https://fleet.rivyant.com',
        },
      })
      .expect(200);

    assert.equal(patchRes.body.data.project.progress, 60);
    assert.equal(patchRes.body.data.project.budget, '$55,000');
    assert.equal(patchRes.body.data.project.publicVisibility, 'private');
    assert.equal(patchRes.body.data.project.hosting.provider, 'Render');
    assert.equal(patchRes.body.data.project.hosting.productionUrl, 'https://fleet.rivyant.com');

    // Verify Admin sees the updated budget & live link
    const adminProjRes = await request(app)
      .get(`/api/projects/${proj4Id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    assert.equal(adminProjRes.body.data.project.budget, '$55,000');

    // Leader submits completion review
    const compRes = await request(app)
      .post(`/api/projects/${proj4Id}/request-completion`)
      .set('Authorization', `Bearer ${leader1Token}`)
      .expect(200);
    assert.equal(compRes.body.data.project.completionRequested, true);
    assert.equal(compRes.body.data.project.status, 'Testing');
  });

  it('12. Admin manages clients, services, plans, testimonials, inquiries, settings, and activity logs', async () => {
    // Client CRUD
    const cRes = await request(app)
      .post('/api/admin/clients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Audit Client', company: 'AuditCo', email: 'audit@auditco.com', status: 'Active' })
      .expect(201);
    const clientId = cRes.body.data.client._id;
    await request(app)
      .patch(`/api/admin/clients/${clientId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ company: 'AuditCo Global' })
      .expect(200);
    await request(app)
      .delete(`/api/admin/clients/${clientId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Service & Plan CRUD
    const svcRes = await request(app)
      .post('/api/admin/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'AI Integration', shortDescription: 'Custom LLM workflows and automation.', isActive: true })
      .expect(201);
    await request(app)
      .delete(`/api/admin/services/${svcRes.body.data.service._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const planRes = await request(app)
      .post('/api/admin/plans')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Scale', subtitle: 'For scaling teams', priceLabel: '$6,500', features: ['Dedicated squad'] })
      .expect(201);
    await request(app)
      .delete(`/api/admin/plans/${planRes.body.data.plan._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Settings & Activity logs (including dynamic public website content)
    const setRes = await request(app)
      .patch('/api/admin/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        tagline: 'Engineering Digital Excellence',
        whyItems: [{ iconName: 'Zap', title: 'Fast Architecture', description: 'Built for scale.' }],
        processSteps: [{ num: '01', title: 'Discover', description: 'Define product scope.' }],
      })
      .expect(200);
    assert.equal(setRes.body.data.settings.tagline, 'Engineering Digital Excellence');
    assert.equal(setRes.body.data.settings.whyItems[0].title, 'Fast Architecture');
    assert.equal(setRes.body.data.settings.processSteps[0].title, 'Discover');

    const pubHomeAfter = await request(app).get('/api/public/home').expect(200);
    assert.equal(pubHomeAfter.body.data.settings.tagline, 'Engineering Digital Excellence');
    assert.equal(pubHomeAfter.body.data.settings.whyItems[0].title, 'Fast Architecture');
    assert.equal(pubHomeAfter.body.data.settings.processSteps[0].title, 'Discover');

    const logsRes = await request(app)
      .get('/api/admin/activity-logs')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    assert.ok(logsRes.body.data.logs.length >= 3);
  });

  it('13. Changing publicVisibility to private via PATCH /api/projects/:id unpublishes project cleanly', async () => {
    const patchRes = await request(app)
      .patch(`/api/projects/${proj2Id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ publicVisibility: 'private' })
      .expect(200);
    assert.equal(patchRes.body.data.project.publicConfig.isPublished, false);
    await request(app).get('/api/public/projects/cloud-analytics-saas-dashboard').expect(404);
  });

  it('14. Team Leader can add own team members and create own projects, visible in Main Admin Panel with Leader info', async () => {
    // Leader1 adds their own team member
    const memberRes = await request(app)
      .post('/api/leader/team')
      .set('Authorization', `Bearer ${leader1Token}`)
      .send({
        name: 'Leader1 Junior Dev',
        email: 'junior.elena@rivyant.com',
        password: 'MemberPass123!',
        specialization: 'React Developer',
        skills: 'React, Tailwind',
      })
      .expect(201);
    const newMemberId = memberRes.body.data.member._id;

    // Leader1 creates their own project with price, live link, and team member
    const lpRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${leader1Token}`)
      .send({
        name: 'Leader Custom CRM',
        clientName: 'Peak Retail',
        description: 'Custom CRM built by Elena team.',
        category: 'Software',
        status: 'In Progress',
        priority: 'High',
        progress: 35,
        budget: '$12,500',
        teamMembers: [newMemberId],
        hosting: { productionUrl: 'https://crm.peakretail.example.com' },
        publicVisibility: 'public', // must stay private until Admin publishes
      })
      .expect(201);

    const created = lpRes.body.data.project;
    assert.equal(created.publicVisibility, 'private');
    assert.equal(created.budget, '$12,500');
    assert.equal(created.leader.email, 'elena.rostova@rivyant.com');

    // Leader2 CANNOT update or delete Leader1's team member
    await request(app)
      .patch(`/api/leader/team/${newMemberId}`)
      .set('Authorization', `Bearer ${leader2Token}`)
      .send({ name: 'Hijacked' })
      .expect(404);

    // Main Admin sees the project + Leader info + Leader's managed team member
    const adminProjs = await request(app)
      .get('/api/projects?search=Leader Custom CRM')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    assert.equal(adminProjs.body.data.projects.length, 1);
    assert.equal(adminProjs.body.data.projects[0].leader.name, 'Elena Rostova');
    assert.equal(adminProjs.body.data.projects[0].budget, '$12,500');

    const adminUsers = await request(app)
      .get('/api/admin/users?role=member')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const foundMember = adminUsers.body.data.users.find((u: any) => u._id === newMemberId);
    assert.ok(foundMember);
    assert.equal(foundMember.managedByLeader.name, 'Elena Rostova');

    const leaderDetails = await request(app)
      .get(`/api/admin/leaders/${created.leader._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    assert.ok(leaderDetails.body.data.managedMembers.some((m: any) => m._id === newMemberId));
    assert.ok(leaderDetails.body.data.projects.some((p: any) => p._id === created._id));
  });

  it('15. Full Project Records persist owner/domain/hosting details, trigger domain & hosting expiry alerts without duplicates, enforce Leader isolation, and never leak private fields publicly', async () => {
    const expiringDomainDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(); // 5 days -> threshold 7
    const expiredHostingDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(); // -2 days -> threshold 0 (expired)

    const createRecordRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${leader1Token}`)
      .send({
        name: 'Udaipur Spine Clinic Portal',
        clientName: 'Dr. Kalpesh Purbia',
        ownerPhone: '+91 98290 12345',
        ownerEmail: 'dr.kalpesh@clinic.example.com',
        ownerCity: 'Udaipur, Rajasthan',
        ownerBusiness: 'Physiotherapy & Spine Care Clinic',
        developerDetails: 'Bhavya (Full-Stack), Elena (Lead Architect)',
        description: 'Clinic appointment booking and patient record system.',
        category: 'Websites',
        status: 'Completed',
        priority: 'High',
        progress: 100,
        budget: 'INR 45,000',
        amountPaid: 'INR 35,000',
        billingStatus: 'Partially Paid',
        actualCompletionDate: '2026-01-15T00:00:00.000Z',
        repositoryUrl: 'https://github.com/rivyant/spine-clinic-portal',
        images: ['/uploads/projects/spine-clinic.png'],
        hosting: {
          domainName: 'spineclinic.example.in',
          domainRegistrar: 'GoDaddy',
          domainExpiryDate: expiringDomainDate,
          provider: 'Hostinger Cloud',
          hostingExpiryDate: expiredHostingDate,
          productionUrl: 'https://spineclinic.example.in',
          sslStatus: 'Active',
          autoRenew: false,
        },
      })
      .expect(201);

    const record = createRecordRes.body.data.project;
    assert.equal(record.clientName, 'Dr. Kalpesh Purbia');
    assert.equal(record.ownerPhone, '+91 98290 12345');
    assert.equal(record.ownerEmail, 'dr.kalpesh@clinic.example.com');
    assert.equal(record.ownerCity, 'Udaipur, Rajasthan');
    assert.equal(record.ownerBusiness, 'Physiotherapy & Spine Care Clinic');
    assert.equal(record.developerDetails, 'Bhavya (Full-Stack), Elena (Lead Architect)');
    assert.equal(record.budget, 'INR 45,000');
    assert.equal(record.amountPaid, 'INR 35,000');
    assert.equal(record.billingStatus, 'Partially Paid');
    assert.equal(record.repositoryUrl, 'https://github.com/rivyant/spine-clinic-portal');
    assert.equal(record.hosting.domainName, 'spineclinic.example.in');
    assert.equal(record.hosting.domainRegistrar, 'GoDaddy');
    assert.equal(record.hosting.provider, 'Hostinger Cloud');
    assert.equal(record.hosting.sslStatus, 'Active');
    assert.equal(record.hosting.autoRenew, false);
    assert.equal(record.images[0], '/uploads/projects/spine-clinic.png');
    assert.equal(record.hosting.lastDomainAlertThreshold, 7);
    assert.equal(record.hosting.lastHostingAlertThreshold, 0);

    // Notifications created automatically for both Admin and Leader1
    const adminNotifs1 = await request(app)
      .get('/api/notifications?limit=50')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const adminExpiryNotifs = adminNotifs1.body.data.notifications.filter(
      (n: any) =>
        (n.type === 'domain_expiry' || n.type === 'hosting_expiry') &&
        n.message.includes('Udaipur Spine Clinic Portal')
    );
    assert.equal(adminExpiryNotifs.length, 2);

    const leader1Notifs = await request(app)
      .get('/api/notifications?limit=50')
      .set('Authorization', `Bearer ${leader1Token}`)
      .expect(200);
    const leader1ExpiryNotifs = leader1Notifs.body.data.notifications.filter(
      (n: any) =>
        (n.type === 'domain_expiry' || n.type === 'hosting_expiry') &&
        n.message.includes('Udaipur Spine Clinic Portal')
    );
    assert.equal(leader1ExpiryNotifs.length, 2);

    // Re-scanning expiries does NOT duplicate alerts at the same threshold
    const rescanRes = await request(app)
      .post('/api/projects/check-expiries')
      .set('Authorization', `Bearer ${leader1Token}`)
      .expect(200);
    assert.equal(rescanRes.body.data.alertsTriggered, 0);

    // Filtering by search and expiryFilter works
    const expiredSearch = await request(app)
      .get('/api/projects?expiryFilter=expired&search=Udaipur')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    assert.equal(expiredSearch.body.data.projects.length, 1);
    assert.equal(expiredSearch.body.data.projects[0]._id, record._id);

    // Leader2 isolation: cannot read, edit, or scan Leader1's project record
    await request(app)
      .get(`/api/projects/${record._id}`)
      .set('Authorization', `Bearer ${leader2Token}`)
      .expect(403);
    await request(app)
      .patch(`/api/projects/${record._id}`)
      .set('Authorization', `Bearer ${leader2Token}`)
      .send({ ownerCity: 'Hijacked City' })
      .expect(403);

    const leader2Notifs = await request(app)
      .get('/api/notifications?limit=50')
      .set('Authorization', `Bearer ${leader2Token}`)
      .expect(200);
    assert.equal(
      leader2Notifs.body.data.notifications.some((n: any) => n.message.includes('Udaipur Spine Clinic Portal')),
      false
    );

    // Admin updates record and publishes to public portfolio — private record fields MUST NOT leak publicly
    const publishRes = await request(app)
      .patch(`/api/projects/${record._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        billingStatus: 'Fully Paid',
        amountPaid: 'INR 45,000',
        publicVisibility: 'public',
        publicConfig: {
          isPublished: true,
          slug: 'udaipur-spine-clinic-portal',
          publicTitle: 'Spine Clinic Portal',
          publicSummary: 'Healthcare booking platform.',
          showLiveLink: true,
          showRepoLink: false,
          showClientName: false,
        },
      })
      .expect(200);
    assert.equal(publishRes.body.data.project.billingStatus, 'Fully Paid');

    const pubDetail = await request(app).get('/api/public/projects/udaipur-spine-clinic-portal').expect(200);
    const pubProj = pubDetail.body.data.project;
    assert.equal(pubProj.ownerEmail, undefined);
    assert.equal(pubProj.ownerPhone, undefined);
    assert.equal(pubProj.ownerCity, undefined);
    assert.equal(pubProj.ownerBusiness, undefined);
    assert.equal(pubProj.developerDetails, undefined);
    assert.equal(pubProj.budget, undefined);
    assert.equal(pubProj.amountPaid, undefined);
    assert.equal(pubProj.billingStatus, undefined);
    assert.equal(pubProj.hosting?.domainExpiryDate, undefined);
    assert.equal(pubProj.hosting?.hostingExpiryDate, undefined);
  });

  it('16. Admin manages Our Team Page: uploads team photo to DB, creates/updates member order & visibility, and fetches cleanly from DB', async () => {
    // Upload member photo to MediaAsset collection
    const imgRes = await request(app)
      .post('/api/files/upload-image')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]), {
        filename: 'team-avatar.png',
        contentType: 'image/png',
      })
      .expect(201);
    const photoUrl = imgRes.body.data.url;
    assert.ok(photoUrl);

    // Admin adds new Our Team member saved to DB
    const createTeamRes = await request(app)
      .post('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Aarav Sharma',
        email: 'aarav.sharma@rivyant.com',
        password: 'TeamMember123!',
        role: 'member',
        accountStatus: 'approved',
        publicTitle: 'Principal Cloud Architect',
        specialization: 'Cloud & Distributed Systems',
        experience: '8 years',
        teamOrder: 1,
        skills: ['TypeScript', 'Node.js', 'Kubernetes'],
        bio: 'Leads cloud scalability across Rivyant platforms.',
        profileImage: photoUrl,
        linkedinUrl: 'https://linkedin.com/in/aarav-sharma',
        showOnPublicTeam: true,
      })
      .expect(201);
    const memberId = createTeamRes.body.data.user._id;
    assert.equal(createTeamRes.body.data.user.profileImage, photoUrl);
    assert.equal(createTeamRes.body.data.user.teamOrder, 1);

    // Admin fetches all team members from DB
    const adminListRes = await request(app)
      .get('/api/admin/users?status=approved')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const fetchedMember = adminListRes.body.data.users.find((u: any) => u._id === memberId);
    assert.ok(fetchedMember);
    assert.equal(fetchedMember.profileImage, photoUrl);
    assert.equal(fetchedMember.publicTitle, 'Principal Cloud Architect');

    // Public /api/public/team returns the member + uploaded image URL works
    const publicTeamRes = await request(app).get('/api/public/team').expect(200);
    const pubMember = publicTeamRes.body.data.team.find((u: any) => u._id === memberId);
    assert.ok(pubMember);
    assert.equal(pubMember.profileImage, photoUrl);
    assert.equal(pubMember.githubUrl, undefined);
    await request(app).get(photoUrl).expect(200);

    // Admin toggles visibility off -> removed from public /team, still in Admin DB list
    await request(app)
      .patch(`/api/admin/users/${memberId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ showOnPublicTeam: false })
      .expect(200);
    const publicTeamAfterHide = await request(app).get('/api/public/team').expect(200);
    assert.equal(publicTeamAfterHide.body.data.team.some((u: any) => u._id === memberId), false);
  });
});
