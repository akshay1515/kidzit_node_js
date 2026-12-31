import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import type { AppState } from '../../app/types';
import { calculatePlanPricing } from '../../core/calculations';
import { PLANS } from '../../core/seedData';
import {
  AnimatedNumber,
  ProgressButton,
  SuccessCheck,
  TabPillGlide,
  TextReveal,
  TiltCard,
} from '../../components/Motion';
import { Button, Card, ScreenHeader } from '../../components/ui';
import { SectionInfoButton } from '../../components/SectionInfo';

export function PlansView({
  activePlan,
  onBack,
  onSelectCheckout,
}: {
  activePlan: AppState['profile']['activePlan'];
  onBack: () => void;
  onSelectCheckout: (planId: 'essential' | 'complete', months: 1 | 3 | 9, amount: number) => void;
}) {
  const [months, setMonths] = useState<1 | 3 | 9>(9);
  const [selectedPlan, setSelectedPlan] = useState<'essential' | 'complete'>('complete');

  const chosenPlan = PLANS.find((p) => p.id === selectedPlan) ?? PLANS[1];
  const chosenPricing = calculatePlanPricing(chosenPlan, months);

  return (
    <div className="min-h-[calc(100dvh-140px)] flex flex-col justify-between gap-5 pb-4 animate-fade-in">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-11 h-11 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={1.9} />
          </button>
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-[13px] font-medium text-[#596246]">Cancel any time</span>
            <SectionInfoButton size="sm" />
          </div>
        </div>

        <div className="px-0.5">
          <h1 className="font-display text-[32px] leading-[38px] font-bold text-[#1B1C17] tracking-[-0.02em]">
            <TextReveal>Walk every week</TextReveal>
            <br />
            <TextReveal delayMs={90}>with expert care</TextReveal>
          </h1>
          <p className="text-[14px] leading-[20px] text-[#596246] mt-2">
            Clinically reviewed insights, partner sharing, and calm guidance tailored to your trimester.
          </p>
        </div>

        {activePlan && (
          <Card tone="sage" className="rounded-[18px] px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold text-[#3B4D14]">Current membership</p>
              <p className="text-[14px] font-semibold text-[#1B1C17] truncate">
                {activePlan.name} · Until {activePlan.validUntil}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white text-[#3B4D14] text-[11.5px] font-semibold shrink-0">
              Active
            </span>
          </Card>
        )}

        {/* Sliding pill duration switcher */}
        <TabPillGlide
          ariaLabel="Billing duration"
          variant="olive"
          value={String(months) as '1' | '3' | '9'}
          onChange={(v) => setMonths(Number(v) as 1 | 3 | 9)}
          options={[
            { value: '1', label: '1 Month' },
            { value: '3', label: '3 Months' },
            { value: '9', label: '9 Mo · -30%' },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {[...PLANS].reverse().map((plan) => {
            const price = calculatePlanPricing(plan, months);
            const isSelected = selectedPlan === plan.id;
            return (
              <TiltCard
                key={plan.id}
                maxTilt={5}
                onClick={() => setSelectedPlan(plan.id)}
                className={`rounded-[24px] p-5 border flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'border-[1.5px] border-[#3B4D14]/65 bg-[#EEF2E2]/80 soft-glow-subtle'
                    : 'border-[#EAE8DE] bg-white'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {plan.popular && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DCE4C8] text-[11px] font-semibold mb-2">
                          <span className="shimmer-text">Recommended</span>
                        </span>
                      )}
                      <h3 className="font-display text-[22px] leading-[28px] font-bold text-[#1B1C17]">
                        {plan.name}
                      </h3>
                      {!plan.popular && (
                        <p className="text-[12.5px] text-[#596246] mt-0.5">{plan.tagline}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p className="font-display text-[26px] leading-none font-bold text-[#1B1C17]">
                        <AnimatedNumber value={`₹${price.perMonth}`} />
                        <span className="font-sans text-[13px] font-medium text-[#596246]">/mo</span>
                      </p>
                      <p className="text-[11.5px] text-[#596246] mt-1">
                        ₹{price.total.toLocaleString('en-IN')} total
                      </p>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#1B1C17]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#3B4D14] shrink-0 mt-0.5"
                          strokeWidth={2.5}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>

      {/* Bottom checkout summary bar */}
      <div className="pt-3 border-t border-[#EAE8DE]/80 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[13px] text-[#596246] truncate">
            {chosenPlan.name} · {months} Mo
          </p>
          <p className="font-display text-[22px] leading-[26px] font-bold text-[#1B1C17]">
            <AnimatedNumber value={`₹${chosenPricing.total.toLocaleString('en-IN')}`} />
          </p>
        </div>
        <Button
          className="arrow-nudge-group h-[50px] px-6 rounded-[16px] text-[15px] shrink-0"
          onClick={() => onSelectCheckout(chosenPlan.id, months, chosenPricing.total)}
        >
          <span>Continue</span>
          <ArrowRight className="w-4 h-4 arrow-nudge" />
        </Button>
      </div>
    </div>
  );
}

export function CheckoutView({
  draft,
  onBack,
  onConfirmPayment,
}: {
  draft: AppState['checkoutDraft'];
  onBack: () => void;
  onConfirmPayment: (finalAmount: number) => void;
}) {
  const [couponDraft, setCouponDraft] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [shakeKey, setShakeKey] = useState(0);

  const discount = appliedCoupon ? Math.min(100, draft.amount - 1) : 0;
  const payable = Math.max(1, draft.amount - discount);
  const subtotal = payable / 1.18;
  const gst = payable - subtotal;

  const formatMoney = (n: number) =>
    `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponDraft.trim().toUpperCase();
    if (!code) {
      setShakeKey((k) => k + 1);
      setCouponMessage({ kind: 'err', text: 'Enter code WELCOME for ₹100 off.' });
      return;
    }
    if (code === 'WELCOME') {
      setAppliedCoupon('WELCOME');
      setCouponMessage({ kind: 'ok', text: 'WELCOME applied — ₹100 off your total.' });
    } else {
      setShakeKey((k) => k + 1);
      setCouponMessage({ kind: 'err', text: 'Invalid code — try WELCOME for ₹100 off.' });
    }
  };

  return (
    <div className="min-h-[calc(100dvh-140px)] flex flex-col justify-between gap-6 animate-fade-in">
      <div className="space-y-5">
        <ScreenHeader centered title="Checkout" onBack={onBack} />

        {/* Selected Plan summary card */}
        <Card className="rounded-[22px] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-semibold">
                Selected Plan
              </span>
              <h2 className="font-display text-[24px] leading-[30px] font-bold text-[#1B1C17] mt-2">
                {draft.title.replace(/ Plan$/, '')}
              </h2>
              <p className="text-[13px] text-[#596246] mt-0.5">{draft.subtitle}</p>
            </div>
            <p className="text-[17px] font-semibold text-[#3B4D14] tabular-nums shrink-0">
              ₹{draft.amount.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="pt-4 border-t border-[#EAE8DE] space-y-2.5 text-[14px] tabular-nums">
            <div className="flex justify-between text-[#596246]">
              <span>Plan subtotal</span>
              <span className="text-[#1B1C17]">{formatMoney(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#596246]">
              <span>GST (18%)</span>
              <span className="text-[#1B1C17]">{formatMoney(gst)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#3B4D14] font-medium animate-clear-dissolve">
                <span>Coupon ({appliedCoupon})</span>
                <span>−₹{discount.toLocaleString('en-IN')}</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#EAE8DE] flex items-center justify-between">
            <span className="text-[16px] font-semibold text-[#1B1C17]">Total due today</span>
            <span className="font-display text-[24px] font-bold text-[#1B1C17]">
              <AnimatedNumber value={`₹${payable.toLocaleString('en-IN')}`} />
            </span>
          </div>
        </Card>

        {/* Coupon row with Error Shake */}
        <form onSubmit={handleApplyCoupon} className="space-y-2">
          <label htmlFor="coupon-input" className="block text-[13.5px] font-medium text-[#1B1C17]">
            Have a coupon code?
          </label>
          <div
            key={shakeKey}
            className={`flex items-center gap-2.5 ${shakeKey > 0 && couponMessage?.kind === 'err' ? 'animate-error-shake' : ''}`}
          >
            <input
              id="coupon-input"
              value={couponDraft}
              onChange={(e) => setCouponDraft(e.target.value)}
              placeholder="Enter code (e.g. WELCOME)"
              className={`flex-1 min-w-0 h-[48px] px-4 rounded-[14px] bg-white border text-[14px] text-[#1B1C17] placeholder:text-[#76786B] focus:outline-none focus:border-[#3B4D14] ${
                couponMessage?.kind === 'err' ? 'border-[#D9786C]' : 'border-[#EAE8DE]'
              }`}
            />
            <button
              type="submit"
              className="h-[48px] px-5 rounded-[14px] bg-[#EEF2E2] text-[#3B4D14] text-[14px] font-semibold hover:bg-[#E1E8CD] transition-colors shrink-0 cursor-pointer"
            >
              Apply
            </button>
          </div>
          {couponMessage && (
            <p
              className={`text-[12.5px] animate-clear-dissolve ${
                couponMessage.kind === 'ok' ? 'text-[#3B4D14]' : 'text-[#B34B3F]'
              }`}
            >
              {couponMessage.text}
            </p>
          )}
        </form>

        <div className="flex items-center justify-center gap-1.5 text-[12.5px] text-[#596246] pt-1">
          <Lock className="w-3.5 h-3.5 text-[#3B4D14] shrink-0" />
          <span>256-bit encrypted · Secured by Razorpay</span>
        </div>
      </div>

      <div className="pt-4">
        <ProgressButton
          label={`Pay ₹${payable.toLocaleString('en-IN')}`}
          loadingLabel="Processing payment…"
          doneLabel="Payment confirmed"
          durationMs={850}
          onComplete={() => onConfirmPayment(payable)}
        />
      </div>
    </div>
  );
}

export function PaymentSuccessView({
  title,
  subtitle,
  transactionId,
  validUntil,
  onDone,
}: {
  title: string;
  subtitle?: string;
  transactionId: string;
  validUntil: string;
  onDone: () => void;
}) {
  const cleanTitle = title.replace(/ Plan$/, '');
  const durationLabel = subtitle ? subtitle.split('·')[0].trim() : '9 Months';

  return (
    <div className="relative min-h-[calc(100dvh-140px)] flex flex-col justify-between pt-14 pb-4 animate-fade-in">
      <div className="absolute top-0 right-0">
        <SectionInfoButton size="md" />
      </div>
      <div className="flex flex-col items-center text-center">
        {/* Animated SVG Success Check Halo */}
        <SuccessCheck size={84} />

        <h1 className="font-display text-[32px] leading-[38px] font-bold text-[#1B1C17] mt-7">
          <TextReveal delayMs={180}>You’re all set!</TextReveal>
        </h1>
        <p className="text-[14.5px] leading-[21px] text-[#596246] mt-2.5 max-w-[300px]">
          Welcome to {cleanTitle}. Your pregnancy companion &amp; partner tools are now unlocked.
        </p>

        {/* Receipt card */}
        <Card className="w-full mt-8 rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE] text-left">
          <div className="px-5 py-4 flex items-center justify-between gap-3">
            <span className="text-[13.5px] text-[#596246]">Transaction ID</span>
            <span className="text-[14px] font-semibold text-[#1B1C17] tabular-nums">
              {transactionId}
            </span>
          </div>
          <div className="px-5 py-4 flex items-center justify-between gap-3">
            <span className="text-[13.5px] text-[#596246]">Plan</span>
            <span className="text-[14px] font-semibold text-[#3B4D14]">
              {cleanTitle} · {durationLabel}
            </span>
          </div>
          <div className="px-5 py-4 flex items-center justify-between gap-3">
            <span className="text-[13.5px] text-[#596246]">Valid Until</span>
            <span className="text-[14px] font-semibold text-[#1B1C17] tabular-nums">
              {validUntil}
            </span>
          </div>
        </Card>
      </div>

      <div className="pt-8">
        <Button className="w-full h-[52px] rounded-[16px] text-[15px]" onClick={onDone}>
          Go to Home
        </Button>
      </div>
    </div>
  );
}
