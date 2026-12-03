import Opportunity from "../model/opportunity.model.js";
import OpportunityApplication from "../model/opportunityapplication.model.js";

const opportunityTypes = ["EXHIBITION", "FAIR", "MELA", "HAAT", "CULTURAL_EVENT", "PERFORMANCE", "WORKSHOP", "BUYER_MEET"];
const participationTypes = ["EXHIBITOR", "VENDOR", "PERFORMER", "CRAFT_DEMONSTRATOR", "WORKSHOP_PROVIDER"];

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getOpportunities = async (req, res) => {
  try {
    const { category, district, city, location, type, search, from, to } = req.query;
    const filter = {
      status: "PUBLISHED",
      verificationStatus: "VERIFIED",
      endDate: { $gte: new Date() },
    };

    if (category) filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
    if (district) filter.district = new RegExp(`^${escapeRegex(district)}$`, "i");
    if (city) filter.city = new RegExp(`^${escapeRegex(city)}import Opportunity from "../model/opportunity.model.js";
import OpportunityApplication from "../model/opportunityapplication.model.js";

const opportunityTypes = ["EXHIBITION", "FAIR", "MELA", "HAAT", "CULTURAL_EVENT", "PERFORMANCE", "WORKSHOP", "BUYER_MEET"];
const participationTypes = ["EXHIBITOR", "VENDOR", "PERFORMER", "CRAFT_DEMONSTRATOR", "WORKSHOP_PROVIDER"];

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getOpportunities = async (req, res) => {
  try {
    const { category, district, city, location, type, search, from, to } = req.query;
    const filter = {
      status: "PUBLISHED",
      verificationStatus: "VERIFIED",
      endDate: { $gte: new Date() },
    };

    if (category) filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
    if (district) filter.district = new RegExp(`^${escapeRegex(district)}$`, "i");
, "i");
    if (location) {
      const locationPattern = new RegExp(escapeRegex(location), "i");
      filter.$and = [{ $or: [{ district: locationPattern }, { city: locationPattern }] }];
    }
    if (type) {
      if (!opportunityTypes.includes(type)) return res.status(400).json({ message: "Invalid opportunity type." });
      filter.opportunityType = type;
    }
    if (from || to) {
      filter.startDate = {};
      if (from) filter.startDate.$gte = new Date(from);
      if (to) filter.startDate.$lte = new Date(to);
    }
    if (search) {
      const term = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: term }, { description: term }, { category: term }, { city: term }, { district: term }];
    }

    const opportunities = await Opportunity.find(filter)
      .populate("organiser", "name")
      .sort({ startDate: 1 })
      .limit(100);
    return res.status(200).json({ message: "OK", opportunities });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch opportunities.", cause: error.message });
  }
};

export const createOpportunity = async (req, res) => {
  try {
    const {
      title, description, opportunityType, participationTypes: requestedTypes, category,
      district, city, venue, startDate, endDate, applicationDeadline,
      participationFee, coverImage, sourceName, sourceUrl,
    } = req.body;

    if (!title?.trim() || !description?.trim() || !category?.trim() || !district?.trim() ||
        !city?.trim() || !venue?.trim() || !startDate || !endDate || !opportunityTypes.includes(opportunityType)) {
      return res.status(400).json({ message: "Please provide all required opportunity details." });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const deadline = applicationDeadline ? new Date(applicationDeadline) : null;
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start ||
        (deadline && Number.isNaN(deadline.getTime()))) {
      return res.status(400).json({ message: "Please provide valid opportunity dates." });
    }

    const selectedTypes = requestedTypes?.length ? requestedTypes : ["EXHIBITOR"];
    if (!Array.isArray(selectedTypes) || !selectedTypes.every((value) => participationTypes.includes(value))) {
      return res.status(400).json({ message: "Invalid participation type." });
    }
    const fee = Number(participationFee ?? 0);
    if (!Number.isFinite(fee) || fee < 0) return res.status(400).json({ message: "Participation fee must be a non-negative number." });

    const opportunity = await Opportunity.create({
      title: title.trim(), description: description.trim(), opportunityType,
      participationTypes: selectedTypes, category: category.trim(), district: district.trim(),
      city: city.trim(), venue: venue.trim(), startDate: start, endDate: end,
      applicationDeadline: deadline, participationFee: fee, coverImage: coverImage || "",
      sourceName: sourceName || "", sourceUrl: sourceUrl || "",
      sourceType: "ORGANISER", verificationStatus: "PENDING",
      organiser: res.locals.jwtData.id,
    });
    return res.status(201).json({ message: "Opportunity submitted for verification.", opportunity });
  } catch (error) {
    return res.status(500).json({ message: "Unable to create opportunity.", cause: error.message });
  }
};

export const applyToOpportunity = async (req, res) => {
  try {
    const { participationType, productOrSkill, message } = req.body;
    const opportunity = await Opportunity.findOne({
      _id: req.params.id, status: "PUBLISHED", verificationStatus: "VERIFIED", endDate: { $gte: new Date() },
    });
    if (!opportunity) return res.status(404).json({ message: "Verified opportunity not found." });
    if (!opportunity.participationTypes.includes(participationType)) {
      return res.status(400).json({ message: "This opportunity does not accept that participation type." });
    }
    if (!productOrSkill?.trim()) return res.status(400).json({ message: "Please describe your product or skill." });
    if (opportunity.applicationDeadline && opportunity.applicationDeadline < new Date()) {
      return res.status(400).json({ message: "The application deadline has passed." });
    }

    const application = await OpportunityApplication.create({
      opportunity: opportunity._id, applicant: res.locals.jwtData.id,
      participationType, productOrSkill: productOrSkill.trim(), message: message?.trim() || "",
    });
    return res.status(201).json({ message: "Application submitted.", application });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You have already applied to this opportunity." });
    return res.status(500).json({ message: "Unable to submit application.", cause: error.message });
  }
};

export const getMyOpportunityApplications = async (req, res) => {
  try {
    const applications = await OpportunityApplication.find({ applicant: res.locals.jwtData.id })
      .populate("opportunity")
      .sort({ createdAt: -1 });
    return res.status(200).json({ message: "OK", applications });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch applications.", cause: error.message });
  }
};

export const getOpportunityApplications = async (req, res) => {
  try {
    const opportunity = await Opportunity.findOne({ _id: req.params.id, organiser: res.locals.jwtData.id });
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });
    const applications = await OpportunityApplication.find({ opportunity: opportunity._id })
      .populate("applicant", "name email")
      .sort({ createdAt: -1 });
    return res.status(200).json({ message: "OK", applications });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch applications.", cause: error.message });
  }
};

export const updateOpportunityApplication = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["SHORTLISTED", "APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ message: "Invalid application status." });
    }
    const opportunity = await Opportunity.findOne({ _id: req.params.id, organiser: res.locals.jwtData.id });
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });
    const application = await OpportunityApplication.findOneAndUpdate(
      { _id: req.params.applicationId, opportunity: opportunity._id },
      { status }, { new: true, runValidators: true }
    ).populate("applicant", "name email");
    if (!application) return res.status(404).json({ message: "Application not found." });
    return res.status(200).json({ message: "OK", application });
  } catch (error) {
    return res.status(500).json({ message: "Unable to update application.", cause: error.message });
  }
};
