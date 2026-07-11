import React, { useState } from "react";
import { FiMail, FiLock, FiUser } from "react-icons/fi";
import { RiCurrencyLine } from "react-icons/ri";
import useStore from "../store";

const AuthScreen = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const login = useStore((state) => state.login);
  const register = useStore((state) => state.register);
  const authLoading = useStore((state) => state.authLoading);
  const authError = useStore((state) => state.authError);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !password) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    if (isRegister && !name) {
      setErrorMsg("Please enter your name.");
      return;
    }

    let success;
    if (isRegister) {
      success = await register(name, email, password);
    } else {
      success = await login(email, password);
    }

    if (success) {
      // Zustand automatically sets token and user, App.jsx will render dashboard
    }
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setErrorMsg("");
    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-4 transition-colors duration-300">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-violet-600/20 dark:bg-violet-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-500/20 dark:bg-emerald-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="w-full max-w-md bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-white/20 dark:border-slate-800/80 rounded-2xl shadow-2xl p-8 transition-all duration-300 transform">
        {/* Brand Logo */}
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="w-14 h-14 flex items-center justify-center bg-violet-700 rounded-2xl shadow-lg shadow-violet-700/30 mb-3 hover:scale-105 transition-transform">
            <RiCurrencyLine className="text-white text-4xl animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            My-Finance
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {isRegister
              ? "Create an account to start tracking"
              : "Welcome back! Login to your dashboard"}
          </p>
        </div>

        {/* Error message */}
        {(errorMsg || authError) && (
          <div className="mb-6 px-4 py-3 bg-rose-500/10 dark:bg-rose-500/5 border border-rose-500/30 text-rose-600 dark:text-rose-400 rounded-lg text-sm flex items-center">
            {errorMsg || authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <div className="relative">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <FiUser size={18} />
                </span>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent transition-all"
                />
              </div>
            </div>
          )}

          <div className="relative">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <FiMail size={18} />
              </span>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="relative">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <FiLock size={18} />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-100/50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3 bg-violet-700 hover:bg-violet-600 disabled:bg-violet-700/60 text-white font-medium rounded-xl shadow-lg shadow-violet-700/25 hover:shadow-violet-600/35 transition-all flex items-center justify-center cursor-pointer mt-6"
          >
            {authLoading ? (
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            ) : isRegister ? (
              "Sign Up"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="text-center mt-8 text-slate-600 dark:text-slate-400 text-sm">
          {isRegister ? (
            <p>
              Already have an account?{" "}
              <button
                type="button"
                onClick={toggleMode}
                className="text-violet-600 dark:text-violet-400 font-semibold hover:underline cursor-pointer focus:outline-none"
              >
                Sign In
              </button>
            </p>
          ) : (
            <p>
              Don't have an account?{" "}
              <button
                type="button"
                onClick={toggleMode}
                className="text-violet-600 dark:text-violet-400 font-semibold hover:underline cursor-pointer focus:outline-none"
              >
                Sign Up Now
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
