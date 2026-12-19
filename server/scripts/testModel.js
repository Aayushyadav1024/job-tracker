require("dotenv").config();
const mongoose = require("mongoose");
const Application = require("../src/models/Application");

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // 1. Bad data should be rejected
  try {
    await Application.create({ role: "Intern", jobLink: "not-a-url" });
  } catch (err) {
    console.log("Rejected as expected:", Object.keys(err.errors));
  }

  // 2. Good data should save, with defaults applied
  const doc = await Application.create({ company: "  Acme  ", role: "SDE Intern" });
  console.log("Saved:", doc.company, doc.status, doc.appliedDate);

  await Application.deleteOne({ _id: doc._id });
  await mongoose.disconnect();
};

run();