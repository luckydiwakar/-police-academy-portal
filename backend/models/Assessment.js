import mongoose from "mongoose";

const questionItemSchema = new mongoose.Schema(
  {
    questionId: {
      type: String,
      trim: true,
      required: true,
    },
    stageName: {
      type: String,
      trim: true,
      default: "Investigation Stage",
    },
    prompt: {
      type: String,
      required: [true, "Question prompt is required"],
      trim: true,
    },
    questionType: {
      type: String,
      enum: ["mcq", "descriptive", "interactive"],
      default: "mcq",
    },
    options: {
      type: [String],
      default: [],
    },
    correctAnswer: {
      type: String,
      trim: true,
      default: "",
    },
    marks: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  { _id: true }
);

const assessmentSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, "Assessment slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    assessmentName: {
      type: String,
      required: [true, "Assessment name is required"],
      trim: true,
      maxlength: 200,
    },
    moduleCategory: {
      type: String,
      trim: true,
      default: "Murder Investigation",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    durationMinutes: {
      type: Number,
      default: 30,
      min: 1,
    },
    totalMarks: {
      type: Number,
      default: 16,
      min: 1,
    },
    passingPercentage: {
      type: Number,
      default: 60,
      min: 1,
      max: 100,
    },
    status: {
      type: String,
      enum: ["published", "draft", "archived"],
      default: "published",
    },
    isBuiltInCase1: {
      type: Boolean,
      default: false,
    },
    questions: {
      type: [questionItemSchema],
      default: [],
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

const Assessment = mongoose.model("Assessment", assessmentSchema);

export default Assessment;
