"use client";

import { motion, useReducedMotion } from "framer-motion";

export function ReputationGauge({ value }: { value: number }) {
  const reducedMotion = useReducedMotion();
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const progress = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex h-40 w-40 items-center justify-center">
      <svg className="h-40 w-40 -rotate-90" viewBox="0 0 140 140" aria-label={`Reputation score ${value}`}>
        <circle cx="70" cy="70" r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth="12" fill="none" />
        <motion.circle
          cx="70"
          cy="70"
          r={radius}
          stroke="url(#gauge-gradient)"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: progress }}
          transition={reducedMotion ? { duration: 0 } : { duration: 1.2, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="gauge-gradient" x1="0%" x2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <p className="text-4xl font-semibold text-white">{value}</p>
        <p className="text-xs uppercase tracking-[0.2em] text-white/50">Reputation</p>
      </div>
    </div>
  );
}
