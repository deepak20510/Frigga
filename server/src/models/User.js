import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function () {
  return {
    id: String(this._id),
    name: this.name,
    email: this.email,
  };
};

export const User = mongoose.model('User', userSchema);
