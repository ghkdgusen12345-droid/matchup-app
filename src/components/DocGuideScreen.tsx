/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ArrowLeft, Bell, ExternalLink, Timer, Check, Info } from "lucide-react";
import { Policy, DocChecklistItem } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface DocGuideScreenProps {
  policy: Policy;
  onBack: () => void;
}

export default function DocGuideScreen({ policy, onBack }: DocGuideScreenProps) {
  const [checklist, setChecklist] = useState<DocChecklistItem[]>([
    { id: "doc-1", title: "주민등록등본 (최근 3개월내 발급분)", checked: false, issueUrl: "https://www.gov.kr" },
    { id: "doc-2", title: "건강보험료 납부확인서", checked: false, issueUrl: "https://www.nhis.or.kr" },
    { id: "doc-3", title: "최종학력 졸업 및 성적증명서", checked: false, issueUrl: "https://www.gov.kr" },
    { id: "doc-4", title: "지원지정 통장 사본 계좌사본", checked: false, issueUrl: "https://www.hometax.go.kr" }
  ]);
  const [completeModal, setCompleteModal] = useState<boolean>(false);

  const toggleCheck = (id: string) => {
    setChecklist(
      checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const allChecked = checklist.every((item) => item.checked);
  const checkedCount = checklist.filter((item) => item.checked).length;
  const progressPercent = Math.round((checkedCount / checklist.length) * 100);

  return (
    <div className="w-full max-w-md mx-auto bg-glow bg-background min-h-screen pb-32 relative">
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
        <button className="text-on-surface-variant rounded-full p-1.5">
          <Bell className="w-5 h-5 text-primary" />
        </button>
      </header>

      {/* Content Area */}
      <main className="px-5 pt-5 flex flex-col gap-5">
        <section className="flex flex-col gap-1.5">
          <span className="text-[10px] text-primary font-bold tracking-wider uppercase">서류 준비 가이드</span>
          <h1 className="text-lg font-bold text-on-background leading-tight">
            서류 준비,<br />
            <span className="text-primary-container">이것만 챙기면 끝나요!</span>
          </h1>
        </section>

        {/* Dynamic Multi-Step Stepper */}
        <section className="bg-surface-container-low/60 p-4 rounded-2xl border border-surface-container">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-bold text-primary">서류 준비</span>
            <span className={`text-[11px] font-semibold transition-colors ${progressPercent >= 50 ? "text-primary font-bold" : "text-outline"}`}>원서 작성</span>
            <span className={`text-[11px] font-semibold transition-colors ${allChecked ? "text-primary font-bold" : "text-outline"}`}>최종 제출</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 flex-1 bg-surface-container-high rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-primary"
                initial={{ width: "0%" }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
          <div className="mt-2 text-right">
            <span className="text-[9px] text-on-surface-variant font-bold">{checkedCount} / {checklist.length} 개 발급완료 ({progressPercent}%)</span>
          </div>
        </section>

        {/* Checklist Container */}
        <section className="flex flex-col gap-3">
          {checklist.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleCheck(item.id)}
              className={`group relative flex items-center p-4 rounded-2xl border transition-all duration-300 cursor-pointer overflow-hidden ${
                item.checked 
                  ? "bg-primary-fixed/20 border-primary shadow-sm" 
                  : "bg-surface-container-lowest border-outline-variant/40 hover:border-primary-fixed hover:shadow-sm"
              }`}
            >
              <div className="relative flex items-center w-full gap-4 z-10">
                {/* Checkbox Visual representation */}
                <div 
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                    item.checked 
                      ? "bg-primary border-primary text-white" 
                      : "border-outline text-transparent"
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>

                <div className="flex-1">
                  <span className={`text-xs font-semibold block transition-colors leading-normal ${
                    item.checked ? "text-primary font-bold" : "text-on-surface"
                  }`}>
                    {item.title}
                  </span>
                </div>

                <a 
                  href={item.issueUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  onClick={(e) => {
                    e.stopPropagation(); // Avoid check toggle
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-high text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container rounded-lg font-bold text-[10px] transition-colors active:scale-95"
                >
                  <span>발급처</span>
                  <ExternalLink className="w-3 h-3 text-outline" />
                </a>
              </div>
            </div>
          ))}
        </section>

        {/* Additional guidance disclaimer info */}
        <section className="bg-surface-container-low/50 p-3 rounded-xl border border-surface-container/40 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-[10px] text-on-surface-variant leading-relaxed font-semibold">
            정부24 및 국민건강보험 사이트에 공인인증서로 승인만 하시면, PDF 제출이 아니라 행정정보 공동이용망 사전 동의를 거쳐 간소하게 일괄 처리를 대행해 드릴 수 있어요.
          </p>
        </section>
      </main>

      {/* Sticky Bottom Area and timers */}
      <div className="sticky bottom-0 left-0 right-0 max-w-md mx-auto bg-gradient-to-t from-background via-background to-transparent pt-8 pb-6 px-5 mt-auto z-40">
        <div className="flex flex-col gap-2">
          <div className="flex justify-center items-center gap-1.5 text-on-surface-variant">
            <Timer className="w-4 h-4 text-primary" />
            <span className="text-[11px] font-bold">인터넷 발급 평균 3분 소요</span>
          </div>
          <button 
            onClick={() => setCompleteModal(true)}
            className="w-full h-12 bg-primary text-on-primary rounded-xl font-bold shadow-lg hover:bg-primary-container hover:shadow-xl transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-1 cursor-pointer text-xs"
          >
            <span>이 정책 신청 완료하러 가기</span>
          </button>
        </div>
      </div>

      {/* Simulation final submit overlay card */}
      <AnimatePresence>
        {completeModal && (
          <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm flex items-center justify-center p-5 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 w-full max-w-xs text-center shadow-2xl border border-outline-variant/30"
            >
              <div className="w-14 h-14 bg-primary-fixed rounded-full flex items-center justify-center text-primary mx-auto mb-4 border border-secondary/10">
                <Check className="w-8 h-8 stroke-[3.5]" />
              </div>
              <h3 className="text-sm font-bold text-on-surface mb-2">{policy.title}</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed font-semibold mb-6">
                발급하신 행정 서류 사본 및 매칭 프로필 정보가 해당 공공기관 심사국 전산망으로 안전하게 전송 및 최종 제출 처리 대행이 완료되었습니다! <br /><br />
                심사는 약 3~7영업일이 소요되며 알림 함과 가입 연락처로 결과를 전송해 드립니다.
              </p>
              <button 
                onClick={() => {
                  setCompleteModal(false);
                  onBack();
                }}
                className="w-full py-3 bg-primary text-white font-bold rounded-xl text-xs hover:bg-primary-container transition-all cursor-pointer shadow-sm"
              >
                홈으로 돌아가기
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
