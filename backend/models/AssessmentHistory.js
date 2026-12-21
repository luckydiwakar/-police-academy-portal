import mongoose from "mongoose";

const assessmentHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    result: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentResult",
      required: true,
    },
    assessmentName: {
      type: String,
      required: true,
      trim: true,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ["Passed", "Needs Review"],
      required: true,
    },
    attemptDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

const AssessmentHistory = mongoose.model(
  "AssessmentHistory",
  assessmentHistorySchema
);

export default AssessmentHistory;
