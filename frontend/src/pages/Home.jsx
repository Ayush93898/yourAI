import { signInWithPopup } from "firebase/auth";
import { useRef, useState } from "react";
import { auth, googleProvider } from "../util/firebase.js";
import api from "../util/axios.js";
import { FcGoogle } from "react-icons/fc";
import { LoaderCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useDispatch, useSelector } from "react-redux";
import { setUserdata } from "../redux/userSlice.js";
import ChatArea from "../components/ChatArea.jsx";
import Artifact from "../components/Artifact.jsx";
import Sidebar from "../components/Sidebar.jsx";
import BillingDrawer from "../components/BillingDrawer.jsx";
import sinceWhenAiIcon from "../../sincewhen-ai-icon-dark.svg";

const EASE = [0.22, 1, 0.36, 1];

function Home() {
  const dispatch = useDispatch();
  const [billingOpen, setBillingOpen] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInError, setSignInError] = useState("");
  const loginAttemptRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const { userData } = useSelector((state) => state.user);
  // console.log(userData);
  const handleLogin = async (token) => {
    try {
      const { data } = await api.post("/api/auth/login", { token });
      // console.log(data.user);
      dispatch(setUserdata(data.user));
    } catch (error) {
      console.error("Failed to complete Google sign-in:", error);
      setSignInError("We couldn't complete sign-in. Please try again.");
    }
  };

  const googleLogin = async () => {
    if (loginAttemptRef.current) return;

    loginAttemptRef.current = true;
    setIsSigningIn(true);
    setSignInError("");

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      await handleLogin(token);
    } catch (error) {
      const popupWasDismissed =
        error?.code === "auth/popup-closed-by-user" ||
        error?.code === "auth/cancelled-popup-request";

      if (!popupWasDismissed) {
        console.error("Google login failed:", error);
        setSignInError("Google sign-in couldn't be completed. Please try again.");
      }
    } finally {
      loginAttemptRef.current = false;
      setIsSigningIn(false);
    }
  };

  return (
    <div className="relative flex h-[100dvh] w-full overflow-hidden bg-[#0c0e12] text-white">
      <Sidebar onOpenBilling={() => setBillingOpen(true)} />
      <ChatArea/>
      <Artifact/>
      <BillingDrawer
        open={billingOpen}
        onClose={() => setBillingOpen(false)}
      />

      {!userData && (
        <div className="login-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md">
          <div className="login-ambient" aria-hidden="true">
            <div className="login-ambient__wash" />
            <svg
              className="login-ambient__network"
              viewBox="0 0 1440 900"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="login-network-stroke" x1="0" x2="1">
                  <stop offset="0" stopColor="#6473d8" stopOpacity=".08" />
                  <stop offset=".5" stopColor="#9295ff" stopOpacity=".5" />
                  <stop offset="1" stopColor="#4a9bd0" stopOpacity=".08" />
                </linearGradient>
              </defs>
              <g className="login-ambient__lines">
                <path d="M-48 206 C112 244 140 74 298 118 S478 234 604 132" />
                <path d="M-76 424 C66 394 130 260 272 304 S470 438 592 348" />
                <path d="M-45 754 C90 692 186 580 330 636 S478 758 614 654" />
                <path d="M838 72 C972 135 1071 64 1192 112 S1333 194 1488 168" />
                <path d="M796 397 C924 320 1062 436 1266 360 S1380 322 1480 382" />
                <path d="M850 792 C984 680 1088 752 1194 696 S1360 610 1492 638" />
                <path d="M148 24 C228 156 180 234 310 298 S470 360 592 330" />
                <path d="M1300 46 C1228 140 1280 216 1164 292 S1010 366 886 332" />
              </g>
              <g className="login-ambient__nodes">
                <circle cx="226" cy="119" r="2" />
                <circle cx="360" cy="184" r="1.5" />
                <circle cx="224" cy="286" r="2" />
                <circle cx="350" cy="363" r="1.5" />
                <circle cx="247" cy="668" r="2" />
                <circle cx="388" cy="750" r="1.5" />
                <circle cx="1192" cy="112" r="2" />
                <circle cx="1333" cy="194" r="1.5" />
                <circle cx="1266" cy="360" r="2" />
                <circle cx="1380" cy="322" r="1.5" />
                <circle cx="1194" cy="696" r="2" />
                <circle cx="1360" cy="610" r="1.5" />
              </g>
            </svg>
          </div>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.42,
              ease: EASE,
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sign-in-title"
            className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-white/[0.09] bg-[#12151b] p-6 shadow-[0_20px_64px_rgba(0,0,0,0.46)] sm:p-8"
          >
            <div className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-indigo-300/40 to-transparent" />

            <div className="mb-6 flex flex-col gap-3.5">
              <h1
                id="sign-in-title"
                className="inline-flex items-center gap-3"
              >
                <img
                  src={sinceWhenAiIcon}
                  alt=""
                  aria-hidden="true"
                  className="h-10 w-10 shrink-0 object-contain"
                />
                <span className="text-[1.4rem] font-semibold tracking-tight sm:text-2xl">
                  SinceWhen<span className="text-indigo-300">.AI</span>
                </span>
              </h1>

              <p className="text-sm leading-6 text-slate-300/80">
                Please sign in to continue using the app.
              </p>
            </div>

            <button
              type="button"
              disabled={isSigningIn}
              aria-busy={isSigningIn}
              onClick={googleLogin}
              className={`flex min-h-12 w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition-[background-color,box-shadow,transform] duration-200 ${
                isSigningIn
                  ? "cursor-wait bg-slate-200 text-slate-700"
                  : "cursor-pointer bg-white text-slate-900 hover:bg-slate-100 hover:shadow-sm hover:shadow-black/10 active:scale-[0.99]"
              }`}
            >
              <motion.span
                key={isSigningIn ? "connecting" : "idle"}
                initial={reduceMotion ? false : { opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.18,
                  ease: EASE,
                }}
                className="inline-flex items-center justify-center gap-3"
              >
                {isSigningIn ? (
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <FcGoogle size={19} aria-hidden="true" />
                )}
                <span>
                  {isSigningIn ? "Connecting to Google..." : "Continue with Google"}
                </span>
              </motion.span>
            </button>

            {signInError && (
              <p
                role="alert"
                className="mt-3 text-center text-xs leading-relaxed text-rose-300/90"
              >
                {signInError}
              </p>
            )}

            <p className="mt-5 text-center text-xs text-slate-400/75">
              Secure sign-in powered by Google
            </p>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default Home;
