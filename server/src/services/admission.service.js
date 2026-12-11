import { z } from 'zod';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';

export const ADMISSION_STATUSES = ['NEW', 'CONTACTED', 'ACCEPTED', 'REJECTED'];

const text = (max) => z.string().trim().max(max);
const optionalText = (max) => text(max).optional().nullable().transform((v) => (v ? v : null));

export const admissionApplicationSchema = z.object({
  studentName: text(120).min(2, 'Enter the student’s full name'),
  dateOfBirth: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine((v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v) < new Date()), 'Enter a valid date of birth')
    .transform((v) => (v ? new Date(`${v}T00:00:00Z`) : null)),
  gender: optionalText(20),
  classApplied: text(60).min(1, 'Choose the class you are applying for'),
  previousSchool: optionalText(160),
  guardianName: text(120).min(2, 'Enter the parent or guardian’s name'),
  relationship: optionalText(40),
  guardianPhone: text(30).regex(/^[+\d][\d\s-]{5,}$/, 'Enter a valid phone number'),
  guardianEmail: z
    .string()
    .trim()
    .max(160)
    .optional()
    .nullable()
    .refine((v) => !v || z.string().email().safeParse(v).success, 'Enter a valid email address')
    .transform((v) => (v ? v.toLowerCase() : null)),
  address: optionalText(300),
  message: optionalText(1000),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(200).optional().nullable(),
});

export const updateAdmissionSchema = z.object({
  status: z.enum(ADMISSION_STATUSES).optional(),
  notes: z.string().max(2000).optional().nullable(),
});

export const listAdmissionsQuerySchema = z.object({
  status: z.enum(ADMISSION_STATUSES).optional().or(z.literal('').transform(() => undefined)),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

async function publicSchool() {
  const school = await prisma.school.findUnique({ where: { code: env.PUBLIC_SCHOOL_CODE }, select: { id: true } });
  if (!school) throw AppError.notFound('SCHOOL_NOT_FOUND', 'Public school is not configured');
  return school;
}

/** Applications are accepted unless the admin closed them in the homepage editor. */
async function admissionsOpen(schoolId) {
  const details = await prisma.schoolDetails.findUnique({ where: { schoolId }, select: { homepage: true } });
  const admission = details?.homepage?.admission;
  return admission?.open !== false && admission?.visible !== false;
}

export async function submitApplication(data) {
  const school = await publicSchool();
  // Bots that fill the hidden field get a normal-looking reply and nothing is stored.
  if (data.website) return { received: true };
  if (!(await admissionsOpen(school.id))) {
    throw AppError.badRequest('ADMISSIONS_CLOSED', 'Online admission applications are currently closed.');
  }
  const { website: _honeypot, ...fields } = data;
  const application = await prisma.admissionApplication.create({
    data: { schoolId: school.id, ...fields },
    select: { id: true, createdAt: true },
  });
  return { received: true, reference: application.id.slice(-8).toUpperCase() };
}

export async function listApplications(schoolId, { status, search, page, limit }) {
  const where = {
    schoolId,
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { studentName: { contains: search, mode: 'insensitive' } },
            { guardianName: { contains: search, mode: 'insensitive' } },
            { guardianPhone: { contains: search } },
            { classApplied: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };
  const [items, total, counts] = await Promise.all([
    prisma.admissionApplication.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.admissionApplication.count({ where }),
    prisma.admissionApplication.groupBy({ by: ['status'], where: { schoolId }, _count: { _all: true } }),
  ]);
  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      counts: Object.fromEntries(ADMISSION_STATUSES.map((s) => [s, counts.find((c) => c.status === s)?._count._all ?? 0])),
    },
  };
}

export async function updateApplication(schoolId, id, data) {
  const existing = await prisma.admissionApplication.findFirst({ where: { id, schoolId }, select: { id: true } });
  if (!existing) throw AppError.notFound('APPLICATION_NOT_FOUND', 'Application not found');
  return prisma.admissionApplication.update({ where: { id }, data });
}

export async function deleteApplication(schoolId, id) {
  const { count } = await prisma.admissionApplication.deleteMany({ where: { id, schoolId } });
  if (!count) throw AppError.notFound('APPLICATION_NOT_FOUND', 'Application not found');
  return { deleted: true };
}
