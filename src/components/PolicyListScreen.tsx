/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  ArrowLeft, 
  Bell, 
  Building2, 
  Coins, 
  Search, 
  FilterX, 
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles
} from "lucide-react";
import { Policy, UserProfile } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface PolicyListScreenProps {
  profile: UserProfile;
  policies: Policy[];
  onSelectPolicy: (policy: Policy, matchScore: number) => void;
  onModifyProfile: () => void;
  onGoToNotifications: () => void;
}

export default function PolicyListScreen({
  profile,
  policies,
  onSelectPolicy,
  onModifyProfile,
  onGoToNotifications
}: PolicyListScreenProps) {
  const [activeSort, setActiveSort] = useState<"matching" | "deadline" | "newest">("matching");
  const [selectedCategory, setSelectedCategory] = useState<string>("전체");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string>("");

  const categories = ["전체", "창업", "취업", "교육", "주거", "금융", "건강", "문화"];

  // Utility to compute compatibility match rate dynamically for educational realism
  const calculateMatchScore = (policy: Policy): number => {
    let score = 30; // base score

    // 1. Age match (up to 20%)
    if (profile.age >= policy.minAge && profile.age <= policy.maxAge) {
      score += 20;
    } else {
      const diff = Math.min(Math.abs(profile.age - policy.minAge), Math.abs(profile.age - policy.maxAge));
      score += Math.max(0, 20 - diff * 3);
    }

    // 2. Residence match (up to 20%)
    if (policy.residence === "전국") {
      score += 20;
    } else if (policy.residence === profile.residence) {
      score += 20;
    } else {
      score += 5; // partly compatible
    }

    // 3. Income match (up to 20%)
    if (policy.maxIncomeTier === 999) {
      score += 20;
    } else if (profile.income === "none") {
      score += 15; // neutral
    } else {
      const userIncomeVal = Number(profile.income);
      if (userIncomeVal <= policy.maxIncomeTier) {
        score += 20;
      } else {
        const gap = userIncomeVal - policy.maxIncomeTier;
        score += Math.max(0, 20 - gap * 0.4);
      }
    }

    // 4. Interests override match (up to 10%)
    const hasInterestMatch = policy.interests.some(interest => profile.interests.includes(interest));
    if (hasInterestMatch) {
      score += 10;
    }

    // cap it between 50% and 100% just to keep visual positivity
    return Math.min(100, Math.max(50, Math.round(score)));
  };

  // Map policies to match metrics
  const mappedPolicies = policies.map(p => ({
    ...p,
    matchScore: calculateMatchScore(p)
  }));

  // Filtering steps
  let filtered = mappedPolicies.filter(p => {
    // Category match
    if (selectedCategory !== "전체" && p.category !== selectedCategory) {
      return false;
    }
    // Search match
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const titleMatch = p.title.toLowerCase().includes(q);
      const descMatch = p.description.toLowerCase().includes(q);
      const hostMatch = p.host.toLowerCase().includes(q);
      if (!titleMatch && !descMatch && !hostMatch) return false;
    }
    return true;
  });

  // Sorting steps
  if (activeSort === "matching") {
    filtered.sort((a, b) => b.matchScore - a.matchScore);
  } else if (activeSort === "deadline") {
    // Treat "상시접수" as low priority, numbered D-Days sorted first
    const getDDayWeight = (d: string) => {
      if (d === "상시접수") return 999;
      const num = parseInt(d.replace(/[^0-9]/g, ""));
      return isNaN(num) ? 500 : num;
    };
    filtered.sort((a, b) => getDDayWeight(a.dDay) - getDDayWeight(b.dDay));
  } else if (activeSort === "newest") {
    // alphabetical or slight ID sort for mock latest
    filtered.sort((a, b) => b.id.localeCompare(a.id));
  }

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 2500);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-surface min-h-screen pb-24 relative">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-background flex justify-between items-center w-full px-5 h-12 border-b border-surface-container-high/60">
        <button 
          onClick={onModifyProfile}
          className="text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-full p-1.5 cursor-pointer"
          title="프로필 수정하기"
        >
          <ArrowLeft className="w-5 h-5 text-primary" />
        </button>
        <span onClick={onModifyProfile} className="font-bold text-base text-primary tracking-tight cursor-pointer">MatchUp</span>
        <button 
          onClick={onGoToNotifications}
          className="text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-full p-1.5 relative cursor-pointer"
          title="알림 함"
        >
          <Bell className="w-5 h-5 text-primary" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full animate-pulse"></span>
        </button>
      </header>

      {/* Main Container */}
      <main className="px-5 pt-4">
        {/* Welcome Headline card */}
        <section className="mb-6 flex justify-between items-end bg-gradient-to-br from-primary-container to-primary text-on-primary p-5 rounded-2xl shadow-md border border-primary-container">
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-bold tracking-tight text-white">{profile.name}님의 맞춤 정책</h1>
            <p className="text-xs text-on-primary-container/90">현재 지원 가능한 최적의 정책을 분석했습니다.</p>
          </div>
          <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/15 backdrop-blur-md">
            <span className="text-[10px] font-bold text-white block uppercase tracking-wider">나이/거주</span>
            <span className="text-xs font-bold text-white">{profile.age}세 / {profile.residence}</span>
          </div>
        </section>

        {/* Search Bar */}
        <section className="mb-4 relative">
          <input
            type="text"
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-xs text-on-surface shadow-sm font-medium"
            placeholder="정책명, 주관기관, 지원혜택 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline w-4 h-4 pointer-events-none" />
        </section>

        {/* Sticky sorted tabs and category scroll */}
        <section className="sticky top-12 z-30 bg-surface/95 backdrop-blur-md pb-2 pt-1 border-b border-surface-container-high/40">
          {/* Sorting Headers */}
          <div className="flex gap-4 border-b border-surface-variant pb-2 mb-2">
            {[
              { id: "matching", label: "매칭률순" },
              { id: "deadline", label: "마감임박순" },
              { id: "newest", label: "최신순" }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveSort(tab.id as any)}
                className={`font-semibold text-xs tracking-tight transition-colors pb-1 border-b-2 cursor-pointer ${
                  activeSort === tab.id
                    ? "text-primary border-primary font-bold"
                    : "text-on-surface-variant border-transparent font-medium hover:text-primary/70"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Horizontal category scroll bar */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-5 px-5 no-scrollbar scroll-smooth">
            {categories.map((cat) => {
              const capActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap px-4 py-1.5 rounded-full text-[11px] font-semibold transition-all border cursor-pointer ${
                    capActive
                      ? "bg-primary border-primary text-on-primary font-bold shadow-sm scale-102"
                      : "bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Dynamic List Rendering */}
        <section className="mt-4 flex flex-col gap-3">
          <AnimatePresence mode="popLayout">
            {filtered.length > 0 ? (
              filtered.map((item) => (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => onSelectPolicy(item, item.matchScore)}
                  className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30 flex flex-col gap-2.5 cursor-pointer hover:border-primary-fixed hover:-translate-y-0.5 card-transition relative overflow-hidden"
                >
                  {/* Matching Indicator Background Glow is highly dynamic */}
                  <div className={`absolute top-0 right-0 w-16 h-16 pointer-events-none rounded-bl-full bg-primary/5 transition-opacity`}></div>

                  <div className="flex justify-between items-center z-10">
                    <div className="flex gap-1.5 items-center">
                      <span className="bg-surface-container px-2 py-0.5 rounded-md text-primary font-bold text-[10px]">
                        {item.category}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                        item.dDay === "상시접수"
                          ? "bg-surface-container text-on-surface-variant"
                          : "bg-error-container text-error font-bold"
                      }`}>
                        {item.dDay}
                      </span>
                    </div>
                  </div>

                  <h2 className="text-sm font-bold text-on-surface tracking-tight leading-snug line-clamp-1">{item.title}</h2>
                  
                  <div className="flex flex-col gap-1 mt-0.5">
                    <p className="text-[11px] text-on-surface-variant font-medium flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-outline flex-shrink-0" />
                      {item.host}
                    </p>
                    <p className="text-[11px] text-on-surface-variant font-medium flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 text-outline flex-shrink-0" />
                      {item.benefit}
                    </p>
                  </div>

                  <div className="mt-2.5 flex justify-between items-end border-t border-surface-variant pt-2.5">
                    <span className="text-[10px] text-on-surface-variant font-medium">나와의 적합 매칭률</span>
                    <div className="flex items-center gap-1">
                      {item.matchScore >= 95 && <Sparkles className="w-3 h-3 text-secondary animate-pulse" />}
                      <span className="text-sm font-extrabold text-primary">{item.matchScore}%</span>
                    </div>
                  </div>
                </motion.article>
              ))
            ) : (
              /* Screen 4: EMPTY STATE */
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-12 px-4 text-center mt-6"
              >
                <div className="w-24 h-24 mb-5 rounded-full bg-surface-container border border-surface-variant/50 flex items-center justify-center text-outline">
                  <FilterX className="w-12 h-12 text-primary/70" />
                </div>
                <h2 className="text-base font-bold text-on-surface mb-2">현재 조건에 맞는 공고가 없어요</h2>
                <p className="text-xs text-on-surface-variant max-w-[280px] leading-relaxed mb-6">
                  새로운 청년 지원 혜택 공고가 수배되면 스마트 알림으로 즉각 공유해 드릴게요!
                </p>

                <div className="flex flex-col gap-3 w-full max-w-[240px]">
                  <button 
                    onClick={() => triggerToast("🔔 맞춤 정책 알림 신청이 성공적으로 완료되었습니다!")}
                    className="w-full h-11 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary-container active:scale-95 transition-all shadow-sm flex items-center justify-center cursor-pointer"
                  >
                    알림 신청하기
                  </button>
                  <button 
                    onClick={onModifyProfile}
                    className="w-full h-11 bg-white text-primary border border-outline-variant text-xs font-bold rounded-xl hover:bg-surface-container-low active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                  >
                    프로필 수정
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Floating Interactive Toast */}
      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface text-xs py-3 px-5 rounded-xl shadow-lg font-semibold z-50 text-center whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {/* Persistent Bottom Navbar (Same as Loading / screen requirement) */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto flex justify-around items-center bg-surface px-5 py-2 z-40 shadow-[0px_-2px_12px_rgba(0,0,0,0.06)] rounded-t-2xl border-t border-surface-container-high/40">
        <button 
          onClick={onModifyProfile}
          className="flex flex-col items-center justify-center bg-secondary-container text-on-secondary-container rounded-xl px-4 py-1.5 transition-transform"
        >
          <TrendingUp className="w-4 h-4 mb-0.5 text-primary" strokeWidth={2.5} />
          <span className="text-[9px] font-bold">홈</span>
        </button>
        <button 
          onClick={() => triggerToast("🔍 탐색 서비스 준비 중입니다. 전체 목록을 보시려면 '전체' 카테고리를 활용해 주세요.")}
          className="flex flex-col items-center justify-center text-on-surface-variant px-4 py-1.5 rounded-xl hover:bg-surface-container-low active:scale-95 transition-colors"
        >
          <span className="text-xs font-semibold text-outline">탐색</span>
        </button>
        <button 
          onClick={onGoToNotifications}
          className="flex flex-col items-center justify-center text-on-surface-variant px-4 py-1.5 rounded-xl hover:bg-surface-container-low active:scale-95 transition-all relative"
        >
          <span className="text-xs font-semibold text-outline">알림</span>
          <span className="absolute top-1.5 right-4 w-1.5 h-1.5 bg-error rounded-full"></span>
        </button>
        <button 
          onClick={() => triggerToast("👤 마이페이지 준비 중입니다. 프로필을 고치시려면 왼쪽 위의 뒤로가기를 눌러주세요.")}
          className="flex flex-col items-center justify-center text-on-surface-variant px-4 py-1.5 rounded-xl hover:bg-surface-container-low active:scale-95 transition-colors"
        >
          <span className="text-xs font-semibold text-outline">마이페이지</span>
        </button>
      </nav>
    </div>
  );
}
