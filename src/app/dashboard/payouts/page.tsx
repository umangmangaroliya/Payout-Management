'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { useAuthStore } from '@/store/auth-store';
import { PlusCircle, Loader2, Search, Receipt, ArrowRightCircle } from 'lucide-react';
import Link from 'next/link';

export default function PayoutsListPage() {
  const user = useAuthStore((state) => state.user);

  // Filter States
  const [vendorFilter, setVendorFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Fetch active/all vendors for the filter dropdown
  const { data: vendors } = useQuery<any[]>({
    queryKey: ['vendors-filter'],
    queryFn: async () => {
      const res: any = await api.get('/vendors');
      return res.data?.vendors || [];
    },
  });

  // Fetch Payouts with filters active
  const { data: payouts, isLoading, error } = useQuery<any[]>({
    queryKey: ['payouts', vendorFilter, statusFilter],
    queryFn: async () => {
      let url = '/payouts?';
      if (vendorFilter) url += `vendor_id=${vendorFilter}&`;
      if (statusFilter) url += `status=${statusFilter}&`;
      
      const res: any = await api.get(url);
      return res.data?.payouts || [];
    },
  });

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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 uppercase tracking-wider">
            Payout Transactions
          </h2>
          <p className="text-sm text-zinc-400">
            Track and process payouts, configure approval flows, and audit actions.
          </p>
        </div>
        {user?.role === 'OPS' && (
          <Link
            href="/dashboard/payouts/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all w-fit cursor-pointer"
          >
            <PlusCircle className="h-4.5 w-4.5" />
            New Payout
          </Link>
        )}
      </div>

      {/* Interactive Filters Panel */}
      <div className="p-4 rounded-xl border border-zinc-900 bg-zinc-950/50 flex flex-col md:flex-row gap-4 items-end">
        {/* Vendor Dropdown Filter */}
        <div className="w-full md:w-64 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
            Filter by Vendor
          </label>
          <select
            value={vendorFilter}
            onChange={(e) => setVendorFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 cursor-pointer"
          >
            <option value="">All Registered Vendors</option>
            {vendors?.map((v) => (
              <option key={v._id} value={v._id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Dropdown Filter */}
        <div className="w-full md:w-56 space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
            Filter by Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 cursor-pointer"
          >
            <option value="">All Request Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Submitted">Submitted (Awaiting Approval)</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Reset Filter Button */}
        {(vendorFilter || statusFilter) && (
          <button
            onClick={() => {
              setVendorFilter('');
              setStatusFilter('');
            }}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 py-2.5 transition-colors focus:outline-none cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Main List Container */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-900/10 overflow-hidden shadow-xl">
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-rose-400 text-sm">
            An error occurred while loading transaction logs. Please reload.
          </div>
        ) : payouts && payouts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950/50 text-zinc-400 font-bold uppercase tracking-wider text-xs">
                  <th className="p-4 pl-6">Target Vendor</th>
                  <th className="p-4">Requested Amount</th>
                  <th className="p-4 text-center">Payment Mode</th>
                  <th className="p-4">Created By</th>
                  <th className="p-4">Initiated Date</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 bg-zinc-950/10">
                {payouts.map((p) => (
                  <tr
                    key={p._id}
                    className="hover:bg-zinc-800/10 transition-colors group"
                  >
                    <td className="p-4 pl-6 font-semibold text-zinc-200">
                      <div className="space-y-0.5">
                        <p>{p.vendor_id?.name || 'Unknown Vendor'}</p>
                        {p.note && (
                          <p className="text-[11px] text-zinc-500 font-normal truncate max-w-xs">
                            {p.note}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-bold text-zinc-200">
                      ₹{p.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4 text-center font-mono text-xs text-zinc-400">
                      <span className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800/50">
                        {p.mode}
                      </span>
                    </td>
                    <td className="p-4 text-zinc-300 font-medium">
                      {p.created_by?.name || 'OPS'}
                    </td>
                    <td className="p-4 text-zinc-500 text-xs">
                      {new Date(p.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="p-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getStatusBadgeStyle(
                          p.status
                        )}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <Link
                        href={`/dashboard/payouts/${p._id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:underline cursor-pointer"
                      >
                        Review
                        <ArrowRightCircle className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center p-16 text-center space-y-4">
            <div className="w-12 h-12 rounded-full border border-zinc-800 bg-zinc-950/30 flex items-center justify-center text-zinc-600">
              <Receipt className="h-6 w-6" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h4 className="text-sm font-semibold text-zinc-300">No Transactions Located</h4>
              <p className="text-xs text-zinc-500 leading-relaxed">
                We couldn't locate any payout requests matching the selected filters.
              </p>
            </div>
            {user?.role === 'OPS' && !vendorFilter && !statusFilter && (
              <Link
                href="/dashboard/payouts/new"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/50 active:scale-[0.98] transition-all"
              >
                <PlusCircle className="h-4 w-4 text-indigo-400" />
                Draft First Payout
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
