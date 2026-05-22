/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Briefcase, 
  GraduationCap, 
  Home, 
  Coins, 
  Heart, 
  Palette, 
  ChevronDown 
} from "lucide-react";
import { UserProfile } from "../types";
import { motion } from "motion/react";

interface OnboardingScreenProps {
  initialProfile: UserProfile;
  onSubmit: (profile: UserProfile) => void;
}

export default function OnboardingScreen({ initialProfile, onSubmit }: OnboardingScreenProps) {
  const [name, setName] = useState(initialProfile.name || "김한양");
  const [age, setAge] = useState<number>(initialProfile.age || 25);
  const [residence, setResidence] = useState<string>(initialProfile.residence || "경기");
  const [income, setIncome] = useState<string>(initialProfile.income || "150");
  const [enrollment, setEnrollment] = useState<string>(initialProfile.enrollment || "재학");
  const [selectedInterests, setSelectedInterests] = useState<string[]>(initialProfile.interests || ["취업", "교육"]);

  const interestOptions = [
    { name: "취업", icon: Briefcase },
    { name: "교육", icon: GraduationCap },
    { name: "주거", icon: Home },
    { name: "금융", icon: Coins },
    { name: "건강", icon: Heart },
    { name: "문화", icon: Palette }
  ];

  const handleInterestToggle = (interestName: string) => {
    if (selectedInterests.includes(interestName)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interestName));
    } else {
      setSelectedInterests([...selectedInterests, interestName]);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      age: Number(age),
      residence,
      income,
      enrollment,
      interests: selectedInterests
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-md mx-auto flex flex-col bg-background min-h-screen px-5 pt-14 pb-32"
    >
      <header className="mb-6">
        <div className="text-2xl font-extrabold text-primary mb-2 tracking-tight">MatchUp</div>
        <h1 className="text-xl font-bold text-on-background leading-normal">
          내 정보를 입력하면<br />
          맞춤 정책을 찾아드려요
        </h1>
      </header>

      <form onSubmit={handleFormSubmit} className="flex flex-col gap-6 flex-grow">
        {/* Name Input for personal touch */}
        <section>
          <label className="block text-xs font-bold text-on-surface-variant mb-2 ml-1" htmlFor="name">
            이름
          </label>
          <input
            id="name"
            type="text"
            className="w-full h-12 px-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm text-on-surface shadow-sm font-medium"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="이름을 입력하세요"
          />
        </section>

        {/* Age Input */}
        <section>
          <label className="block text-xs font-bold text-on-surface-variant mb-2 ml-1" htmlFor="age">
            나이
          </label>
          <div className="relative">
            <input
              id="age"
              type="number"
              min={1}
              max={150}
              className="w-full h-12 px-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm text-on-surface shadow-sm font-medium"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              required
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-on-surface-variant pointer-events-none">
              세
            </span>
          </div>
        </section>

        {/* Residence Select */}
        <section>
          <label className="block text-xs font-bold text-on-surface-variant mb-2 ml-1" htmlFor="residence">
            거주지역
          </label>
          <div className="relative">
            <select
              id="residence"
              className="w-full h-12 px-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm text-on-surface shadow-sm cursor-pointer pr-10 font-medium appearance-none"
              value={residence}
              onChange={(e) => setResidence(e.target.value)}
            >
              <option value="경기">경기</option>
              <option value="서울">서울</option>
              <option value="인천">인천</option>
              <option value="부산">부산</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-outline w-5 h-5" />
          </div>
        </section>

        {/* Income Bracket Select */}
        <section>
          <label className="block text-xs font-bold text-on-surface-variant mb-2 ml-1" htmlFor="income">
            소득구간
          </label>
          <div className="relative">
            <select
              id="income"
              className="w-full h-12 px-4 rounded-xl border border-outline-variant bg-surface-container-lowest focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm text-on-surface shadow-sm cursor-pointer pr-10 font-medium appearance-none"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
            >
              <option value="150">중위소득 150% 이하</option>
              <option value="120">중위소득 120% 이하</option>
              <option value="100">중위소득 100% 이하</option>
              <option value="50">중위소득 50% 이하</option>
              <option value="none">잘 모르겠어요 (전체 검색)</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-outline w-5 h-5" />
          </div>
        </section>

        {/* Enrollment Status Buttons */}
        <section>
          <label className="block text-xs font-bold text-on-surface-variant mb-2 ml-1">
            학적상태
          </label>
          <div className="grid grid-cols-4 gap-2">
            {["재학", "휴학", "졸업", "기타"].map((status) => {
              const isActive = enrollment === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setEnrollment(status)}
                  className={`py-3 rounded-full text-xs font-semibold border transition-all text-center ${
                    isActive
                      ? "bg-primary-fixed border-primary text-on-primary-fixed shadow-sm font-bold"
                      : "bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </section>

        {/* Areas of Interest Multi Select */}
        <section>
          <label className="block text-xs font-bold text-on-surface-variant mb-2 ml-1 text-on-surface-variant/90">
            관심분야 <span className="font-normal text-outline text-[11px] ml-1">(다중선택 가능)</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {interestOptions.map((opt) => {
              const isSelected = selectedInterests.includes(opt.name);
              const Icon = opt.icon;
              return (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => handleInterestToggle(opt.name)}
                  className={`h-11 px-4 rounded-full text-xs font-semibold border transition-all flex items-center gap-2 justify-start ${
                    isSelected
                      ? "bg-primary-fixed border-primary text-on-primary-fixed font-bold shadow-sm"
                      : "bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isSelected ? "text-primary" : "text-outline"}`} />
                  {opt.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Floating/Fixed Sticky Bottom Button Area */}
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-5 bg-gradient-to-t from-background via-background/95 to-transparent z-10 pb-6">
          <button
            type="submit"
            className="w-full h-12 bg-primary text-on-primary rounded-xl font-bold shadow-lg hover:bg-primary-container active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer text-sm tracking-wide"
          >
            다음
          </button>
        </div>
      </form>
    </motion.div>
  );
}
