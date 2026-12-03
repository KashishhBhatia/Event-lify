import mongoose from "mongoose";

const opportunityApplicationSchema = new mongoose.Schema({
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: "Opportunity", required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  participationType: {
    type: String,
    enum: ["EXHIBITOR", "VENDOR", "PERFORMER", "CRAFT_DEMONSTRATOR", "WORKSHOP_PROVIDER"],
    required: true,
  },
  productOrSkill: { type: String, required: true, trim: true },
  message: { type: String, trim: true, default: "" },
  status: { type: String, enum: ["APPLIED", "SHORTLISTED", "APPROVED", "REJECTED", "WITHDRAWN"], default: "APPLIED" },
}, { timestamps: true });

opportunityApplicationSchema.index({ opportunity: 1, applicant: 1 }, { unique: true });

const OpportunityApplication = mongoose.model("OpportunityApplication", opportunityApplicationSchema);
export default OpportunityApplication;
