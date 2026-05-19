'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import api from '@/services/api';
import { useAuthStore } from '@/store/auth-store';
import { useToast } from '@/components/ui/toast';
import {
  ArrowLeft,
  Loader2,
  Building2,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  User,
  History,
  CornerDownRight,
  ShieldCheck,
  Ban,
  FileCheck,
  AlertOctagon,
} from 'lucide-react';
import Link from 'next/link';

export default function PayoutDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const id = params.id as string;

  // Modal State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  // Fetch payout details and logs
  const { data, isLoading, error } = useQuery({
    queryKey: ['payout-detail', id],
    queryFn: async () => {
      const res: any = await api.get(`/payouts/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const queryPayload = data || {};
  const payout = queryPayload.payout;
  const auditLogs = queryPayload.auditLogs || [];

  // Submit Mutation (OPS only: Draft -> Submitted)
  const submitMutation = useMutation({
    mutationFn: async () => {
      return await api.post(`/payouts/${id}/submit`);
    },
    onSuccess: () => {
      toast('Payout request submitted successfully!', 'success');
      queryClient.invalidateQueries({ queryKey: ['payout-detail', id] });
    },
    onError: (err: any) => {
      toast(err.message || 'Failed to submit payout', 'error');
    },
  });

  // Approve Mutation (FINANCE only: Submitted -> Approved)
  const approveMutation = useMutation({
    mutationFn: async () => {
      return await api.post(`/payouts/${id}/approve`);
    },
    onSuccess: () => {
      toast('Payout request approved!', 'success');
      queryClient.invalidateQueries({ queryKey: ['payout-detail', id] });
    },
    onError: (err: any) => {
      toast(err.message || 'Failed to approve payout', 'error');
    },
  });

  // Reject Mutation (FINANCE only: Submitted -> Rejected)
  const rejectMutation = useMutation({
    mutationFn: async (reason: string) => {
      return await api.post(`/payouts/${id}/reject`, { decision_reason: reason });
    },
    onSuccess: () => {
      toast('Payout request rejected with comments.', 'success');
      setRejectModalOpen(false);
      setRejectReason('');
      setRejectError('');
      queryClient.invalidateQueries({ queryKey: ['payout-detail', id] });
    },
    onError: (err: any) => {
      toast(err.message || 'Failed to reject payout', 'error');
    },
  });

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      setRejectError('A formal rejection reason is mandatory.');
      return;
    }
    if (rejectReason.length < 5) {
      setRejectError('Please specify a detailed reason (minimum 5 characters).');
      return;
    }
    rejectMutation.mutate(rejectReason);
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-950/60 border-emerald-500/20 text-emerald-400';
      case 'Submitted':
        return 'bg-amber-950/60 border-amber-500/20 text-amber-400';
      case 'Rejected':
        return 'bg-rose-950/60 border-rose-500/20 text-rose-400';
      default:
        return 'bg-zinc-900 border-zinc-800 text-zinc-400';
    }
  };

  const getLogIcon = (action: string) => {
    switch (action) {
      case 'APPROVED':
        return <CheckCircle className="h-4 w-4 text-emerald-400" />;
      case 'REJECTED':
        return <XCircle className="h-4 w-4 text-rose-400" />;
      case 'SUBMITTED':
        return <FileCheck className="h-4 w-4 text-amber-400" />;
      default:
        return <Clock className="h-4 w-4 text-zinc-400" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (error || !payout) {
    return (
      <div className="text-center py-20 p-6 border border-rose-900/30 rounded-2xl bg-rose-950/10 text-rose-350">
        Payout record could not be retrieved. It may have been deleted or the ID is invalid.
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl relative">
      {/* Back Link & Title */}
      <div className="space-y-2">
        <Link
          href="/dashboard/payouts"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition-colors uppercase tracking-wider focus:outline-none"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Payouts Log
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-zinc-100 uppercase tracking-wider">
              Payout Transaction File
            </h2>
            <p className="text-xs text-zinc-500 font-mono">ID: {payout._id}</p>
          </div>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border w-fit ${getStatusBadgeStyle(
              payout.status
            )}`}
          >
            {payout.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details Card & Action Deck */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Transaction Card */}
          <div className="p-6 md:p-8 rounded-2xl border border-zinc-900 bg-zinc-900/10 shadow-xl space-y-6">
            <div className="flex justify-between items-start border-b border-zinc-900 pb-5">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Target Vendor Registry
                </span>
                <h3 className="text-lg font-bold text-zinc-200 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-indigo-400" />
                  {payout.vendor_id?.name || 'Unknown Vendor'}
                </h3>
              </div>
              <div className="text-right space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Gross Amount
                </span>
                <p className="text-2xl font-extrabold text-zinc-100">
                  ₹{payout.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            {/* Sub details lists */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                  Payment Method
                </span>
                <span className="font-semibold text-zinc-300 font-mono bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800/40 text-xs">
                  {payout.mode}
                </span>
              </div>

              {payout.vendor_id?.upi_id ? (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                    VPA UPI ID
                  </span>
                  <p className="font-mono text-zinc-300 select-all">{payout.vendor_id.upi_id}</p>
                </div>
              ) : (
                <>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                      Bank Account
                    </span>
                    <p className="font-mono text-zinc-300 select-all">{payout.vendor_id?.bank_account}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                      IFSC Code
                    </span>
                    <p className="font-mono text-zinc-300 select-all">{payout.vendor_id?.ifsc}</p>
                  </div>
                </>
              )}

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                  Created By
                </span>
                <p className="text-zinc-300 font-semibold flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-zinc-500" />
                  {payout.created_by?.name || 'Operations Officer'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                  Initiation Time
                </span>
                <p className="text-zinc-300 font-semibold flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                  {new Date(payout.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Note Memo */}
            {payout.note && (
              <div className="p-4 rounded-xl bg-zinc-950/40 border border-zinc-900 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
                  Operational Reference Memo (Note)
                </span>
                <p className="text-xs text-zinc-400 leading-relaxed italic">
                  "{payout.note}"
                </p>
              </div>
            )}

            {/* Rejection notice panel */}
            {payout.status === 'Rejected' && payout.decision_reason && (
              <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/20 space-y-2 text-rose-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 block flex items-center gap-1.5">
                  <AlertOctagon className="h-3.5 w-3.5" />
                  Finance Rejection Justification
                </span>
                <p className="text-xs leading-relaxed italic">
                  "{payout.decision_reason}"
                </p>
              </div>
            )}
          </div>

          {/* Action Decks (Dynamic buttons based on RBAC and Status) */}
          <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-900/10 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Workstation Actions
            </h4>

            {/* Case A: Payout is Draft, User is OPS */}
            {payout.status === 'Draft' && user?.role === 'OPS' && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/10">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    OPS Officer Actions
                  </p>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Submit this draft to dispatch it to the Finance approval queue.
                  </p>
                </div>
                <button
                  onClick={() => submitMutation.mutate()}
                  disabled={submitMutation.isPending}
                  className="w-full sm:w-fit inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] transition-all shadow-md shadow-indigo-500/10 cursor-pointer disabled:opacity-50"
                >
                  {submitMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    'Submit Request'
                  )}
                </button>
              </div>
            )}

            {/* Case B: Payout is Submitted, User is FINANCE */}
            {payout.status === 'Submitted' && user?.role === 'FINANCE' && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-zinc-950/40 border border-zinc-900">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                    Finance Controller Action Queue
                  </p>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Verify account parameters, then Approve the disbursement or Reject it.
                  </p>
                </div>
                <div className="flex gap-3 w-full sm:w-fit shrink-0">
                  {/* Reject button */}
                  <button
                    onClick={() => setRejectModalOpen(true)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 border border-rose-900/30 hover:border-rose-700/50 bg-rose-950/20 active:scale-[0.98] transition-all cursor-pointer focus:outline-none"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    Reject
                  </button>

                  {/* Approve button */}
                  <button
                    onClick={() => approveMutation.mutate()}
                    disabled={approveMutation.isPending}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] transition-all shadow-md shadow-emerald-500/10 cursor-pointer disabled:opacity-50 focus:outline-none"
                  >
                    {approveMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Approve
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Case C: No actions available */}
            {((payout.status === 'Draft' && user?.role !== 'OPS') ||
              (payout.status === 'Submitted' && user?.role !== 'FINANCE') ||
              payout.status === 'Approved' ||
              payout.status === 'Rejected') && (
              <p className="text-xs text-zinc-500 leading-relaxed italic">
                There are no actions available for your role on this payout request in its current state.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Visual Audit Trail Timeline */}
        <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-900/10 shadow-xl space-y-6">
          <h3 className="text-md font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-4">
            <History className="h-4.5 w-4.5 text-indigo-400" />
            Audit Ledger Trail
          </h3>

          <div className="relative pl-6 border-l border-zinc-800 space-y-8 py-2">
            {auditLogs && auditLogs.length > 0 ? (
              auditLogs.map((log: any, idx: number) => (
                <div key={log._id || idx} className="relative group">
                  {/* Timeline indicator node */}
                  <span className="absolute -left-[31px] top-1.5 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-zinc-950 border border-zinc-850 group-hover:border-zinc-700 transition-colors">
                    {getLogIcon(log.action)}
                  </span>

                  <div className="space-y-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
                        {log.action}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-medium">
                        {new Date(log.timestamp || log.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400">
                      Executed by <span className="font-semibold text-zinc-300">{log.performed_by?.name || 'Operator'}</span>
                    </p>

                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 pt-0.5">
                      <CornerDownRight className="h-3 w-3" />
                      <span className="font-medium font-mono">{log.old_status}</span>
                      <span>→</span>
                      <span className="font-semibold font-mono text-zinc-300">{log.new_status}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-zinc-500 italic py-4">No audit ledgers recorded.</p>
            )}
          </div>
        </div>
      </div>

      {/* Rejection Reason Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setRejectModalOpen(false)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-md p-6 rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl space-y-4 z-10">
            <div className="space-y-1">
              <h3 className="text-md font-bold text-zinc-150 uppercase tracking-wider flex items-center gap-2">
                <Ban className="h-4.5 w-4.5 text-rose-400" />
                Reject Payout Request
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Provide a detailed justification for rejecting this payout. This reason will be logged on the ledger and returned to Operations.
              </p>
            </div>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <div className="space-y-1">
                <textarea
                  rows={4}
                  value={rejectReason}
                  onChange={(e) => {
                    setRejectReason(e.target.value);
                    if (e.target.value.trim()) setRejectError('');
                  }}
                  placeholder="E.g., Vendor banking credentials require manual Verification. Please update details..."
                  className={`w-full px-4 py-3 rounded-xl bg-zinc-950 border text-xs text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 resize-none transition-all ${
                    rejectError
                      ? 'border-rose-500/50 focus:ring-rose-500/30'
                      : 'border-zinc-800 focus:ring-indigo-500/20'
                  }`}
                  disabled={rejectMutation.isPending}
                />
                {rejectError && (
                  <p className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                    <AlertOctagon className="h-3 w-3" />
                    {rejectError}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setRejectModalOpen(false);
                    setRejectReason('');
                    setRejectError('');
                  }}
                  disabled={rejectMutation.isPending}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-zinc-800 hover:bg-zinc-800/30 text-zinc-400 hover:text-zinc-200 transition-all focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={rejectMutation.isPending}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 active:scale-[0.98] transition-all disabled:opacity-50 focus:outline-none cursor-pointer"
                >
                  {rejectMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    'Confirm Rejection'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
