const mongoose = require('mongoose');

const OPERATIONS = ['uppercase', 'lowercase', 'reverse', 'wordcount'];
const STATUSES = ['pending', 'running', 'success', 'failed'];

const logEntrySchema = new mongoose.Schema(
  {
    message: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: { type: String, required: true, trim: true },
    inputText: { type: String, required: true },
    operation: { type: String, enum: OPERATIONS, required: true },
    status: { type: String, enum: STATUSES, default: 'pending' },
    result: { type: String, default: null },
    logs: { type: [logEntrySchema], default: [] }
  },
  { timestamps: true }
);

// Dashboard's main query is "this user's tasks, newest first"
taskSchema.index({ userId: 1, createdAt: -1 });
// Worker health checks / admin views filter by status across all users
taskSchema.index({ status: 1 });

module.exports = mongoose.model('Task', taskSchema);
module.exports.OPERATIONS = OPERATIONS;
module.exports.STATUSES = STATUSES;
