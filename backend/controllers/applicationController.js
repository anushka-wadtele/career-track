const mongoose = require("mongoose");
const Application = require("../models/Application");
const ApiError = require("../utils/apiError");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function createApplication(req, res, next) {
  try {
    const application = await Application.create({
      ...req.body,
      user: req.user._id,
    });
    res.status(201).json({
      success: true,
      message: "Application created successfully",
      data: { application },
    });
  } catch (error) {
    next(error);
  }
}

async function getApplications(req, res, next) {
  try {
    const { status, employmentType, sort = "-applicationDate" } = req.query;
    const allowedSorts = [
      "applicationDate",
      "-applicationDate",
      "assessmentDeadline",
      "-assessmentDeadline",
      "interviewDate",
      "-interviewDate",
    ];
    const filter = { user: req.user._id };

    if (status) filter.status = status;
    if (employmentType) filter.employmentType = employmentType;

    const applications = await Application.find(filter)
      .sort(allowedSorts.includes(sort) ? sort : "-applicationDate")
      .lean();

    res.status(200).json({
      success: true,
      data: { applications },
    });
  } catch (error) {
    next(error);
  }
}

async function getApplication(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      throw new ApiError(400, "Invalid application identifier");
    }
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).lean();

    if (!application) {
      throw new ApiError(404, "Application not found");
    }
    res.status(200).json({
      success: true,
      data: { application },
    });
  } catch (error) {
    next(error);
  }
}

async function updateApplication(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      throw new ApiError(400, "Invalid application identifier");
    }
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!application) {
      throw new ApiError(404, "Application not found");
    }
    res.status(200).json({
      success: true,
      message: "Application updated successfully",
      data: { application },
    });
  } catch (error) {
    next(error);
  }
}

async function deleteApplication(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      throw new ApiError(400, "Invalid application identifier");
    }
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      throw new ApiError(404, "Application not found");
    }
    res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createApplication,
  getApplications,
  getApplication,
  updateApplication,
  deleteApplication,
};
