process.env.JWT_SECRET = 'test_secret_do_not_use_in_prod';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';

const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const { installFakeModels } = require('./fakeModels');

installFakeModels(); // must happen before app/controllers/models are required
const app = require('../app');
const request = require('supertest');

let adminToken;

test('GET / health check returns 200', async () => {
  const res = await request(app).get('/');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('unknown route returns 404 via notFound handler', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});

test('rejects register with missing fields (400)', async () => {
  const res = await request(app).post('/api/auth/register').send({ email: 'x@x.com' });
  assert.equal(res.status, 400);
});

test('registers a new admin and returns a token', async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Tahsin', email: 'admin@designhivebd.com', password: 'supersecret123'
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.email, 'admin@designhivebd.com');
  assert.ok(res.body.data.token);
  adminToken = res.body.data.token;
});

test('rejects duplicate registration with same email (409)', async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Dupe', email: 'admin@designhivebd.com', password: 'supersecret123'
  });
  assert.equal(res.status, 409);
});

test('rejects login with wrong password (401)', async () => {
  const res = await request(app).post('/api/auth/login').send({
    email: 'admin@designhivebd.com', password: 'wrongpassword'
  });
  assert.equal(res.status, 401);
});

test('logs in with correct credentials and returns a token', async () => {
  const res = await request(app).post('/api/auth/login').send({
    email: 'admin@designhivebd.com', password: 'supersecret123'
  });
  assert.equal(res.status, 200);
  assert.ok(res.body.data.token);
});

test('GET /api/auth/me without a token is rejected (401)', async () => {
  const res = await request(app).get('/api/auth/me');
  assert.equal(res.status, 401);
});

test('GET /api/auth/me with a valid token succeeds', async () => {
  const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${adminToken}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.data.email, 'admin@designhivebd.com');
});

// ---------------- PORTFOLIO ----------------
let portfolioId;

test('rejects creating a portfolio item without auth (401)', async () => {
  const res = await request(app).post('/api/portfolio').send({ title: 'X', description: 'Y' });
  assert.equal(res.status, 401);
});

test('admin creates a portfolio item', async () => {
  const res = await request(app)
    .post('/api/portfolio')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ title: 'Honey Brand Logo', description: 'A logo project', category: 'Logo', status: 'published' });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.title, 'Honey Brand Logo');
  portfolioId = res.body.data._id;
});

test('public portfolio list returns the published item', async () => {
  const res = await request(app).get('/api/portfolio');
  assert.equal(res.status, 200);
  assert.ok(res.body.data.some((p) => p._id === portfolioId));
});

test('admin updates the portfolio item', async () => {
  const res = await request(app)
    .put(`/api/portfolio/${portfolioId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ title: 'Honey Brand Logo v2' });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.title, 'Honey Brand Logo v2');
});

test('admin/all portfolio listing includes drafts too', async () => {
  await request(app)
    .post('/api/portfolio')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ title: 'Draft Poster', description: 'wip', category: 'Print', status: 'draft' });

  const publicRes = await request(app).get('/api/portfolio');
  assert.ok(!publicRes.body.data.some((p) => p.title === 'Draft Poster'));

  const adminRes = await request(app).get('/api/portfolio/admin/all').set('Authorization', `Bearer ${adminToken}`);
  assert.ok(adminRes.body.data.some((p) => p.title === 'Draft Poster'));
});

test('admin deletes the portfolio item', async () => {
  const res = await request(app).delete(`/api/portfolio/${portfolioId}`).set('Authorization', `Bearer ${adminToken}`);
  assert.equal(res.status, 200);
});

// ---------------- PRICING ----------------
let pkgId;

test('admin creates a pricing package', async () => {
  const res = await request(app)
    .post('/api/pricing')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ tier: 'Starter', amount: '৳1,500', unit: '/ project', features: ['1 logo', '2 revisions'] });
  assert.equal(res.status, 201);
  pkgId = res.body.data._id;
});

test('public can list pricing packages', async () => {
  const res = await request(app).get('/api/pricing');
  assert.equal(res.status, 200);
  assert.ok(res.body.data.some((p) => p._id === pkgId));
});

test('admin updates a pricing package', async () => {
  const res = await request(app)
    .put(`/api/pricing/${pkgId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ featured: true });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.featured, true);
});

test('non-admin cannot delete a pricing package (401)', async () => {
  const res = await request(app).delete(`/api/pricing/${pkgId}`);
  assert.equal(res.status, 401);
});

// ---------------- TESTIMONIALS ----------------
let testimonialId;

test('public can submit a testimonial (starts unapproved)', async () => {
  const res = await request(app).post('/api/testimonials').send({ name: 'Jamil', role: 'Shop Owner', quote: 'Great service!' });
  testimonialId = res.body.data && res.body.data._id;
  assert.equal(res.status, 201);
  assert.equal(res.body.data.approved, false);
});

test('public testimonial list excludes unapproved ones', async () => {
  const res = await request(app).get('/api/testimonials');
  assert.ok(!res.body.data.some((t) => t._id === testimonialId));
});

test('admin/all testimonial listing includes the unapproved one', async () => {
  const res = await request(app).get('/api/testimonials/admin/all').set('Authorization', `Bearer ${adminToken}`);
  assert.ok(res.body.data.some((t) => t._id === testimonialId));
});

test('admin approves the testimonial', async () => {
  const res = await request(app).patch(`/api/testimonials/${testimonialId}/approve`).set('Authorization', `Bearer ${adminToken}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.data.approved, true);
});

test('public testimonial list now includes the approved one', async () => {
  const res = await request(app).get('/api/testimonials');
  assert.ok(res.body.data.some((t) => t._id === testimonialId));
});

test('admin deletes the testimonial', async () => {
  const res = await request(app).delete(`/api/testimonials/${testimonialId}`).set('Authorization', `Bearer ${adminToken}`);
  assert.equal(res.status, 200);
});

// ---------------- CONTACT REQUESTS ----------------
let requestId;

test('public can submit a client request', async () => {
  const res = await request(app).post('/api/contact').send({
    clientName: 'Rafiq', email: 'rafiq@example.com', budget: '৳3,000', brief: 'Need a logo for my bakery'
  });
  requestId = res.body.data && res.body.data._id;
  assert.equal(res.status, 201);
  assert.equal(res.body.data.status, 'new');
});

test('non-admin cannot list contact requests (401)', async () => {
  const res = await request(app).get('/api/contact');
  assert.equal(res.status, 401);
});

test('admin lists and sorts contact requests', async () => {
  const res = await request(app).get('/api/contact?sort=-createdAt').set('Authorization', `Bearer ${adminToken}`);
  assert.equal(res.status, 200);
  assert.ok(res.body.data.some((r) => r._id === requestId));
});

test('admin updates a request status', async () => {
  const res = await request(app)
    .put(`/api/contact/${requestId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'contacted' });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.status, 'contacted');
});

test('admin deletes the request', async () => {
  const res = await request(app).delete(`/api/contact/${requestId}`).set('Authorization', `Bearer ${adminToken}`);
  assert.equal(res.status, 200);
});
