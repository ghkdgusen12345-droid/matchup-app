/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { ArrowLeft, Bell } from "lucide-react";
import { motion } from "motion/react";

interface LoadingScreenProps {
  onBack: () => void;
  onComplete: () => void;
}

export default function LoadingScreen({ onBack, onComplete }: LoadingScreenProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 1800); // 1.8 seconds auto analysis transition
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-md mx-auto flex flex-col bg-background min-h-screen relative overflow-hidden"
    >
      {/* Top Header */}
      <header className="sticky top-0 z-50 flex justify-between items-center w-full px-5 h-12 bg-background border-b border-surface-container-high/60">
        <button 
          onClick={onBack}
          aria-label="Go back" 
          className="text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-full p-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-primary" />
        </button>
        <h1 className="font-bold text-base text-primary tracking-tight">MatchUp</h1>
        <button 
          aria-label="Notifications" 
          className="text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-full p-1.5"
        >
          <Bell className="w-5 h-5 text-primary" />
        </button>
      </header>

      {/* Main Spinner Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 pb-24">
        <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
          {/* Animated SVG Ring */}
          <svg className="animate-spin w-full h-full text-primary" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"></circle>
            <path 
              className="opacity-80" 
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" 
              fill="currentColor"
            ></path>
          </svg>
          {/* Inner ambient pulse */}
          <div className="absolute inset-0 m-auto w-10 h-10 bg-secondary-container/50 rounded-full animate-pulse opacity-60"></div>
        </div>

        {/* Informational Loading Texts */}
        <h2 className="text-lg font-bold text-on-surface text-center px-4 leading-normal">
          내 맞춤 정책을 찾고 있어요…<br />
          잠깐만요!
        </h2>
        <p className="text-xs text-on-surface-variant font-medium mt-3 text-center">
          가장 적합한 혜택을 분석 중입니다.
        </p>
      </main>

      {/* Bottom Simulated Navigation Panel */}
      <nav className="absolute bottom-0 left-0 right-0 max-w-md mx-auto flex justify-around items-center bg-surface px-5 py-2.5 shadow-[0px_-2px_12px_rgba(0,0,0,0.04)] rounded-t-2xl border-t border-surface-container-high/40">
        <button className="flex flex-col items-center justify-center bg-secondary-container text-on-secondary-container rounded-xl px-4 py-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-primary mb-1 animate-ping"></div>
          <span className="text-[10px] font-bold">홈</span>
        </button>
        <button className="flex flex-col items-center justify-center text-on-surface-variant px-4 py-1.5 opacity-40 pointer-events-none">
          <span className="text-[10px] font-semibold">탐색</span>
        </button>
        <button className="flex flex-col items-center justify-center text-on-surface-variant px-4 py-1.5 opacity-40 pointer-events-none">
          <span className="text-[10px] font-semibold">알림</span>
        </button>
        <button className="flex flex-col items-center justify-center text-on-surface-variant px-4 py-1.5 opacity-40 pointer-events-none">
          <span className="text-[10px] font-semibold">마이페이지</span>
        </button>
      </nav>
    </motion.div>
  );
}
