import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Mail, Send } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import {
  validateInquiry,
  type BakeryInquiryInput,
  type InquiryType,
} from '../utils/inquiryLogic';
import { MagneticButton } from './MagneticButton';

interface SubmittedReceipt {
  referenceCode: string;
  name: string;
  inquiryType: InquiryType;
  pickupDate: string;
  createdAt: string;
}

const INITIAL_FORM: BakeryInquiryInput = {
  name: '',
  email: '',
  phone: '',
  inquiryType: 'bakery-preorder',
  pickupDate: '',
  quantityNote: '',
  message: '',
};

export function InquirySection() {
  const [form, setForm] = useState<BakeryInquiryInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof BakeryInquiryInput, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateInquiry(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data?.errors && typeof data.errors === 'object') {
          setErrors(data.errors);
        }
        setSubmitError(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to record your inquiry right now. Please try again or email bakery@lacabrany.com.'
        );
        return;
      }

      setReceipt({
        referenceCode: data.referenceCode,
        name: data.name,
        inquiryType: data.inquiryType,
        pickupDate: data.pickupDate,
        createdAt: data.createdAt,
      });
      setForm(INITIAL_FORM);
    } catch {
      setSubmitError(
        'Network error while sending your inquiry. Please try again or write directly to bakery@lacabrany.com.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="inquire"
      className="py-20 md:py-32 px-5 md:px-10 bg-[#EDE8DE] text-[#1A1816] border-b border-[#1A1816]/10"
    >
      <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5">
          <p className="text-xs tracking-[0.18em] uppercase text-[#8D5B34] mb-3">
            07 · Bakery Pre-Orders &amp; Enquiries
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-normal leading-[1.06]">
            Write to the Bakery
          </h2>
          <p className="mt-5 text-sm sm:text-base text-[#5E584F] leading-relaxed">
            La Cabra East Village operates as a walk-in café and does not accept table reservations. For bakery pre-orders (cardamom bun boxes, sourdough loaves), wholesale enquiries, or studio requests, submit your request here or write directly to our bakery team.
          </p>

          <div className="mt-8 pt-6 border-t border-[#1A1816]/12 space-y-4">
            <div>
              <p className="text-xs tracking-[0.14em] uppercase text-[#5E584F]">
                Direct Bakery Email
              </p>
              <a
                href={`mailto:${CAFE_INFO.bakeryEmail}`}
                className="mt-1.5 inline-flex items-center gap-2 text-base font-medium text-[#1A1816] hover:text-[#8D5B34] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#8D5B34]" aria-hidden="true" />
                <span>{CAFE_INFO.bakeryEmail}</span>
              </a>
            </div>

            <div>
              <p className="text-xs tracking-[0.14em] uppercase text-[#5E584F]">
                Walk-In Counter
              </p>
              <p className="mt-1 text-sm text-[#5E584F]">
                Morning batches of cardamom buns and croissants are available daily on a first-come basis from 7:00 AM (8:00 AM weekends).
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#FAF8F4] border border-[#1A1816]/12 p-6 sm:p-10">
          {receipt ? (
            <div className="py-6" role="status" aria-live="polite">
              <div className="flex items-center gap-2.5 text-[#2E5B3F]">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs tracking-[0.14em] uppercase font-semibold">
                  Inquiry Recorded
                </span>
              </div>
              <h3 className="font-display text-3xl text-[#1A1816] mt-3">
                Thank you, {receipt.name}.
              </h3>
              <p className="mt-2 text-sm text-[#5E584F] leading-relaxed">
                Your East Village bakery inquiry has been saved under reference{' '}
                <span className="font-mono font-medium text-[#1A1816] tabular-nums">
                  {receipt.referenceCode}
                </span>
                . Please note this submits an inquiry request rather than an instant confirmed table or paid order—our bakery team confirms pickup availability via email.
              </p>
              <div className="mt-6 pt-5 border-t border-[#1A1816]/10 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="px-5 py-2.5 bg-[#1A1816] text-[#F6F3EC] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#8D5B34] transition-colors cursor-pointer"
                >
                  Send Another Inquiry
                </button>
                <a
                  href={`mailto:${CAFE_INFO.bakeryEmail}?subject=${encodeURIComponent(
                    `Inquiry ${receipt.referenceCode}`
                  )}`}
                  className="text-xs font-medium text-[#8D5B34] underline"
                >
                  Follow up via email
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {submitError && (
                <div
                  role="alert"
                  className="p-4 bg-[#FDF2F0] border border-[#B43C2E]/30 text-[#8F281D] text-sm flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs tracking-[0.12em] uppercase text-[#5E584F] mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    id="inquiry-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Astrid Lindholm"
                    className="w-full px-3.5 py-2.5 bg-[#F6F3EC] border border-[#1A1816]/18 text-sm text-[#1A1816] focus:outline-none focus:border-[#8D5B34]"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-[#9E2A1F]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs tracking-[0.12em] uppercase text-[#5E584F] mb-2"
                  >
                    Email Address *
                  </label>
                  <input
                    id="inquiry-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#F6F3EC] border border-[#1A1816]/18 text-sm text-[#1A1816] focus:outline-none focus:border-[#8D5B34]"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-[#9E2A1F]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="inquiry-type"
                    className="block text-xs tracking-[0.12em] uppercase text-[#5E584F] mb-2"
                  >
                    Inquiry Type *
                  </label>
                  <select
                    id="inquiry-type"
                    name="inquiryType"
                    value={form.inquiryType}
                    onChange={(e) =>
                      setForm({ ...form, inquiryType: e.target.value as InquiryType })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#F6F3EC] border border-[#1A1816]/18 text-sm text-[#1A1816] focus:outline-none focus:border-[#8D5B34]"
                  >
                    <option value="bakery-preorder">Bakery Pre-Order (Pickup)</option>
                    <option value="private-event">Studio / Morning Catering</option>
                    <option value="wholesale">Wholesale Coffee Partnership</option>
                    <option value="general">General East Village Inquiry</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-date"
                    className="block text-xs tracking-[0.12em] uppercase text-[#5E584F] mb-2"
                  >
                    Preferred Pickup Date
                  </label>
                  <input
                    id="inquiry-date"
                    name="pickupDate"
                    type="date"
                    value={form.pickupDate}
                    onChange={(e) => setForm({ ...form, pickupDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F6F3EC] border border-[#1A1816]/18 text-sm text-[#1A1816] tabular-nums focus:outline-none focus:border-[#8D5B34]"
                  />
                  {errors.pickupDate && (
                    <p className="mt-1.5 text-xs text-[#9E2A1F]">{errors.pickupDate}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="inquiry-phone"
                    className="block text-xs tracking-[0.12em] uppercase text-[#5E584F] mb-2"
                  >
                    Phone (Optional)
                  </label>
                  <input
                    id="inquiry-phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1 (212) 555-0192"
                    className="w-full px-3.5 py-2.5 bg-[#F6F3EC] border border-[#1A1816]/18 text-sm text-[#1A1816] focus:outline-none focus:border-[#8D5B34]"
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-[#9E2A1F]">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-quantity"
                    className="block text-xs tracking-[0.12em] uppercase text-[#5E584F] mb-2"
                  >
                    Items &amp; Quantities
                  </label>
                  <input
                    id="inquiry-quantity"
                    name="quantityNote"
                    type="text"
                    value={form.quantityNote}
                    onChange={(e) => setForm({ ...form, quantityNote: e.target.value })}
                    placeholder="e.g., 12 Cardamom Buns, 2 Sourdough Loaves"
                    className="w-full px-3.5 py-2.5 bg-[#F6F3EC] border border-[#1A1816]/18 text-sm text-[#1A1816] focus:outline-none focus:border-[#8D5B34]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-message"
                  className="block text-xs tracking-[0.12em] uppercase text-[#5E584F] mb-2"
                >
                  Details &amp; Pickup Window *
                </label>
                <textarea
                  id="inquiry-message"
                  name="message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share preferred pickup time between 7:00 AM and 6:00 PM or any dietary notes..."
                  className="w-full px-3.5 py-2.5 bg-[#F6F3EC] border border-[#1A1816]/18 text-sm text-[#1A1816] focus:outline-none focus:border-[#8D5B34]"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-[#9E2A1F]">{errors.message}</p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#5E584F]">
                  Walk-in seating only · Bakery orders confirmed by email.
                </p>

                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3.5 bg-[#1A1816] text-[#F6F3EC] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[#8D5B34] disabled:opacity-60 transition-colors gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{submitting ? 'Sending Inquiry...' : 'Submit Bakery Inquiry'}</span>
                </MagneticButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
