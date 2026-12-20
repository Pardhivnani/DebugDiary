const assert = require("node:assert/strict");
const { after, before, beforeEach, test } = require("node:test");
const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../src/app");
const {
  clearTestDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
} = require("./setup");

before(connectTestDatabase);
after(disconnectTestDatabase);
beforeEach(clearTestDatabase);

function bugPayload(overrides = {}) {
  return {
    title: "Application throws on startup",
    description: "The service crashes during startup after configuration loads.",
    category: "Backend",
    priority: "High",
    status: "Open",
    ...overrides,
  };
}

test("creates, retrieves, updates, changes status, and deletes a bug", async () => {
  const created = await request(app)
    .post("/api/bugs")
    .send(bugPayload())
    .expect(201);
  const id = created.body.data._id;

  assert.equal(created.body.success, true);
  assert.equal(created.body.data.title, "Application throws on startup");

  const retrieved = await request(app).get(`/api/bugs/${id}`).expect(200);
  assert.equal(retrieved.body.data._id, id);

  const updated = await request(app)
    .put(`/api/bugs/${id}`)
    .send(
      bugPayload({
        title: "Application startup failure",
        resolution: "Corrected the environment configuration.",
        solutionNotes: "Keep required environment variables documented.",
      }),
    )
    .expect(200);
  assert.equal(updated.body.data.title, "Application startup failure");
  assert.equal(updated.body.data.resolution, "Corrected the environment configuration.");

  const resolved = await request(app)
    .patch(`/api/bugs/${id}/status`)
    .send({ status: "Resolved" })
    .expect(200);
  assert.equal(resolved.body.data.status, "Resolved");

  const deleted = await request(app).delete(`/api/bugs/${id}`).expect(200);
  assert.equal(deleted.body.data._id, id);
  await request(app).get(`/api/bugs/${id}`).expect(404);
});

test("validates bug input and rejects unsupported status-update fields", async () => {
  const invalidBug = await request(app)
    .post("/api/bugs")
    .send(bugPayload({ title: "x", category: "Unknown" }))
    .expect(400);

  assert.equal(invalidBug.body.error.code, "VALIDATION_ERROR");
  assert.ok(invalidBug.body.error.fields.title);
  assert.ok(invalidBug.body.error.fields.category);

  const created = await request(app)
    .post("/api/bugs")
    .send(bugPayload())
    .expect(201);
  const invalidStatusUpdate = await request(app)
    .patch(`/api/bugs/${created.body.data._id}/status`)
    .send({ status: "Resolved", title: "Unexpected field" })
    .expect(400);

  assert.equal(invalidStatusUpdate.body.error.code, "VALIDATION_ERROR");
});

test("rejects malformed IDs and reports missing bugs", async () => {
  await request(app).get("/api/bugs/not-an-object-id").expect(400);

  const missingId = new mongoose.Types.ObjectId().toString();
  const missing = await request(app).get(`/api/bugs/${missingId}`).expect(404);
  assert.equal(missing.body.error.code, "BUG_NOT_FOUND");
});

test("searches, filters, sorts, and paginates bug results", async () => {
  await Promise.all([
    request(app)
      .post("/api/bugs")
      .send(bugPayload({ title: "TypeError in request handler", priority: "High" }))
      .expect(201),
    request(app)
      .post("/api/bugs")
      .send(
        bugPayload({
          title: "TypeError in background worker",
          priority: "Low",
        }),
      )
      .expect(201),
    request(app)
      .post("/api/bugs")
      .send(
        bugPayload({
          title: "Database connection timeout",
          category: "Database",
          priority: "Critical",
        }),
      )
      .expect(201),
  ]);

  const result = await request(app)
    .get("/api/bugs")
    .query({
      search: "TypeError",
      category: "Backend",
      page: 1,
      limit: 1,
      sort: "priority",
      order: "desc",
    })
    .expect(200);

  assert.equal(result.body.data.totalItems, 2);
  assert.equal(result.body.data.totalPages, 2);
  assert.equal(result.body.data.items.length, 1);
  assert.equal(result.body.data.items[0].priority, "High");

  await request(app).get("/api/bugs?limit=101").expect(400);
});

test("returns total, open, and resolved dashboard counts", async () => {
  await Promise.all([
    request(app).post("/api/bugs").send(bugPayload({ status: "Open" })),
    request(app).post("/api/bugs").send(bugPayload({ status: "In Progress" })),
    request(app).post("/api/bugs").send(bugPayload({ status: "Resolved" })),
    request(app).post("/api/bugs").send(bugPayload({ status: "Closed" })),
  ]);

  const result = await request(app).get("/api/dashboard/stats").expect(200);
  assert.deepEqual(result.body.data, { total: 4, open: 2, resolved: 2 });
});
