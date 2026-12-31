
const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    mobile: {
      type: String,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    department: {
      type: String,
      required: true,
    },
    role: {
  type: String,
  enum: ["admin", "employee"],
  default: "employee",
},

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    // Employee Profile Image
    profileImage: {
      type: String,
      default: "",
    },

    // Forgot Password OTP
resetOTP: {
  type: String,
  default: null,
},

resetOTPExpire: {
  type: Date,
  default: null,
},
  },
  {
    timestamps: true,
  }
);

const Employee = mongoose.model("Employee", employeeSchema);

module.exports = Employee;
