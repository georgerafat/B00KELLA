import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, required: true },
    details: { type: Object, default: {} },
    ip: { type: String },
    userAgent: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('ActivityLog', activityLogSchema);

