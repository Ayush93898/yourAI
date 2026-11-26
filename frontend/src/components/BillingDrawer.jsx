
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X, Crown, Zap, Check, Sparkles } from "lucide-react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import { createOrder } from "../features/createOrder";
import { verifyOrder } from "../features/verifyPayment";

function BillingDrawer({ open, onClose }) {
  const { userData } = useSelector((state) => state.user);
  const reduce = useReducedMotion();

  const credits = userData?.credits || 0;
  const totalCredits = userData?.totalCredits || 100;
  const percentage =
    totalCredits > 0
      ? Math.min(100, (credits / totalCredits) * 100)
      : 0;

  const handleUpgrade = async (plan) => {
    try {
      const data = await createOrder(plan);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data?.order?.amount,
        currency: data?.order?.currency,
        name: "SinceWhen.Ai",
        description: `${data?.plan?.name} Plan`,
        order_id: data?.order?.id,

        handler: async (response) => {
          try {
            const result = await verifyOrder(response);
            console.log(result);

            // Close only after successful verification
            onClose();
          } catch (error) {
            console.error("Payment verification failed:", error);
          }
        },

        modal: {
          ondismiss: () => {
            console.log("Payment window closed");
          },
        },

        theme: {
          color: "#4F46E5",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Upgrade failed:", error);
    }
  };

  return (
    createPortal(
      <AnimatePresence>
        {open && (
          <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={reduce ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={reduce ? undefined : { x: "100%" }}
            transition={{ duration: reduce ? 0 : 0.3, ease: "easeInOut" }}
            role="dialog"
            aria-modal="true"
            aria-label="Billing and plans"
            className="
              fixed inset-y-0 left-auto right-0 top-0 z-50
              flex h-[100dvh] w-full flex-col
              overflow-hidden
              border-l border-white/[0.08]
              bg-[#0c0e12]
              shadow-2xl
              sm:max-w-[420px]
              lg:max-w-[440px]
            "
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-white/[0.08] px-4 py-4 sm:px-6 sm:py-5">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-white">
                  Billing
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Plans & Credits
                </p>
              </div>

              <button
                onClick={onClose}
                aria-label="Close billing drawer"
                className="
                flex h-10 w-10 shrink-0 items-center justify-center
                  rounded-xl border border-white/10
                  bg-white/[0.04] text-slate-400
                  transition-all hover:border-white/20
                  hover:bg-white/10 hover:text-white
                "
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div
              className="
                min-h-0 flex-1 overflow-y-auto overscroll-contain
                px-4 py-5
                sm:px-5 sm:py-6
                scrollbar-thin scrollbar-thumb-white/10
              "
            >
              <div className="space-y-6 sm:space-y-7">

                {/* Current Plan */}
                <div className="group relative overflow-hidden rounded-2xl border border-indigo-400/15 bg-[#11151c] p-4 sm:p-5">
                  <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-500/[0.12] blur-3xl transition-all duration-500 group-hover:bg-indigo-500/20" />

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 sm:text-xs">
                          Current Plan
                        </p>

                        <h3 className="mt-2 text-xl font-bold capitalize tracking-tight text-white sm:text-2xl">
                          {userData?.plan || "Free"}
                        </h3>
                      </div>

                      <div className="rounded-xl border border-yellow-400/10 bg-yellow-400/10 p-2.5 sm:p-3">
                        <Crown size={21} className="text-yellow-400" />
                      </div>
                    </div>

                    <div className="mt-6 sm:mt-7">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-400">
                          Available Credits
                        </span>

                        <span className="text-xs font-semibold tabular-nums text-white sm:text-sm">
                          {credits.toLocaleString()}
                          <span className="text-slate-500">
                            {" "}/ {totalCredits.toLocaleString()}
                          </span>
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
                        <motion.div
                          initial={reduce ? false : { width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: reduce ? 0 : 0.8 }}
                          className="h-full rounded-full bg-indigo-400"
                        />
                      </div>

                      <div className="mt-2 flex justify-between">
                        <span className="text-[10px] text-slate-500 sm:text-[11px]">
                          Credit usage
                        </span>

                        <span className="text-[10px] font-medium text-indigo-300 sm:text-[11px]">
                          {Math.round(percentage)}% remaining
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Plans Heading */}
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="shrink-0 text-indigo-400" />

                    <h3 className="text-sm font-semibold text-white sm:text-base">
                      Upgrade your experience
                    </h3>
                  </div>

                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    Get more credits and unlock the full potential of AI.
                  </p>
                </div>

                {/* Plans Grid */}
                <div className="grid grid-cols-1 gap-4">

                  {/* Starter Plan */}
                  <div className="group rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 transition-colors duration-200 hover:border-white/15 hover:bg-white/[0.035] sm:p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          Starter
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Perfect for getting started
                        </p>
                      </div>

                      <div className="rounded-lg bg-white/[0.06] p-2">
                        <Zap size={17} className="text-slate-300" />
                      </div>
                    </div>

                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-bold tracking-tight text-white">
                        ₹199
                      </span>

                      <span className="text-xs text-slate-500">
                        / one time
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/[0.04] px-3 py-2.5">
                      <Sparkles size={15} className="shrink-0 text-indigo-400" />

                      <span className="text-sm font-medium text-slate-200">
                        500 Credits
                      </span>
                    </div>

                    <button
                      onClick={() => handleUpgrade("starter")}
                      className="
                        mt-4 w-full rounded-xl
                        border border-white/[0.1]
                        bg-white/[0.04] py-3
                        text-sm font-semibold text-white
                        transition-colors hover:border-indigo-400/30
                        hover:bg-indigo-400/[0.08]
                        active:scale-[0.98]
                      "
                    >
                      Upgrade to Starter
                    </button>
                  </div>

                  {/* Pro Plan */}
                  <div className="relative rounded-2xl border border-indigo-400/25 bg-indigo-400/[0.045] p-4 sm:p-5">
                    <div className="absolute -top-3 right-4 flex items-center gap-1 rounded-full border border-indigo-300/20 bg-[#171c29] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-200 sm:right-5">
                      <Crown size={11} />
                      Popular
                    </div>

                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          Pro
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          For serious AI creators
                        </p>
                      </div>

                      <div className="rounded-lg bg-indigo-500/15 p-2">
                        <Crown size={17} className="text-indigo-400" />
                      </div>
                    </div>

                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-bold tracking-tight text-white">
                        ₹499
                      </span>

                      <span className="text-xs text-slate-500">
                        / one time
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-indigo-500/[0.08] px-3 py-2.5">
                      <Sparkles size={15} className="shrink-0 text-indigo-400" />

                      <span className="text-sm font-medium text-indigo-200">
                        1000 Credits
                      </span>
                    </div>

                    <button
                      onClick={() => handleUpgrade("pro")}
                      className="
                        mt-4 flex w-full items-center justify-center gap-2
                        rounded-xl bg-indigo-500 py-3
                        text-sm font-semibold text-white
                        transition-colors hover:bg-indigo-400
                        active:scale-[0.98]
                      "
                    >
                      <Sparkles size={15} />
                      Upgrade to Pro
                    </button>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-center gap-2 pb-2 pt-1 text-center text-[10px] text-slate-600 sm:text-[11px]">
                  <Check size={13} className="shrink-0 text-emerald-500" />
                  Secure payments powered by Razorpay
                </div>
              </div>
            </div>
          </motion.div>
          </>
        )}
      </AnimatePresence>,
      document.body,
    )
  );
}

export default BillingDrawer;
