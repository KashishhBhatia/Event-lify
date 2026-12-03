import express from "express";
import verifyToken from "../utils/verifyToken.js";
import * as opportunityControllers from "../controllers/opportunity.js";

const router = express.Router();

router.get("/", opportunityControllers.getOpportunities);
router.post("/", verifyToken, opportunityControllers.createOpportunity);
router.get("/mine", verifyToken, opportunityControllers.getMyOpportunities);
router.get("/applications/mine", verifyToken, opportunityControllers.getMyOpportunityApplications);
router.get("/admin/pending", verifyToken, opportunityControllers.getPendingOpportunities);
router.patch("/admin/:id/review", verifyToken, opportunityControllers.reviewOpportunity);
router.post("/:id/applications", verifyToken, opportunityControllers.applyToOpportunity);
router.get("/:id/applications", verifyToken, opportunityControllers.getOpportunityApplications);
router.patch("/:id/applications/:applicationId", verifyToken, opportunityControllers.updateOpportunityApplication);

export default router;
