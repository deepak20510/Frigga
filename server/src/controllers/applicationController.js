import mongoose from 'mongoose';
import { Application, STATUSES } from '../models/Application.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  createApplicationSchema,
  listQuerySchema,
  statsQuerySchema,
  updateApplicationSchema,
} from '../validators/application.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assertObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(404, 'Application not found');
  }
}

const SORT_MAP = {
  updated: { updatedAt: -1 },
  company: { company: 1, role: 1 },
  followUp: { followUpOn: 1, updatedAt: -1 },
  appliedOn: { appliedOn: -1, updatedAt: -1 },
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export async function list(req, res) {
  const { q, status, sort, page, limit } = listQuerySchema.parse(req.query);
  const filter = { userId: req.userId };

  if (status) filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ company: rx }, { role: rx }, { location: rx }];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Application.find(filter)
      .sort(SORT_MAP[sort])
      .skip(skip)
      .limit(limit)
      .lean(),
    Application.countDocuments(filter),
  ]);

  res.json({
    items,
    page,
    limit,
    total,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function create(req, res) {
  const data = createApplicationSchema.parse(req.body);
  const app = await Application.create({
    ...data,
    userId: req.userId,
    history: [{ status: data.status, at: new Date() }],
  });
  res.status(201).json(app);
}

export async function getOne(req, res) {
  assertObjectId(req.params.id);
  const app = await Application.findOne({
    _id: req.params.id,
    userId: req.userId,
  }).lean();
  if (!app) throw new AppError(404, 'Application not found');
  res.json(app);
}

export async function update(req, res) {
  assertObjectId(req.params.id);
  const data = updateApplicationSchema.parse(req.body);

  const app = await Application.findOne({
    _id: req.params.id,
    userId: req.userId,
  });
  if (!app) throw new AppError(404, 'Application not found');

  const statusChanged = data.status !== undefined && data.status !== app.status;
  Object.assign(app, data);
  if (statusChanged) {
    app.history.push({ status: data.status, at: new Date() });
  }

  await app.save();
  res.json(app);
}

export async function remove(req, res) {
  assertObjectId(req.params.id);
  const deleted = await Application.findOneAndDelete({
    _id: req.params.id,
    userId: req.userId,
  });
  if (!deleted) throw new AppError(404, 'Application not found');
  res.status(204).end();
}

export async function stats(req, res) {
  const parsed = statsQuerySchema.parse(req.query);
  const today = parsed.today || todayISO();
  const userObjectId = new mongoose.Types.ObjectId(req.userId);

  const [grouped, followUps] = await Promise.all([
    Application.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.find({
      userId: req.userId,
      followUpOn: { $ne: '', $lte: today },
      status: { $nin: ['offer', 'rejected'] },
    })
      .sort({ followUpOn: 1 })
      .select('company role status followUpOn')
      .lean(),
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  let total = 0;
  for (const row of grouped) {
    byStatus[row._id] = row.count;
    total += row.count;
  }

  const overdue = followUps.filter((a) => a.followUpOn < today).length;
  res.json({ total, byStatus, overdue, dueToday: followUps.length - overdue, followUps });
}
