const express = require("express");
const bugController = require("../controllers/bugController");
const {
  validateBugBody,
  validateBugId,
  validateListQuery,
} = require("../validators/bugValidator");

const router = express.Router();

router.get("/", validateListQuery, bugController.listBugs);
router.get("/:id", validateBugId, bugController.getBug);
router.post(
  "/",
  validateBugBody({ requiredFields: ["title", "description", "category", "priority"] }),
  bugController.createBug,
);
router.put(
  "/:id",
  validateBugId,
  validateBugBody({ requiredFields: ["title", "description", "category", "priority"] }),
  bugController.updateBug,
);
router.patch(
  "/:id/status",
  validateBugId,
  validateBugBody({ requiredFields: ["status"], allowedFields: ["status"] }),
  bugController.updateBugStatus,
);
router.delete("/:id", validateBugId, bugController.deleteBug);

module.exports = router;
