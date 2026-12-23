import { z } from 'zod';
import { STATUSES } from '../models/Application.js';

const dateField = z
  .string()
  .trim()
  .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), {
    message: 'Use YYYY-MM-DD format',
  });

const httpUrlField = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => {
      if (v === '') return true;
      try {
        const u = new URL(v);
        return u.protocol === 'http:' || u.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Link must start with http:// or https://' }
  );

export const createApplicationSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(120),
  role: z.string().trim().min(1, 'Role is required').max(120),
  status: z.enum(STATUSES).default('saved'),
  appliedOn: dateField.optional().default(''),
  followUpOn: dateField.optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  link: httpUrlField.optional().default(''),
  notes: z.string().trim().max(2000, 'Max 2000 characters').optional().default(''),
});

export const updateApplicationSchema = z
  .object({
    company: z.string().trim().min(1, 'Company is required').max(120),
    role: z.string().trim().min(1, 'Role is required').max(120),
    status: z.enum(STATUSES),
    appliedOn: dateField,
    followUpOn: dateField,
    location: z.string().trim().max(120),
    link: httpUrlField,
    notes: z.string().trim().max(2000, 'Max 2000 characters'),
  })
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'Provide at least one field to update',
  });

export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(''),
  status: z.enum([...STATUSES, '']).optional().default(''),
  sort: z
    .enum(['updated', 'company', 'followUp', 'appliedOn'])
    .optional()
    .default('updated'),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

export const statsQuerySchema = z.object({
  today: z
    .string()
    .trim()
    .refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v), {
      message: 'Use YYYY-MM-DD format',
    })
    .optional(),
});
