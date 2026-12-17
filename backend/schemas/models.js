import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    type: { type: String, enum: ["renter", "owner", "admin"], default: "renter" },
    isApproved: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const propertySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    propType: { type: String, required: true, default: "Apartment" },
    propAdType: { type: String, enum: ["Rent", "Sale"], default: "Rent" },
    isAvailable: { type: Boolean, default: true },
    propAddress: { type: String, required: true, trim: true },
    ownerContact: { type: String, required: true, trim: true },
    propAmt: { type: Number, required: true },
    propImages: { type: [String], default: [] },
    adInfo: { type: String, default: "" }
  },
  { timestamps: true }
);

const bookingSchema = new mongoose.Schema(
  {
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    phone: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
export const Property = mongoose.model("Property", propertySchema);
export const Booking = mongoose.model("Booking", bookingSchema);
