const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  validateApplication,
} = require("../middleware/validationMiddleware");
const {
  createApplication,
  getApplications,
  getApplication,
  updateApplication,
  deleteApplication,
} = require("../controllers/applicationController");

const router = express.Router();

router.use(protect);
router
  .route("/")
  .get(getApplications)
  .post(validateApplication, createApplication);
router
  .route("/:id")
  .get(getApplication)
  .put(validateApplication, updateApplication)
  .delete(deleteApplication);

module.exports = router;
