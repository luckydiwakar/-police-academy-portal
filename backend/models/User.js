import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full Name is required"],
      trim: true,
      minlength: [2, "Full Name must be at least 2 characters"],
      maxlength: [120, "Full Name cannot exceed 120 characters"],
    },
    designation: {
      type: String,
      required: [true, "Designation is required"],
      trim: true,
      maxlength: [120, "Designation cannot exceed 120 characters"],
    },
    mobileNumber: {
      type: String,
      required: [true, "Mobile Number is required"],
      trim: true,
      match: [/^[0-9+\-\s]{10,15}$/, "Please provide a valid mobile number"],
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      minlength: [3, "User ID must be at least 3 characters"],
      maxlength: [40, "User ID cannot exceed 40 characters"],
    },
    email: {
      type: String,
      required: [true, "Email ID is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid Email ID"],
    },
    gender: {
      type: String,
      required: [true, "Gender is required"],
      enum: {
        values: ["Male", "Female", "Other"],
        message: "Gender must be Male, Female, or Other",
      },
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      maxlength: [128, "Password cannot exceed 128 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    lockUntil: {
      type: Date,
      default: null,
      select: false,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

// Mongoose 9 async pre-save hook (no next callback needed)
userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  if (typeof candidate !== "string") return false;
  return bcrypt.compare(candidate, this.password);
};

const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const ACCOUNT_LOCK_DURATION_MS = 15 * 60 * 1000;

userSchema.methods.isAccountLocked = function isAccountLocked() {
  return Boolean(this.lockUntil && this.lockUntil.getTime() > Date.now());
};

userSchema.methods.getLockRemainingMinutes = function getLockRemainingMinutes() {
  if (!this.isAccountLocked()) return 0;
  return Math.max(1, Math.ceil((this.lockUntil.getTime() - Date.now()) / 60000));
};

userSchema.methods.recordFailedLogin = async function recordFailedLogin() {
  const lockExpired =
    this.lockUntil && this.lockUntil.getTime() <= Date.now();
  const nextAttempts = lockExpired ? 1 : (this.failedLoginAttempts || 0) + 1;
  const shouldLock = nextAttempts >= MAX_FAILED_LOGIN_ATTEMPTS;

  const update = {
    failedLoginAttempts: nextAttempts,
    lockUntil: shouldLock ? new Date(Date.now() + ACCOUNT_LOCK_DURATION_MS) : null,
  };

  this.failedLoginAttempts = update.failedLoginAttempts;
  this.lockUntil = update.lockUntil;

  await this.constructor.updateOne({ _id: this._id }, { $set: update });
};

userSchema.methods.resetLoginSecurity = async function resetLoginSecurity() {
  const now = new Date();
  this.failedLoginAttempts = 0;
  this.lockUntil = null;
  this.lastLoginAt = now;

  await this.constructor.updateOne(
    { _id: this._id },
    { $set: { failedLoginAttempts: 0, lockUntil: null, lastLoginAt: now } }
  );
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    username: this.username || null,
    fullName: this.fullName,
    designation: this.designation,
    mobileNumber: this.mobileNumber,
    email: this.email,
    gender: this.gender,
    role: this.role,
    lastLoginAt: this.lastLoginAt || null,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model("User", userSchema);
export default User;
