import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { env } from '../src/config/env.js';
import { prisma } from '../src/config/prisma.js';
import { DEMO, api, bearer, tokenFor } from './helpers.js';

const application = {
  studentName: 'Admission Test Student',
  classApplied: 'Class 3',
  guardianName: 'Test Guardian',
  guardianPhone: '01711-000000',
  dateOfBirth: '2017-03-15',
  guardianEmail: 'Guardian@Example.com',
};

describe('Online admissions', () => {
  let adminAuth;
  let adminSchoolId;
  let publicSchoolId;

  beforeAll(async () => {
    adminAuth = bearer(await tokenFor('SCHOOL_ADMIN'));
    const adminUser = await prisma.user.findUnique({ where: { email: DEMO.SCHOOL_ADMIN }, select: { schoolId: true } });
    adminSchoolId = adminUser?.schoolId;
    const school = await prisma.school.findUnique({ where: { code: env.PUBLIC_SCHOOL_CODE } });
    publicSchoolId = school?.id;
  });

  afterAll(async () => {
    await prisma.admissionApplication.deleteMany({ where: { studentName: application.studentName } });
  });

  it('accepts a valid public application and returns a reference', async () => {
    if (!publicSchoolId) return;
    const res = await api().post('/api/public/admissions').send(application);
    expect(res.status).toBe(201);
    expect(res.body.data.reference).toMatch(/^[A-Z0-9]{8}$/);
    const saved = await prisma.admissionApplication.findFirst({ where: { studentName: application.studentName } });
    expect(saved.guardianEmail).toBe('guardian@example.com');
    expect(saved.status).toBe('NEW');
  });

  it('rejects invalid applications with field errors', async () => {
    const res = await api().post('/api/public/admissions').send({ studentName: 'X', guardianPhone: 'abc' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('silently drops submissions that fill the honeypot field', async () => {
    if (!publicSchoolId) return;
    const before = await prisma.admissionApplication.count();
    const res = await api().post('/api/public/admissions').send({ ...application, website: 'http://spam.example' });
    expect(res.status).toBe(201);
    expect(await prisma.admissionApplication.count()).toBe(before);
  });

  it('requires an admin to list applications', async () => {
    expect((await api().get('/api/admissions')).status).toBe(401);
  });

  it('lets a school admin list, update and delete applications', async () => {
    if (!publicSchoolId || adminSchoolId !== publicSchoolId) return;
    const list = await api().get('/api/admissions').set(adminAuth);
    expect(list.status).toBe(200);
    const item = list.body.data.find((a) => a.studentName === application.studentName);
    expect(item).toBeTruthy();
    expect(list.body.meta.counts.NEW).toBeGreaterThanOrEqual(1);

    const updated = await api().patch(`/api/admissions/${item.id}`).set(adminAuth).send({ status: 'CONTACTED', notes: 'Called' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('CONTACTED');

    const removed = await api().delete(`/api/admissions/${item.id}`).set(adminAuth);
    expect(removed.status).toBe(200);
  });
});
