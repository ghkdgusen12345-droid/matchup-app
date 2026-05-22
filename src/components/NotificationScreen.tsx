/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ArrowLeft, Bell, BellRing, FileText, Sparkles } from "lucide-react";
import { AlertNotification } from "../types";
import { motion } from "motion/react";

interface NotificationScreenProps {
  onBack: () => void;
  onSelectAction: (message: string) => void;
}

export default function NotificationScreen({ onBack, onSelectAction }: NotificationScreenProps) {
  const notifications: AlertNotification[] = [
    {
      id: "noti-1",
      tag: "마감 임박",
      type: "urgent",
      timeText: "10분 전",
      text: "안산시 청년 취업지원금 접수 마감이 3일 전(D-3)입니다! 등록 서류를 점검하고 지금 신청하세요."
    },
    {
      id: "noti-2",
      tag: "새 공고",
      type: "success",
      timeText: "1시간 전",
      text: "경기도 내 청년 기본소득 신규 공고가 신설 등록되었습니다. 내 정보 기준 예상 적합 매칭률은 92%입니다."
    },
    {
      id: "noti-3",
      tag: "서류 안내",
      type: "info",
      timeText: "어제",
      text: "발급해 두신 주민등록등본의 유효기간(3개월) 만료 예정입니다. 원활한 신청을 위해 미리 모바일 재발급을 권해 드립니다."
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-md mx-auto flex flex-col bg-background min-h-screen pb-24"
    >
      {/* Header */}
      <header className="sticky top-0 z-50 flex justify-between items-center w-full px-5 h-12 bg-background border-b border-surface-container-high/60">
        <button 
          onClick={onBack}
          aria-label="Go back" 
          className="text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-full p-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-primary" />
        </button>
        <h1 className="font-bold text-base text-primary tracking-tight">MatchUp</h1>
        <button className="text-on-surface-variant rounded-full p-1.5 relative">
          <Bell className="w-5 h-5 text-primary" />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-error rounded-full"></span>
        </button>
      </header>

      {/* Main content */}
      <main className="px-5 pt-4">
        <h1 className="text-lg font-bold text-primary mb-5">알림</h1>

        <div className="flex flex-col gap-4">
          {notifications.map((noti) => {
            return (
              <div
                key={noti.id}
                onClick={() => onSelectAction(noti.text)}
                className="flex items-start gap-4 p-4 bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/30 cursor-pointer hover:bg-surface-container-low transition-colors active:scale-[0.98]"
              >
                {/* Visual Icon based on notification level */}
                <div className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl ${
                  noti.type === "urgent"
                    ? "bg-error-container text-error"
                    : noti.type === "success"
                      ? "bg-primary-fixed text-primary"
                      : "bg-surface-container text-on-surface-variant"
                }`}>
                  {noti.type === "urgent" ? (
                    <BellRing className="w-5 h-5" />
                  ) : noti.type === "success" ? (
                    <Sparkles className="w-5 h-5" />
                  ) : (
                    <FileText className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-grow">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className={`text-xs font-bold ${
                      noti.type === "urgent"
                        ? "text-error"
                        : noti.type === "success"
                          ? "text-primary"
                          : "text-on-surface-variant"
                    }`}>
                      [{noti.tag}]
                    </span>
                    <span className="text-[10px] text-outline font-semibold">{noti.timeText}</span>
                  </div>
                  <p className="text-[11px] font-medium text-on-surface leading-relaxed mt-1">
                    {noti.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </motion.div>
  );
}
