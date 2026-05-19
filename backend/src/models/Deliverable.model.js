import mongoose from 'mongoose';

const deliverableSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Deliverable title is required'],
      trim: true,
    },
    description: { type: String },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    agency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agency',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    status: {
      type: String,
      enum: ['draft', 'in_review', 'changes_requested', 'approved'],
      default: 'draft',
    },
    type: {
      type: String,
      enum: ['copy', 'design', 'video', 'social', 'email', 'other'],
      required: true,
    },
    fileUrl: { type: String },
    filePublicId: { type: String },
    dueDate: { type: Date },
    comments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        text: { type: String, required: true },
        fromClient: { type: Boolean, default: false },
        // Agency-only notes stay hidden unless explicitly shared with the client
        visibleToClient: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const Deliverable = mongoose.model('Deliverable', deliverableSchema);

export default Deliverable;
