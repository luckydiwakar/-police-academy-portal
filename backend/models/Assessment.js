import mongoose from "mongoose";

const questionItemSchema = new mongoose.Schema(
  {
    questionId: {
      type: String,
      trim: true,
      required: true,
    },
    number: {
      type: Number,
      default: 1,
    },
    label: {
      type: String,
      trim: true,
      default: "",
    },
    stageId: {
      type: Number,
      default: 1,
    },
    stageName: {
      type: String,
      trim: true,
      default: "Investigation Stage",
    },
    title: {
      type: String,
      trim: true,
      default: "",
    },
    prompt: {
      type: String,
      required: [true, "Question prompt is required"],
      trim: true,
    },
    probationerSees: {
      type: String,
      trim: true,
      default: "",
    },
    dataCarriedForward: {
      type: String,
      trim: true,
      default: "",
    },
    noteOnScreen: {
      type: String,
      trim: true,
      default: "",
    },
    placeholder: {
      type: String,
      trim: true,
      default: "Type your answer...",
    },
    questionType: {
      type: String,
      trim: true,
      default: "mcq",
    },
    options: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    correctAnswer: {
      type: String,
      trim: true,
      default: "",
    },
    idealPoints: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    subQuestions: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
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
    quizKind: {
      type: String,
      enum: ["fir-pre-quiz", "soc-case1", "custom"],
      default: "custom",
    },
    isBuiltInFirQuiz: {
      type: Boolean,
      default: false,
    },
    isBuiltInCase1: {
      type: Boolean,
      default: false,
    },
    schemaVersion: {
      type: Number,
      default: 2,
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
