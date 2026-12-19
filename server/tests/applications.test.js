const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");
const Application = require("../src/models/Application");

const TEST_DB = "mongodb://127.0.0.1:27017/jobtracker_test";

beforeAll(async () => {
  await mongoose.connect(TEST_DB, {
    serverSelectionTimeoutMS: 5000,
    runtimeAdapters: { os: require("os") },
  });
}, 30000);

beforeEach(async () => {
  await Application.deleteMany({});
});

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});

describe("GET /api/health", () => {
  it("returns OK", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, message: "OK" });
  });
});

describe("POST /api/applications", () => {
  it("creates an application with defaults", async () => {
    const res = await request(app)
      .post("/api/applications")
      .send({ company: "  Acme  ", role: "SDE Intern" });
    expect(res.status).toBe(201);
    expect(res.body.data.company).toBe("Acme");
    expect(res.body.data.status).toBe("Applied");
    expect(await Application.countDocuments()).toBe(1);
  });

  it("returns 400 when company is missing", async () => {
    const res = await request(app).post("/api/applications").send({ role: "SDE Intern" });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it("returns 400 for an invalid status", async () => {
    const res = await request(app)
      .post("/api/applications")
      .send({ company: "X", role: "Y", status: "Hired" });
    expect(res.status).toBe(400);
  });

  it("returns 400 for an invalid job link", async () => {
    const res = await request(app)
      .post("/api/applications")
      .send({ company: "X", role: "Y", jobLink: "not-a-url" });
    expect(res.status).toBe(400);
  });

  it("returns 400 when the request has no body", async () => {
    const res = await request(app).post("/api/applications");
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("Request body must be a JSON object");
  });
});

describe("GET /api/applications", () => {
  beforeEach(async () => {
    await Application.create([
      { company: "Acme", role: "SDE Intern", status: "Applied" },
      { company: "Globex", role: "Data Intern", status: "Interview" },
    ]);
  });

  it("lists all applications", async () => {
    const res = await request(app).get("/api/applications");
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
  });

  it("filters by status", async () => {
    const res = await request(app).get("/api/applications?status=Interview");
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].company).toBe("Globex");
  });

  it("searches by company name (case-insensitive)", async () => {
    const res = await request(app).get("/api/applications?search=acme");
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].company).toBe("Acme");
  });

  it("returns 400 when search is repeated", async () => {
    const res = await request(app).get("/api/applications?search=a&search=b");
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("search and status must be single text values");
  });

  it("returns 400 when status is repeated", async () => {
    const res = await request(app).get("/api/applications?status=Applied&status=Offer");
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("search and status must be single text values");
  });
});

describe("GET /api/applications/stats", () => {
  it("returns counts per status", async () => {
    await Application.create([
      { company: "A", role: "R", status: "Applied" },
      { company: "B", role: "R", status: "Applied" },
      { company: "C", role: "R", status: "Offer" },
    ]);
    const res = await request(app).get("/api/applications/stats");
    expect(res.status).toBe(200);
    expect(res.body.data.Applied).toBe(2);
    expect(res.body.data.Offer).toBe(1);
    expect(res.body.data.Rejected).toBe(0);
  });
});

describe("PUT /api/applications/:id", () => {
  it("updates the status", async () => {
    const doc = await Application.create({ company: "Acme", role: "SDE" });
    const res = await request(app)
      .put(`/api/applications/${doc._id}`)
      .send({ status: "Offer" });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("Offer");
  });

  it("returns 400 when the request has no body", async () => {
    const doc = await Application.create({ company: "Acme", role: "SDE" });
    const res = await request(app).put(`/api/applications/${doc._id}`);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("Request body must be a JSON object");
  });

  it("returns 400 for an invalid id", async () => {
    const res = await request(app).put("/api/applications/abc").send({ status: "Offer" });
    expect(res.status).toBe(400);
  });

  it("returns 404 when the application does not exist", async () => {
    const res = await request(app)
      .put("/api/applications/64b000000000000000000000")
      .send({ status: "Offer" });
    expect(res.status).toBe(404);
  });

  it("rejects an invalid status on update", async () => {
    const doc = await Application.create({ company: "Acme", role: "SDE" });
    const res = await request(app)
      .put(`/api/applications/${doc._id}`)
      .send({ status: "Hired" });
    expect(res.status).toBe(400);
  });
});

describe("DELETE /api/applications/:id", () => {
  it("deletes an application", async () => {
    const doc = await Application.create({ company: "Acme", role: "SDE" });
    const res = await request(app).delete(`/api/applications/${doc._id}`);
    expect(res.status).toBe(200);
    expect(await Application.countDocuments()).toBe(0);
  });

  it("returns 404 for a missing application", async () => {
    const res = await request(app).delete("/api/applications/64b000000000000000000000");
    expect(res.status).toBe(404);
  });
});

describe("Unknown routes", () => {
  it("returns 404 JSON", async () => {
    const res = await request(app).get("/api/nothing");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
