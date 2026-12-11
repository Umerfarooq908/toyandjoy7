import { Gift, MessageCircle } from 'lucide-react';

export default function Newsletter() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-5xl px-4 lg:px-8">
        <div className="relative overflow-hidden rounded-5xl bg-gradient-to-r from-sky-500 to-sky-400 px-6 py-12 text-center shadow-float sm:px-12">
          {/* Decorative */}
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-white/10" />
          <Gift className="mx-auto mb-4 h-12 w-12 animate-float text-white" />

          <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
            New toys drop on WhatsApp first
          </h2>
          <p className="mx-auto mt-3 max-w-md text-white/90">
            Message us on WhatsApp to hear about new arrivals and offers — and to ask about any toy you are looking for.
          </p>

          <a
            href="https://wa.me/923402320338?text=Hi%20Toy%20%26%20Joy!%20Please%20share%20new%20toy%20updates"
            target="_blank"
            rel="noreferrer"
            className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full bg-sunshine-500 px-7 py-3 font-heading font-semibold text-navy-600 transition hover:scale-105 hover:bg-sunshine-400"
          >
            <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
