import { useState } from 'react';
import { Check, Home, MessageCircle, Package, Search, Truck, XCircle } from 'lucide-react';
import { formatPKR } from '@/context/ShopContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface TrackedItem {
  name: string;
  quantity: number;
  unit_price: number;
  image: string | null;
}

interface TrackedOrder {
  order_number: string;
  status: string;
  total: number;
  payment_method: string;
  city: string;
  created_at: string;
  items: TrackedItem[];
}

const STEPS = [
  { status: 'pending', label: 'Order placed', Icon: Package },
  { status: 'confirmed', label: 'Confirmed', Icon: Check },
  { status: 'shipped', label: 'On the way', Icon: Truck },
  { status: 'delivered', label: 'Delivered', Icon: Home },
];

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Cash on Delivery',
  bank: 'Bank Transfer',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
  card: 'Card Payment (manual)',
};

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [mobile, setMobile] = useState('');
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!orderNumber.trim()) {
      setError('Please enter your order number.');
      return;
    }
    if (!mobile.trim()) {
      setError('Please enter the mobile number you used at checkout.');
      return;
    }
    if (!isSupabaseConfigured) {
      setError('Order tracking is temporarily unavailable. Please message us on WhatsApp 0340 2320338.');
      return;
    }
    setSearching(true);
    setSearched(false);
    setOrder(null);
    const { data, error: rpcError } = await supabase.rpc('track_order', {
      p_order_number: orderNumber.trim().toUpperCase(),
      p_mobile: mobile,
    });
    setSearching(false);
    setSearched(true);
    if (rpcError) {
      setError('Something went wrong while looking up your order. Please try again, or message us on WhatsApp 0340 2320338.');
      return;
    }
    const rows = (data ?? []) as TrackedOrder[];
    setOrder(rows.length > 0 ? rows[0] : null);
  };

  const currentStep = order ? STEPS.findIndex((s) => s.status === order.status) : -1;

  return (
    <div className="bg-cream-50 py-12">
      <div className="mx-auto max-w-3xl px-4 lg:px-8">
        <h1 className="font-heading text-3xl font-bold text-navy-600 sm:text-4xl">Track Your Order</h1>
        <p className="mt-3 text-navy-500">
          Enter your order number and the mobile number you used at checkout to see where your order is.
        </p>

        <div className="mt-8 rounded-2xl border border-cream-200 bg-white p-6 shadow-soft">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-semibold text-navy-600">Order Number</label>
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm uppercase outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                placeholder="e.g. A1B2C3D4"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-navy-600">Mobile Number</label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded-xl border border-cream-200 px-4 py-2.5 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                placeholder="The number you used at checkout"
              />
            </div>
            {error && <p className="text-sm font-semibold text-pink-500">{error}</p>}
            <button
              type="submit"
              disabled={searching}
              className="inline-flex items-center gap-2 rounded-full bg-sunshine-500 px-6 py-3 font-heading font-semibold text-navy-600 transition hover:bg-sunshine-400 disabled:opacity-50"
            >
              <Search className="h-5 w-5" /> {searching ? 'Searching…' : 'Track Order'}
            </button>
          </form>
        </div>

        {searched && !error && !order && (
          <div className="mt-8 rounded-2xl border border-cream-200 bg-white p-6 text-center shadow-soft">
            <p className="font-heading text-lg font-bold text-navy-600">Order not found</p>
            <p className="mt-2 text-navy-500">
              We couldn't find that order. Please check the order number and mobile number, or message us on WhatsApp 0340 2320338.
            </p>
          </div>
        )}

        {order && (
          <div className="mt-8 rounded-2xl border border-cream-200 bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-navy-600">Order {order.order_number}</h2>
              <span className="text-sm text-navy-400">
                Placed on {new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>

            {order.status === 'cancelled' ? (
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-pink-500/40 bg-pink-500/10 px-4 py-3">
                <XCircle className="h-6 w-6 shrink-0 text-pink-500" />
                <p className="font-semibold text-pink-600">This order was cancelled.</p>
              </div>
            ) : (
              <div className="mt-8">
                <div className="flex items-start">
                  {STEPS.map((step, i) => {
                    const done = i <= currentStep;
                    return (
                      <div key={step.status} className="relative flex flex-1 flex-col items-center text-center">
                        {i > 0 && (
                          <span
                            className={`absolute left-[-50%] top-5 h-1 w-full rounded-full ${i <= currentStep ? 'bg-grass-500' : 'bg-cream-200'}`}
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full ${
                            done ? 'bg-grass-500 text-white' : 'bg-cream-100 text-navy-400'
                          } ${i === currentStep ? 'ring-4 ring-grass-500/20' : ''}`}
                        >
                          <step.Icon className="h-5 w-5" />
                        </span>
                        <span className={`mt-2 text-xs font-semibold ${done ? 'text-navy-600' : 'text-navy-400'}`}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-8 space-y-3 border-t border-cream-200 pt-5">
              {(order.items ?? []).map((item, i) => (
                <div key={`${item.name}-${i}`} className="flex items-center gap-3">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="h-14 w-14 shrink-0 rounded-xl bg-cream-50 object-cover" loading="lazy" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-navy-600">{item.name}</p>
                    <p className="text-sm text-navy-400">Quantity: {item.quantity}</p>
                  </div>
                  <span className="font-heading font-bold text-navy-600">{formatPKR(item.unit_price)}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-cream-200 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-navy-400">Payment Method</span>
                <span className="font-semibold text-navy-600">{PAYMENT_LABELS[order.payment_method] ?? order.payment_method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-navy-400">Delivery to</span>
                <span className="font-semibold text-navy-600">{order.city}</span>
              </div>
              <div className="flex justify-between border-t border-cream-200 pt-2">
                <span className="font-heading font-bold text-navy-600">Total</span>
                <span className="font-heading font-bold text-navy-600">{formatPKR(order.total)}</span>
              </div>
              <p className="pt-1 text-xs text-navy-400">Delivery charges are confirmed when we contact you.</p>
            </div>

            <p className="mt-6 flex flex-wrap items-center gap-2 text-sm text-navy-500">
              Need help with this order?
              <a
                href="https://wa.me/923402320338"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-grass-600 transition hover:opacity-80"
              >
                <MessageCircle className="h-4 w-4" /> Message us on WhatsApp 0340 2320338
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
