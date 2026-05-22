/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  ArrowLeft, 
  Bell, 
  CheckCircle2, 
  XCircle, 
  Building, 
  DollarSign, 
  Calendar, 
  Bot, 
  HelpCircle,
  FileCheck,
  AlertTriangle,
  RotateCw,
  Bookmark
} from "lucide-react";
import { Policy, UserProfile } from "../types";
import { motion } from "motion/react";

interface PolicyDetailScreenProps {
  policy: Policy;
  matchScore: number;
  profile: UserProfile;
  onBack: () => void;
  onGoToGuide: (policy: Policy) => void;
}

export default function PolicyDetailScreen({
  policy,
  matchScore,
  profile,
  onBack,
  onGoToGuide
}: PolicyDetailScreenProps) {
  const [aiReport, setAiReport] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [bookmarked, setBookmarked] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string>("");

  // Individual criteria testing for visual "충족" / "미충족" chips
  const isAgeMatched = profile.age >= policy.minAge && profile.age <= policy.maxAge;
  const isResidenceMatched = policy.residence === "전국" || policy.residence === profile.residence;
  
  const isIncomeMatched = (() => {
    if (policy.maxIncomeTier === 999) return true;
    if (profile.income === "none") return true;
    return Number(profile.income) <= policy.maxIncomeTier;
  })();

  const isEnrollmentMatched = policy.enrollment.includes(profile.enrollment);

  // Trigger Gemini AI generation safely proxying through our server
  const fetchAiAnalysis = async () => {
    setLoadingAi(true);
    setErrorText("");
    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          profile,
          policy
        })
      });
      if (!response.ok) {
        throw new Error("서버와의 통신이 원활하지 않습니다. 잠시 후 다시 시도해 주세요.");
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setAiReport(data.analysis || "AI가 보고서를 작성하지 못했습니다.");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "보고서를 생성하는 중 오류가 발생했습니다.");
    } finally {
      setLoadingAi(false);
    }
  };

  const getKoreanIncomeLabel = (incomeVal: string) => {
    if (incomeVal === "none") return "수 기준 무관";
    return `기준중위소득 ${incomeVal}% 이하`;
  };

  return (
    <div className="w-full max-w-md mx-auto bg-background min-h-screen pb-40 relative">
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
        <div className="flex gap-1">
          <button 
            onClick={() => setBookmarked(!bookmarked)}
            className="text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-full p-1.5 cursor-pointer"
            title="정책 보관함 추가"
          >
            <Bookmark className={`w-5 h-5 ${bookmarked ? "text-secondary fill-secondary" : "text-primary"}`} />
          </button>
          <button 
            aria-label="Notifications" 
            className="text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-full p-1.5"
          >
            <Bell className="w-5 h-5 text-primary" />
          </button>
        </div>
      </header>

      {/* Detail Headings */}
      <main className="px-5 pt-4 flex flex-col gap-5">
        <section className="flex flex-col gap-1.5 align-start">
          <div className="flex gap-2 items-center">
            <span className="inline-flex px-3 py-1 bg-primary-fixed text-on-primary-fixed text-[10px] font-bold rounded-full">
              {policy.category}지원
            </span>
            <span className="inline-flex px-3 py-1 bg-surface-container-highest text-on-surface-variant text-[10px] font-bold rounded-full">
              {policy.dDay === "상시접수" ? "상시접수" : "기간선별접수"}
            </span>
          </div>
          <h2 className="text-xl font-bold text-on-background tracking-tight mt-1 leading-normal">
            {policy.title}
          </h2>
        </section>

        {/* Dynamic Highlight Banner based on Eligibility Score Level */}
        {matchScore >= 75 ? (
          <section className="bg-gradient-to-r from-secondary to-primary/80 text-on-secondary rounded-2xl p-4 flex items-center gap-3 shadow-md border border-secondary/10">
            <CheckCircle2 className="w-8 h-8 text-white animate-pulse" />
            <div>
              <span className="text-xs text-white/80 font-bold block uppercase tracking-wide">AI 분석 자격 판독</span>
              <span className="text-sm font-extrabold text-white tracking-tight">
                ✓ {matchScore}% 대상 조건에 적합합해요!
              </span>
            </div>
          </section>
        ) : (
          <section className="bg-error-container text-on-error-container rounded-2xl p-4 flex items-start gap-3 border border-error/20">
            <AlertTriangle className="w-6 h-6 text-error flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-xs text-on-error-container/80 font-bold block">AI 분석 자격 판독</span>
              <p className="text-xs font-bold text-error tracking-tight mt-0.5 leading-normal">
                아쉽지만 현재 입력한 조건으로는 일부 자격 기준 미달이에요.
              </p>
            </div>
          </section>
        )}

        {/* Informational Bento Grid Summary */}
        <section className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-on-surface-variant text-[11px] font-semibold flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-outline" />
                주관기관
              </span>
              <span className="text-xs font-bold text-on-surface">{policy.host}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-on-surface-variant text-[11px] font-semibold flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-outline" />
                지원내용
              </span>
              <span className="text-xs font-bold text-primary leading-normal">{policy.benefit}</span>
            </div>
            
            <div className="flex flex-col gap-1 col-span-2 bg-surface-container-low/60 p-3 rounded-xl mt-2 border border-surface-container">
              <span className="text-on-surface-variant text-[11px] font-semibold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-outline" />
                신청기간
              </span>
              <span className="text-xs font-bold text-on-surface">{policy.period}</span>
            </div>
          </div>
        </section>

        {/* Detailed Criteria List */}
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-bold text-on-background">상세 자격 판단</h3>
          <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/30 overflow-hidden divide-y divide-surface-container">
            {/* 1. Age check */}
            <div className={`flex items-center justify-between p-4 transition-colors ${isAgeMatched ? "bg-primary-fixed/15" : "bg-error-container/10"}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-surface-container-high/60 flex items-center justify-center text-primary text-xs font-bold">
                  나이
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-on-surface-variant font-semibold">조건: 만 {policy.minAge}~{policy.maxAge}세</span>
                  <span className="text-xs font-bold text-on-surface">나의 정보: 만 {profile.age}세</span>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                isAgeMatched ? "text-primary bg-primary-fixed" : "text-error bg-error-container"
              }`}>
                {isAgeMatched ? "충족" : "미충족"}
              </span>
            </div>

            {/* 2. Residence check */}
            <div className={`flex items-center justify-between p-4 transition-colors ${isResidenceMatched ? "bg-primary-fixed/15" : "bg-error-container/10"}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-surface-container-high/60 flex items-center justify-center text-primary text-xs font-bold">
                  지역
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-on-surface-variant font-semibold">조건: {policy.residence === "전국" ? "전국 거주자" : `${policy.residence} 거주자`}</span>
                  <span className="text-xs font-bold text-on-surface">나의 정보: {profile.residence} 거주</span>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                isResidenceMatched ? "text-primary bg-primary-fixed" : "text-error bg-error-container"
              }`}>
                {isResidenceMatched ? "충족" : "미충족"}
              </span>
            </div>

            {/* 3. Income check */}
            <div className={`flex items-center justify-between p-4 transition-colors ${isIncomeMatched ? "bg-primary-fixed/15" : "bg-error-container/10"}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-surface-container-high/60 flex items-center justify-center text-primary text-xs font-bold">
                  소득
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-on-surface-variant font-semibold">조건: {policy.maxIncomeTier === 999 ? "무관" : `중위소득 ${policy.maxIncomeTier}% 이하`}</span>
                  <span className="text-xs font-bold text-on-surface">나의 정보: {getKoreanIncomeLabel(profile.income)}</span>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                isIncomeMatched ? "text-primary bg-primary-fixed" : "text-error bg-error-container"
              }`}>
                {isIncomeMatched ? "충족" : "미충족"}
              </span>
            </div>

            {/* 4. Enrollment check */}
            <div className={`flex items-center justify-between p-4 transition-colors ${isEnrollmentMatched ? "bg-primary-fixed/15" : "bg-error-container/10"}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-surface-container-high/60 flex items-center justify-center text-primary text-xs font-bold">
                  학격
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-on-surface-variant font-semibold">조건: {policy.enrollment.join("/")}</span>
                  <span className="text-xs font-bold text-on-surface">나의 정보: {profile.enrollment}</span>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                isEnrollmentMatched ? "text-primary bg-primary-fixed" : "text-error bg-error-container"
              }`}>
                {isEnrollmentMatched ? "충족" : "미충족"}
              </span>
            </div>
          </div>
        </section>

        {/* Real Live Google Gemini AI Report block */}
        <section className="bg-surface-container rounded-2xl p-4 border border-primary/10 relative overflow-hidden">
          <div className="flex items-center gap-2 mb-3">
            <Bot className="w-5 h-5 text-secondary" />
            <h4 className="text-xs font-bold text-on-surface tracking-tight">AI 복지 맞춤 전문 분석 의견</h4>
          </div>

          {aiReport ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-on-surface-variant leading-relaxed bg-white/70 backdrop-blur-md p-4 rounded-xl border border-white/20 whitespace-pre-line font-medium"
            >
              {aiReport}
              <button 
                onClick={fetchAiAnalysis}
                className="mt-4 w-full py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200/90 text-[11px] font-bold text-slate-700 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-[0.98]"
              >
                <RotateCw className="w-3 h-3" />
                분석 다시 요청하기
              </button>
            </motion.div>
          ) : (
            <div className="bg-white/50 p-4 rounded-xl text-center border border-white/10">
              <p className="text-[11px] text-on-surface-variant font-medium leading-relaxed mb-4">
                이 정책의 상세 수혜 자격 기준과 내가 수혜 시 얻을 수 있는 통계 혜택, 그리고 필수 준비 서류까지 분석해 드려요.
              </p>
              <button
                onClick={fetchAiAnalysis}
                disabled={loadingAi}
                className="w-full h-11 bg-primary text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer hover:bg-primary-container disabled:opacity-50"
              >
                {loadingAi ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin text-white" />
                    AI 맞춤 분석 보고서 분석 중...
                  </>
                ) : (
                  <>
                    <Bot className="w-4 h-4 text-white" />
                    AI 맞춤형 심층 보고서 받기
                  </>
                )}
              </button>
              {errorText && (
                <p className="mt-2.5 text-xs text-error font-medium flex items-center gap-1 justify-center">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {errorText}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Advice alert */}
        <section className="mb-8">
          <p className="text-center text-[10px] text-on-surface-variant flex items-center justify-center gap-1.5 bg-surface-container-low py-3 px-2 rounded-xl border border-outline-variant/20 leading-relaxed font-semibold">
            <HelpCircle className="w-3.5 h-3.5 text-outline" />
            AI 분석 결과는 참고용이며 최종 수혜 대상 결정은 주관 관공서에서 심사해요.
          </p>
        </section>
      </main>

      {/* Floating Bottom Action Drawer */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-surface/95 backdrop-blur-md border-t border-surface-container-high p-4 flex flex-col gap-2 z-40 shadow-[0px_-4px_16px_rgba(0,0,0,0.06)]">
        <button 
          onClick={() => onGoToGuide(policy)}
          className="w-full h-12 bg-primary text-on-primary rounded-xl font-bold hover:bg-primary/95 transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-sm text-xs cursor-pointer group"
        >
          <FileCheck className="w-4 h-4 text-white" />
          신청 필수 서류 준비 가이드 보기
          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-ping"></span>
        </button>
        <button 
          onClick={() => alert(`${policy.host} 및 해당 정부포털의 원본 공고 사이트로 가상의 행정 통신망이 연동되었습니다.`)}
          className="w-full h-12 bg-surface-container-high text-on-surface rounded-xl font-bold hover:bg-surface-variant transition-all active:scale-[0.98] flex items-center justify-center text-xs cursor-pointer"
        >
          원본 공고 사이트 바로가기
        </button>
      </div>
    </div>
  );
}
