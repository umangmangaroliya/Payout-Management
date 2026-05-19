import mongoose, { Schema, Document, Model } from 'mongoose';

export type PayoutMode = 'UPI' | 'IMPS' | 'NEFT';
export type PayoutStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected';

export interface IPayout extends Document {
  vendor_id: mongoose.Types.ObjectId;
  amount: number;
  mode: PayoutMode;
  note?: string;
  status: PayoutStatus;
  decision_reason?: string;
  created_by: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PayoutSchema: Schema<IPayout> = new Schema(
  {
    vendor_id: {
      type: Schema.Types.ObjectId,
      ref: 'Vendor',
      required: [true, 'Vendor is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    mode: {
      type: String,
      enum: ['UPI', 'IMPS', 'NEFT'],
      required: [true, 'Payout mode is required'],
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Draft', 'Submitted', 'Approved', 'Rejected'],
      default: 'Draft',
    },
    decision_reason: {
      type: String,
      trim: true,
      // Custom validation logic can be added, but we'll enforce this in route logic/validators too
      default: '',
    },
    created_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator is required'],
    },
  },
  {
    timestamps: true,
  }
);

const Payout: Model<IPayout> = mongoose.models.Payout || mongoose.model<IPayout>('Payout', PayoutSchema);

export default Payout;
