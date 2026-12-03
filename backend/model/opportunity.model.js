import mongoose from "mongoose";

const opportunitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  opportunityType: {
    type: String,
    enum: ["EXHIBITION", "FAIR", "MELA", "HAAT", "CULTURAL_EVENT", "PERFORMANCE", "WORKSHOP", "BUYER_MEET"],
    required: true,
  },
  participationTypes: {
    type: [String],
    enum: ["EXHIBITOR", "VENDOR", "PERFORMER", "CRAFT_DEMONSTRATOR", "WORKSHOP_PROVIDER"],
    default: ["EXHIBITOR"],
  },
  category: { type: String, required: true, trim: true },
  district: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  venue: { type: String, required: true, trim: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  applicationDeadline: { type: Date, default: null },
  participationFee: { type: Number, min: 0, default: 0 },
  coverImage: { type: String, default: "" },
  sourceType: { type: String, enum: ["ORGANISER", "OFFICIAL", "EXTERNAL_API"], default: "ORGANISER" },
  sourceName: { type: String, default: "" },
  sourceUrl: { type: String, default: "" },
  verificationStatus: { type: String, enum: ["PENDING", "VERIFIED", "REJECTED"], default: "PENDING" },
  status: { type: String, enum: ["DRAFT", "PUBLISHED", "CANCELLED"], default: "PUBLISHED" },
  organiser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

opportunitySchema.index({ status: 1, verificationStatus: 1, district: 1, category: 1, startDate: 1 });

const Opportunity = mongoose.model("Opportunity", opportunitySchema);
export default Opportunity;
