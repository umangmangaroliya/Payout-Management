'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { useAuthStore } from '@/store/auth-store';
import { PlusCircle, Loader2, Sparkles, Building2, HelpCircle } from 'lucide-react';
import Link from 'next/link';

export default function VendorsListPage() {
  const user = useAuthStore((state) => state.user);

  // Fetch the vendors
  const { data: vendors, isLoading, error } = useQuery<any[]>({
    queryKey: ['vendors'],
    queryFn: async () => {
      const res: any = await api.get('/vendors');
      return res.data?.vendors || [];
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 p-6 border border-rose-900/30 rounded-2xl bg-rose-950/10 text-rose-300">
        Failed to retrieve vendors list. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 uppercase tracking-wider">
            Vendors Directory
          </h2>
          <p className="text-sm text-zinc-400">
            View, audit, and register corporate vendors for processing payout operations.
          </p>
        </div>
        {user?.role === 'OPS' && (
          <Link
            href="/dashboard/vendors/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all w-fit cursor-pointer"
          >
            <PlusCircle className="h-4.5 w-4.5" />
            Register Vendor
          </Link>
        )}
      </div>

      {/* Vendors list table container */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-900/10 overflow-hidden shadow-xl">
        {vendors && vendors.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950/50 text-zinc-400 font-bold uppercase tracking-wider text-xs">
                  <th className="p-4 pl-6">Vendor Name</th>
                  <th className="p-4">Payment UPI ID</th>
                  <th className="p-4">Bank Account Details</th>
                  <th className="p-4">IFSC Code</th>
                  <th className="p-4 pr-6 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 bg-zinc-950/10">
                {vendors.map((v: any) => (
                  <tr
                    key={v._id}
                    className="hover:bg-zinc-800/10 transition-colors"
                  >
                    <td className="p-4 pl-6 font-semibold text-zinc-200">
                      <div className="flex items-center gap-2.5">
                        <Building2 className="h-4.5 w-4.5 text-zinc-500" />
                        {v.name}
                      </div>
                    </td>
                    <td className="p-4 font-mono text-zinc-300">
                      {v.upi_id ? v.upi_id : <span className="text-zinc-600 font-sans">—</span>}
                    </td>
                    <td className="p-4 font-mono text-zinc-300">
                      {v.bank_account ? v.bank_account : <span className="text-zinc-600 font-sans">—</span>}
                    </td>
                    <td className="p-4 font-mono text-zinc-300">
                      {v.ifsc ? v.ifsc : <span className="text-zinc-600 font-sans">—</span>}
                    </td>
                    <td className="p-4 pr-6 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          v.is_active
                            ? 'bg-emerald-950/60 border-emerald-500/20 text-emerald-400'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                        }`}
                      >
                        {v.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-full border border-zinc-800 bg-zinc-950/30 flex items-center justify-center text-zinc-600">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h4 className="text-sm font-semibold text-zinc-300">No Vendors Registered</h4>
              <p className="text-xs text-zinc-500 leading-relaxed">
                The vendors database is currently empty. Registrations are required prior to drafting payouts.
              </p>
            </div>
            {user?.role === 'OPS' && (
              <Link
                href="/dashboard/vendors/new"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/50 active:scale-[0.98] transition-all"
              >
                <PlusCircle className="h-4 w-4 text-indigo-400" />
                Register First Vendor
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
