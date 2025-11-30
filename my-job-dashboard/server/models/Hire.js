import mongoose from 'mongoose';

const hireSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  professionalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service'
  },
  duration: {
    type: Number,
    required: true
  },
  durationType: {
    type: String,
    enum: ['hours', 'days', 'weeks', 'months'],
    default: 'hours'
  },
  startDate: {
    type: Date,
    required: true
  },
  description: String,
  estimatedCost: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Hire', hireSchema);
