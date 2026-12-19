const Application = require("../models/Application");
const asyncHandler = require("../middleware/asyncHandler");

const ALLOWED = ["company", "role", "status", "appliedDate", "jobLink", "notes"];
const pick = (body) =>
  Object.fromEntries(Object.entries(body).filter(([key]) => ALLOWED.includes(key)));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const requireJsonObjectBody = (body) => {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    const error = new Error("Request body must be a JSON object");
    error.statusCode = 400;
    throw error;
  }
};

exports.createApplication = asyncHandler(async (req, res) => {
  requireJsonObjectBody(req.body);
  const application = await Application.create(pick(req.body));
  res.status(201).json({ success: true, data: application });
});

exports.getApplications = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  if ((status !== undefined && typeof status !== "string") ||
      (search !== undefined && typeof search !== "string")) {
    const error = new Error("search and status must be single text values");
    error.statusCode = 400;
    throw error;
  }
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ company: regex }, { role: regex }];
  }
  const applications = await Application.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: applications.length, data: applications });
});

exports.getStats = asyncHandler(async (req, res) => {
  const rows = await Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  const stats = { Applied: 0, "Online Test": 0, Interview: 0, Offer: 0, Rejected: 0 };
  rows.forEach((r) => { stats[r._id] = r.count; });
  res.json({ success: true, data: stats });
});

exports.updateApplication = asyncHandler(async (req, res) => {
  requireJsonObjectBody(req.body);
  const application = await Application.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!application) {
    return res.status(404).json({ success: false, message: "Application not found" });
  }
  res.json({ success: true, data: application });
});

exports.deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) {
    return res.status(404).json({ success: false, message: "Application not found" });
  }
  res.json({ success: true, message: "Application deleted" });
});
