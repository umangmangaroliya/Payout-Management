import mongoose, { Schema, Document, Model } from 'mongoose';

export type AuditLogAction = 'CREATED' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

export interface IAuditLog extends Document {
  payout_id: mongoose.Types.ObjectId;
  action: AuditLogAction;
  performed_by: mongoose.Types.ObjectId;
  old_status: string;
  new_status: string;
  timestamp: Date;
}

const AuditLogSchema: Schema<IAuditLog> = new Schema({
  payout_id: {
    type: Schema.Types.ObjectId,
    ref: 'Payout',
    required: [true, 'Payout ID is required'],
  },
  action: {
    type: String,
    enum: ['CREATED', 'SUBMITTED', 'APPROVED', 'REJECTED'],
    required: [true, 'Action is required'],
  },
  performed_by: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User who performed action is required'],
  },
  old_status: {
    type: String,
    required: [true, 'Old status is required'],
  },
  new_status: {
    type: String,
    required: [true, 'New status is required'],
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const AuditLog: Model<IAuditLog> = mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema, 'payout_audits');

export default AuditLog;
