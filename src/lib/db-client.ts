import { connectToDatabase } from './db';
import User, { IUser } from '../models/User';
import Vendor, { IVendor } from '../models/Vendor';
import Payout, { IPayout, PayoutStatus, PayoutMode } from '../models/Payout';
import AuditLog, { IAuditLog, AuditLogAction } from '../models/AuditLog';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Define the in-memory database interface for persistence across requests in development
interface InMemoryDB {
  users: any[];
  vendors: any[];
  payouts: any[];
  auditLogs: any[];
  initialized: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var mockDatabase: InMemoryDB | undefined;
}

if (!global.mockDatabase) {
  global.mockDatabase = {
    users: [],
    vendors: [],
    payouts: [],
    auditLogs: [],
    initialized: false,
  };
}

const mockDB = global.mockDatabase;

// Auto-seed in-memory DB with the required users if it is not initialized yet
if (!mockDB.initialized) {
  const salt = bcrypt.genSaltSync(10);
  mockDB.users = [
    {
      _id: 'user_ops_123',
      email: 'ops@demo.com',
      password: bcrypt.hashSync('ops123', salt),
      role: 'OPS',
      name: 'Operations Manager',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      _id: 'user_fin_123',
      email: 'finance@demo.com',
      password: bcrypt.hashSync('fin123', salt),
      role: 'FINANCE',
      name: 'Finance Approver',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
  mockDB.initialized = true;
  console.log('✔ Resilient In-Memory DB pre-populated with demo user credentials.');
}

// Helper to check if Mongoose is connected
let mongoConnected = false;
let mongoCheckAttempted = false;
let useMockFallback = false;

async function checkMongoConnection(): Promise<boolean> {
  if (mongoConnected) return true;
  if (mongoCheckAttempted) return !useMockFallback;

  mongoCheckAttempted = true;
  try {
    const conn = await connectToDatabase();
    if (conn && conn.connection.readyState === 1) {
      mongoConnected = true;
      useMockFallback = false;
      return true;
    }
  } catch (error) {
    useMockFallback = true;
    console.log('ℹ MongoDB not active. Running on Resilient In-Memory DB.');
  }
  return false;
}

export const dbClient = {
  isUsingMock: async () => {
    const connected = await checkMongoConnection();
    return !connected;
  },

  users: {
    findByEmail: async (email: string): Promise<any | null> => {
      const lowercaseEmail = email.toLowerCase().trim();
      if (await checkMongoConnection()) {
        return await User.findOne({ email: lowercaseEmail }).lean();
      }
      return mockDB.users.find((u) => u.email === lowercaseEmail) || null;
    },

    findById: async (id: string): Promise<any | null> => {
      if (await checkMongoConnection()) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await User.findById(id).lean();
      }
      return mockDB.users.find((u) => u._id === id) || null;
    },

    seedUsers: async (usersList: any[]) => {
      if (await checkMongoConnection()) {
        const emails = usersList.map((u) => u.email);
        await User.deleteMany({ email: { $in: emails } });
        for (const u of usersList) {
          const hashedPassword = bcrypt.hashSync(u.password, 10);
          await User.create({
            email: u.email,
            password: hashedPassword,
            role: u.role,
            name: u.name,
          });
        }
        return;
      }
      
      // In-Memory seed
      for (const u of usersList) {
        const hashedPassword = bcrypt.hashSync(u.password, 10);
        mockDB.users = mockDB.users.filter((item) => item.email !== u.email);
        mockDB.users.push({
          _id: `user_mock_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          email: u.email,
          password: hashedPassword,
          role: u.role,
          name: u.name,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }
  },

  vendors: {
    findAll: async (): Promise<any[]> => {
      if (await checkMongoConnection()) {
        return await Vendor.find({}).sort({ name: 1 }).lean();
      }
      return [...mockDB.vendors].sort((a, b) => a.name.localeCompare(b.name));
    },

    findById: async (id: string): Promise<any | null> => {
      if (await checkMongoConnection()) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await Vendor.findById(id).lean();
      }
      return mockDB.vendors.find((v) => v._id === id) || null;
    },

    create: async (vendorData: {
      name: string;
      upi_id?: string;
      bank_account?: string;
      ifsc?: string;
      is_active?: boolean;
    }): Promise<any> => {
      if (await checkMongoConnection()) {
        return await Vendor.create(vendorData);
      }
      
      const newVendor = {
        _id: `vendor_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        name: vendorData.name,
        upi_id: vendorData.upi_id || '',
        bank_account: vendorData.bank_account || '',
        ifsc: vendorData.ifsc || '',
        is_active: vendorData.is_active !== false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockDB.vendors.push(newVendor);
      return newVendor;
    }
  },

  payouts: {
    findAll: async (filters?: { vendor_id?: string; status?: string }): Promise<any[]> => {
      if (await checkMongoConnection()) {
        const query: any = {};
        if (filters?.vendor_id) query.vendor_id = filters.vendor_id;
        if (filters?.status) query.status = filters.status;
        return await Payout.find(query)
          .populate('vendor_id')
          .populate({ path: 'created_by', select: 'name email role' })
          .sort({ createdAt: -1 })
          .lean();
      }

      let list = [...mockDB.payouts];
      if (filters?.vendor_id) {
        list = list.filter((p) => String(p.vendor_id) === filters.vendor_id);
      }
      if (filters?.status) {
        list = list.filter((p) => p.status === filters.status);
      }

      // Populate mock data
      return list.map((p) => {
        const vendor = mockDB.vendors.find((v) => v._id === String(p.vendor_id)) || { name: 'Unknown Vendor' };
        const creator = mockDB.users.find((u) => u._id === String(p.created_by)) || { name: 'Unknown User', email: '', role: 'OPS' };
        return {
          ...p,
          vendor_id: vendor,
          created_by: {
            _id: creator._id,
            name: creator.name,
            email: creator.email,
            role: creator.role,
          },
        };
      }).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    },

    findById: async (id: string): Promise<any | null> => {
      if (await checkMongoConnection()) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await Payout.findById(id)
          .populate('vendor_id')
          .populate({ path: 'created_by', select: 'name email role' })
          .lean();
      }

      const p = mockDB.payouts.find((item) => item._id === id);
      if (!p) return null;

      const vendor = mockDB.vendors.find((v) => v._id === String(p.vendor_id)) || { name: 'Unknown Vendor' };
      const creator = mockDB.users.find((u) => u._id === String(p.created_by)) || { name: 'Unknown User', email: '', role: 'OPS' };

      return {
        ...p,
        vendor_id: vendor,
        created_by: {
          _id: creator._id,
          name: creator.name,
          email: creator.email,
          role: creator.role,
        },
      };
    },

    create: async (payoutData: {
      vendor_id: string;
      amount: number;
      mode: PayoutMode;
      note?: string;
      created_by: string;
    }): Promise<any> => {
      if (await checkMongoConnection()) {
        const newPayout = await Payout.create({
          vendor_id: new mongoose.Types.ObjectId(payoutData.vendor_id),
          amount: payoutData.amount,
          mode: payoutData.mode,
          note: payoutData.note || '',
          status: 'Draft',
          created_by: new mongoose.Types.ObjectId(payoutData.created_by),
        });
        return newPayout;
      }

      const newPayout = {
        _id: `payout_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        vendor_id: payoutData.vendor_id,
        amount: payoutData.amount,
        mode: payoutData.mode,
        note: payoutData.note || '',
        status: 'Draft' as PayoutStatus,
        decision_reason: '',
        created_by: payoutData.created_by,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockDB.payouts.push(newPayout);
      return newPayout;
    },

    updateStatus: async (
      id: string,
      status: PayoutStatus,
      decision_reason?: string
    ): Promise<any | null> => {
      if (await checkMongoConnection()) {
        const update: any = { status };
        if (decision_reason !== undefined) {
          update.decision_reason = decision_reason;
        }
        return await Payout.findByIdAndUpdate(id, update, { new: true });
      }

      const p = mockDB.payouts.find((item) => item._id === id);
      if (!p) return null;

      p.status = status;
      if (decision_reason !== undefined) {
        p.decision_reason = decision_reason;
      }
      p.updatedAt = new Date();
      return p;
    }
  },

  auditLogs: {
    findByPayoutId: async (payoutId: string): Promise<any[]> => {
      if (await checkMongoConnection()) {
        return await AuditLog.find({ payout_id: new mongoose.Types.ObjectId(payoutId) })
          .populate({ path: 'performed_by', select: 'name email role' })
          .sort({ timestamp: 1 })
          .lean();
      }

      const list = mockDB.auditLogs.filter((log) => String(log.payout_id) === payoutId);
      return list.map((log) => {
        const user = mockDB.users.find((u) => u._id === String(log.performed_by)) || { name: 'Unknown User', email: '', role: 'OPS' };
        return {
          ...log,
          performed_by: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        };
      }).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    },

    create: async (logData: {
      payout_id: string;
      action: AuditLogAction;
      performed_by: string;
      old_status: string;
      new_status: string;
    }): Promise<any> => {
      if (await checkMongoConnection()) {
        return await AuditLog.create({
          payout_id: new mongoose.Types.ObjectId(logData.payout_id),
          action: logData.action,
          performed_by: new mongoose.Types.ObjectId(logData.performed_by),
          old_status: logData.old_status,
          new_status: logData.new_status,
        });
      }

      const newLog = {
        _id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        payout_id: logData.payout_id,
        action: logData.action,
        performed_by: logData.performed_by,
        old_status: logData.old_status,
        new_status: logData.new_status,
        timestamp: new Date(),
      };
      mockDB.auditLogs.push(newLog);
      return newLog;
    }
  }
};
