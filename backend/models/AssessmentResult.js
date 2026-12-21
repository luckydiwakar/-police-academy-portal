import mongoose from "mongoose";

const assessmentResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    moduleSlug: {
      type: String,
      trim: true,
      default: "murder-case-1",
    },
    assessmentName: {
      type: String,
      required: [true, "Assessment name is required"],
      trim: true,
      maxlength: 200,
    },
    obtainedMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    passed: {
      type: Boolean,
      required: true,
      default: false,
    },
    stagesPassed: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalStages: {
      type: Number,
      default: 0,
      min: 0,
    },
    timeTakenSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

const AssessmentResult = mongoose.model(
  "AssessmentResult",
  assessmentResultSchema
);

export default AssessmentResult;
