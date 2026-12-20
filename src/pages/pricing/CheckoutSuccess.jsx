import React from 'react';
import { Link } from 'react-router-dom';
import { Construction, ArrowLeft } from 'lucide-react';

/**
 * Payment checkout routes are disabled while payments are in development.
 * IMPORTANT: The previous client-side `profiles.is_pro = true` PATCH has been removed.
 */
export default function CheckoutSuccess() {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center mx-auto border border-amber-200/80 shadow-sm">
        <Construction className="h-8 w-8" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold font-heading text-zinc-900">
          Payments Currently in Development
        </h1>
        <p className="text-sm text-zinc-600 leading-relaxed max-w-md mx-auto">
          We are currently in development — Payments &amp; Pro plans coming soon. No charges have been processed and account plans are not updated automatically.
        </p>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/pricing"
          className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2 min-h-[44px]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Pricing</span>
        </Link>
        <Link
          to="/dashboard"
          className="w-full sm:w-auto px-5 py-2.5 bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 rounded-xl text-sm font-semibold transition min-h-[44px] flex items-center justify-center"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
