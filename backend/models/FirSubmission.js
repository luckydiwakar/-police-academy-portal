import mongoose from "mongoose";

const firSubmissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    firNumber: {
      type: String,
      required: [true, "FIR number is required"],
      trim: true,
    },
    policeStation: {
      type: String,
      trim: true,
      default: "",
    },
    district: {
      type: String,
      trim: true,
      default: "",
    },
    complainantName: {
      type: String,
      trim: true,
      default: "",
    },
    incidentType: {
      type: String,
      trim: true,
      default: "Criminal Investigation",
    },
    quizScore: {
      type: String,
      trim: true,
      default: "Verified",
    },
    status: {
      type: String,
      trim: true,
      default: "Registered",
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

firSubmissionSchema.index({ user: 1, firNumber: 1 }, { unique: true });

const FirSubmission = mongoose.model("FirSubmission", firSubmissionSchema);

export default FirSubmission;
