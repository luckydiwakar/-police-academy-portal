import mongoose from "mongoose";

const trainingVideoSchema = new mongoose.Schema(
  {
    moduleSlug: {
      type: String,
      required: [true, "Module slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      required: [true, "Video title is required"],
      trim: true,
      maxlength: 160,
    },
    caseStudy: {
      type: String,
      trim: true,
      default: "Murder Investigation",
    },
    videoUrl: {
      type: String,
      required: [true, "Video URL is required"],
      trim: true,
      default: "/videos/investigation.mp4",
    },
    durationLabel: {
      type: String,
      trim: true,
      default: "12 mins",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const TrainingVideoItem = mongoose.model(
  "TrainingVideoItem",
  trainingVideoSchema
);

export default TrainingVideoItem;
