import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { Application } from '../src/models/Application.js';

let mongod;
let app;

async function registerAgent(name, email, password = 'password123') {
  const agent = request.agent(app);
  const res = await agent
    .post('/api/auth/register')
    .send({ name, email, password });
  return { agent, res };
}

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  app = createApp();
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Application.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('Auth', () => {
  it('registers, checks me, logs out, and logs back in', async () => {
    const { agent, res } = await registerAgent('Ada', 'ADA@example.com');
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('ada@example.com');
    expect(res.headers['set-cookie']?.[0]).toMatch(/HttpOnly/i);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.name).toBe('Ada');

    const dup = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ada 2', email: 'ada@example.com', password: 'password123' });
    expect(dup.status).toBe(409);

    const badLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ada@example.com', password: 'wrongpassword' });
    expect(badLogin.status).toBe(401);

    const out = await agent.post('/api/auth/logout');
    expect(out.status).toBe(204);
    expect((await agent.get('/api/auth/me')).status).toBe(401);

    const login = await agent
      .post('/api/auth/login')
      .send({ email: 'ada@example.com', password: 'password123' });
    expect(login.status).toBe(200);
    expect((await agent.get('/api/auth/me')).status).toBe(200);
  });

  it('rejects short password with field error', async () => {
    const { res } = await registerAgent('Ada', 'ada@example.com', '1234');
    expect(res.status).toBe(400);
    expect(res.body.error.fields.password).toBeTruthy();
  });
});

describe('Applications CRUD & validation', () => {
  it('validates body and invalid ObjectId', async () => {
    const { agent } = await registerAgent('Ada', 'ada@example.com');

    const bad = await agent.post('/api/applications').send({
      company: '',
      role: 'Intern',
      link: 'ftp://example.com',
      followUpOn: '24-12-2026',
    });
    expect(bad.status).toBe(400);
    expect(bad.body.error.fields.company).toBeTruthy();
    expect(bad.body.error.fields.link).toBeTruthy();
    expect(bad.body.error.fields.followUpOn).toBeTruthy();

    expect((await agent.get('/api/applications/not-an-id')).status).toBe(404);
  });

  it('creates, updates with history tracking, and deletes', async () => {
    const { agent } = await registerAgent('Ada', 'ada@example.com');

    const created = await agent.post('/api/applications').send({
      company: 'Acme (US)',
      role: 'Backend Intern',
      status: 'saved',
      link: 'https://acme.example/jobs/1',
    });
    expect(created.status).toBe(201);
    expect(created.body.history).toHaveLength(1);
    const id = created.body._id;

    const patched = await agent
      .patch(`/api/applications/${id}`)
      .send({ status: 'interview' });
    expect(patched.status).toBe(200);
    expect(patched.body.history).toHaveLength(2);

    const sameStatus = await agent
      .patch(`/api/applications/${id}`)
      .send({ location: 'Remote', status: 'interview' });
    expect(sameStatus.body.history).toHaveLength(2);

    expect((await agent.delete(`/api/applications/${id}`)).status).toBe(204);
    expect((await agent.get(`/api/applications/${id}`)).status).toBe(404);
  });
});

describe('Ownership, search, and stats', () => {
  it('isolates records between users A and B', async () => {
    const { agent: a } = await registerAgent('A', 'a@example.com');
    const { agent: b } = await registerAgent('B', 'b@example.com');

    const { body: appA } = await a
      .post('/api/applications')
      .send({ company: 'Northstar', role: 'SWE' });

    expect((await b.get(`/api/applications/${appA._id}`)).status).toBe(404);
    expect(
      (await b.patch(`/api/applications/${appA._id}`).send({ status: 'offer' })).status
    ).toBe(404);
    expect((await b.delete(`/api/applications/${appA._id}`)).status).toBe(404);

    const listB = await b.get('/api/applications');
    expect(listB.body.total).toBe(0);
  });

  it('escapes regex search, filters, paginates, and computes stats', async () => {
    const { agent } = await registerAgent('Ada', 'ada@example.com');

    await agent.post('/api/applications').send({
      company: 'Acme (US)',
      role: 'SWE',
      status: 'applied',
      followUpOn: '2026-12-20',
    });
    await agent.post('/api/applications').send({
      company: 'Beta',
      role: 'ML',
      status: 'interview',
      followUpOn: '2026-12-24',
    });
    await agent.post('/api/applications').send({
      company: 'Gamma',
      role: 'SRE',
      status: 'rejected',
      followUpOn: '2026-12-01',
    });

    const paren = await agent.get('/api/applications?q=(');
    expect(paren.status).toBe(200);
    expect(paren.body.total).toBe(1);
    expect(paren.body.items[0].company).toBe('Acme (US)');

    const filtered = await agent.get('/api/applications?status=interview&page=1&limit=1');
    expect(filtered.body.total).toBe(1);
    expect(filtered.body.items[0].company).toBe('Beta');

    const st = await agent.get('/api/applications/stats?today=2026-12-24');
    expect(st.status).toBe(200);
    expect(st.body.total).toBe(3);
    expect(st.body.byStatus.applied).toBe(1);
    expect(st.body.byStatus.interview).toBe(1);
    expect(st.body.byStatus.rejected).toBe(1);
    expect(st.body.overdue).toBe(1);
    expect(st.body.dueToday).toBe(1);
    expect(st.body.followUps).toHaveLength(2);
  });
});
