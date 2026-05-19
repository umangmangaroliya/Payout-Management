'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { useAuthStore } from '@/store/auth-store';
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  FileEdit,
  ArrowUpRight,
  PlusCircle,
  UserPlus,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardSummaryPage() {
  const user = useAuthStore((state) => state.user);

  // Fetch all payouts to calculate analytics
  const { data, isLoading } = useQuery({
    queryKey: ['payouts-summary'],
    queryFn: async () => {
      const res: any = await api.get('/payouts');
      return res.data?.payouts || [];
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  const payouts = data || [];

  // Metrics calculations
  const totalVolume = payouts.length;
  
  const approvedPayouts = payouts.filter((p: any) => p.status === 'Approved');
  const totalApprovedAmount = approvedPayouts.reduce((acc: number, p: any) => acc + p.amount, 0);

  const pendingPayouts = payouts.filter((p: any) => p.status === 'Submitted');
  const totalPendingAmount = pendingPayouts.reduce((acc: number, p: any) => acc + p.amount, 0);

  const draftPayouts = payouts.filter((p: any) => p.status === 'Draft');
  const rejectedPayouts = payouts.filter((p: any) => p.status === 'Rejected');

  const stats = [
    {
      name: 'Approved Payouts',
      value: `₹${totalApprovedAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      sub: `${approvedPayouts.length} Transactions approved`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      name: 'Awaiting Approval',
      value: `₹${totalPendingAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      sub: `${pendingPayouts.length} Actionable requests`,
      icon: Clock,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
    },
    {
      name: 'Draft Requests',
      value: `${draftPayouts.length}`,
      sub: 'Saved and unsubmitted',
      icon: FileEdit,
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10 border-indigo-500/20',
    },
    {
      name: 'Rejected Payouts',
      value: `${rejectedPayouts.length}`,
      sub: 'Required revision',
      icon: XCircle,
      color: 'text-rose-400',
      bgColor: 'bg-rose-500/10 border-rose-500/20',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-2xl border border-zinc-900 bg-gradient-to-r from-zinc-900/60 to-zinc-900/20 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold text-zinc-100 flex items-center gap-2">
            Welcome back, {user?.name}!
          </h2>
          <p className="text-sm text-zinc-400">
            Monitor and process corporate payouts securely with full transaction auditing.
          </p>
        </div>

        {user?.role === 'OPS' && (
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/payouts/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all"
            >
              <PlusCircle className="h-4.5 w-4.5" />
              New Payout
            </Link>
            <Link
              href="/dashboard/vendors/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/50 hover:border-zinc-600 active:scale-[0.98] transition-all"
            >
              <UserPlus className="h-4.5 w-4.5" />
              Register Vendor
            </Link>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item) => (
          <div
            key={item.name}
            className={`p-6 rounded-2xl border ${item.bgColor} shadow-lg flex flex-col justify-between h-40`}
          >
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {item.name}
              </span>
              <item.icon className={`h-5 w-5 ${item.color}`} />
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold text-zinc-100 truncate">{item.value}</div>
              <div className="text-xs text-zinc-500 font-medium truncate">{item.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main content grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Transactions List */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-zinc-900 bg-zinc-900/10 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-md font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-indigo-400" />
              Recent Requests
            </h3>
            <Link
              href="/dashboard/payouts"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 hover:underline"
            >
              View all
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {payouts.slice(0, 4).length > 0 ? (
              payouts.slice(0, 4).map((p: any) => (
                <Link
                  href={`/dashboard/payouts/${p._id}`}
                  key={p._id}
                  className="flex items-center justify-between p-4 rounded-xl border border-zinc-900 bg-zinc-950/40 hover:bg-zinc-800/15 hover:border-zinc-800 transition-all group"
                >
                  <div className="space-y-1 min-w-0 pr-3">
                    <p className="text-sm font-semibold text-zinc-200 truncate">
                      {p.vendor_id?.name || 'Unknown Vendor'}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 font-semibold uppercase">
                      <span>{p.mode}</span>
                      <span>•</span>
                      <span>By {p.created_by?.name || 'OPS'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4.5 shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-bold text-zinc-200">
                        ₹{p.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-[10px] text-zinc-500 font-medium">
                        {new Date(p.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                        p.status === 'Approved'
                          ? 'bg-emerald-950/60 border-emerald-500/20 text-emerald-400'
                          : p.status === 'Submitted'
                          ? 'bg-amber-950/60 border-amber-500/20 text-amber-400'
                          : p.status === 'Rejected'
                          ? 'bg-rose-950/60 border-rose-500/20 text-rose-400'
                          : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-10 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/20 text-zinc-500 text-sm">
                No payout transactions registered yet.
              </div>
            )}
          </div>
        </div>

        {/* Informative Sidebar Cards */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-900/10 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              System Guidelines
            </h4>
            <div className="space-y-4 text-xs leading-relaxed text-zinc-400">
              <div className="space-y-1">
                <p className="font-semibold text-zinc-300">Operations Workflow:</p>
                <p>Create a payout as a **Draft** first. Once all fields are reviewed, click **Submit** to make it actionable for Finance.</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-zinc-300">Finance Workflow:</p>
                <p>Verify details under submitted payouts. You can **Approve** directly, or **Reject** with a mandatory justification reason.</p>
              </div>
              <div className="space-y-1 border-t border-zinc-900 pt-3">
                <p className="font-semibold text-zinc-300">Audit Security:</p>
                <p>Every change in status yields an immutable audit trail entry logged on the database ledger.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
