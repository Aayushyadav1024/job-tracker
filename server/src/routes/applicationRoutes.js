const express = require("express");
const c = require("../controllers/applicationController");

const router = express.Router();

router.get("/stats", c.getStats); // must come before /:id
router.route("/").get(c.getApplications).post(c.createApplication);
router.route("/:id").put(c.updateApplication).delete(c.deleteApplication);

module.exports = router;