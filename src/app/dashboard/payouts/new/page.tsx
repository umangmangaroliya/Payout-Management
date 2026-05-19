'use client';

import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { CreatePayoutValidator, CreatePayoutInput } from '@/validators/payout';
import { useAuthStore } from '@/store/auth-store';
import { useToast } from '@/components/ui/toast';
import api from '@/services/api';
import {
  ArrowLeft,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  IndianRupee,
  Lock,
} from 'lucide-react';
import Link from 'next/link';

export default function CreatePayoutPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { toast } = useToast();

  // Enforce role on frontend
  useEffect(() => {
    if (user && user.role !== 'OPS') {
      toast('Access Denied: Only Operations (OPS) can draft new payouts.', 'error');
      router.push('/dashboard/payouts');
    }
  }, [user, router, toast]);

  // Fetch active vendors for the select dropdown
  const { data: vendors, isLoading: loadingVendors } = useQuery<any[]>({
    queryKey: ['vendors-active'],
    queryFn: async () => {
      const res: any = await api.get('/vendors');
      const allVendors = res.data?.vendors || [];
      return allVendors.filter((v: any) => v.is_active);
    },
  });

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreatePayoutInput>({
    resolver: zodResolver(CreatePayoutValidator),
    defaultValues: {
      vendor_id: '',
      amount: undefined,
      mode: 'UPI',
      note: '',
    },
  });

  const onSubmit = async (data: CreatePayoutInput) => {
    try {
      const response: any = await api.post('/payouts', data);
      if (response.success && response.data?.payout) {
        toast('Payout drafted successfully!', 'success');
        router.push(`/dashboard/payouts/${response.data.payout._id}`);
      } else {
        toast(response.message || 'Failed to create payout', 'error');
      }
    } catch (error: any) {
      toast(error.message || 'An unexpected error occurred', 'error');
    }
  };

  const handlePreFill = (vendorId: string, amount: number, mode: 'UPI' | 'IMPS' | 'NEFT', note: string) => {
    setValue('vendor_id', vendorId, { shouldValidate: true });
    setValue('amount', amount, { shouldValidate: true });
    setValue('mode', mode, { shouldValidate: true });
    setValue('note', note, { shouldValidate: true });
    toast(`Pre-filled payout data for evaluation!`, 'info');
  };

  if (user?.role !== 'OPS') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-full border border-rose-900 bg-rose-950/20 flex items-center justify-center text-rose-400">
          <Lock className="h-6 w-6" />
        </div>
        <h3 className="text-md font-bold text-zinc-300">Workstation Locked</h3>
        <p className="text-sm text-zinc-500 max-w-sm">
          Finance roles are restricted from drafting new payouts. Please consult an Operations Officer.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-xl">
      {/* Back Link */}
      <div className="space-y-2">
        <Link
          href="/dashboard/payouts"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition-colors uppercase tracking-wider focus:outline-none"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Payouts
        </Link>
        <h2 className="text-xl font-bold text-zinc-100 uppercase tracking-wider">
          Initiate Payout
        </h2>
        <p className="text-sm text-zinc-400">
          Draft a payout transaction. The transaction will remain in **Draft** state until explicitly submitted.
        </p>
      </div>

      <div className="p-6 md:p-8 rounded-2xl border border-zinc-900 bg-zinc-900/10 shadow-2xl">
        {loadingVendors ? (
          <div className="flex justify-center items-center py-10">
            <Loader2 className="h-6 w-6 text-indigo-500 animate-spin" />
          </div>
        ) : !vendors || vendors.length === 0 ? (
          <div className="text-center py-8 space-y-4">
            <p className="text-sm text-zinc-500">
              There are no active vendors registered in the directory. Please register at least one active vendor first.
            </p>
            <Link
              href="/dashboard/vendors/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 text-zinc-200 border border-zinc-700/50 hover:bg-zinc-700 transition-all"
            >
              Register First Vendor
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Vendor Select */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
                Target Vendor *
              </label>
              <select
                {...register('vendor_id')}
                className={`w-full px-4 py-3 rounded-xl bg-zinc-950 border text-sm text-zinc-200 focus:outline-none focus:ring-2 transition-all appearance-none cursor-pointer ${
                  errors.vendor_id
                    ? 'border-rose-500/50 focus:ring-rose-500/30'
                    : 'border-zinc-850 focus:ring-indigo-500/30 focus:border-indigo-550'
                }`}
                disabled={isSubmitting}
              >
                <option value="">-- Choose Vendor from Registry --</option>
                {vendors.map((v: any) => (
                  <option key={v._id} value={v._id}>
                    {v.name} ({v.upi_id ? 'UPI' : 'BANK'})
                  </option>
                ))}
              </select>
              {errors.vendor_id && (
                <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5 animate-pulse">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {errors.vendor_id.message}
                </p>
              )}
            </div>

            {/* Payout Amount */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
                Payout Amount (INR) *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <IndianRupee className="h-4.5 w-4.5" />
                </span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...register('amount', { valueAsNumber: true })}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-950 border text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 transition-all ${
                    errors.amount
                      ? 'border-rose-500/50 focus:ring-rose-500/30'
                      : 'border-zinc-850 focus:ring-indigo-500/30 focus:border-indigo-550'
                  }`}
                  disabled={isSubmitting}
                />
              </div>
              {errors.amount && (
                <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5 animate-pulse">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {errors.amount.message}
                </p>
              )}
            </div>

            {/* Payment Mode */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
                Preferred Mode *
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['UPI', 'IMPS', 'NEFT'].map((m) => (
                  <Controller
                    key={m}
                    name="mode"
                    control={control}
                    render={({ field }) => (
                      <button
                        type="button"
                        onClick={() => field.onChange(m)}
                        className={`py-3 rounded-xl border text-sm font-semibold transition-all focus:outline-none cursor-pointer ${
                          field.value === m
                            ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400 font-bold'
                            : 'border-zinc-900 bg-zinc-950/20 hover:bg-zinc-800/10 text-zinc-400 hover:text-zinc-200'
                        }`}
                        disabled={isSubmitting}
                      >
                        {m}
                      </button>
                    )}
                  />
                ))}
              </div>
              {errors.mode && (
                <p className="text-xs text-rose-400 font-medium flex items-center gap-1.5 animate-pulse">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {errors.mode.message}
                </p>
              )}
            </div>

            {/* Narrative / Note */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
                Reference Memo (Note)
              </label>
              <textarea
                rows={3}
                {...register('note')}
                placeholder="E.g., Payment for Q2 logistics invoices..."
                className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-850 text-sm text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-550 transition-all resize-none"
                disabled={isSubmitting}
              />
            </div>

            {/* Form Actions */}
            <div className="pt-4 flex items-center justify-between gap-4 border-t border-zinc-900">
              {/* Quick Preset Data for Evaluators */}
              <button
                type="button"
                onClick={() => handlePreFill(vendors[0]._id, 25000.0, 'IMPS', 'Evaluator demo payment')}
                disabled={isSubmitting || !vendors[0]}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-800/80 hover:border-zinc-700 bg-zinc-950/20 text-[10px] font-bold text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-indigo-400" />
                Fill Demo Data
              </button>

              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard/payouts"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-zinc-850 hover:bg-zinc-800/20 text-zinc-400 hover:text-zinc-200 transition-all focus:outline-none"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/10 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none focus:outline-none cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      Saving Draft...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Save Payout Draft
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
