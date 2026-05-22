/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { UserProfile, Policy } from "./types";
import OnboardingScreen from "./components/OnboardingScreen";
import LoadingScreen from "./components/LoadingScreen";
import PolicyListScreen from "./components/PolicyListScreen";
import PolicyDetailScreen from "./components/PolicyDetailScreen";
import NotificationScreen from "./components/NotificationScreen";
import DocGuideScreen from "./components/DocGuideScreen";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<
    "onboarding" | "loading" | "list" | "detail" | "notifications" | "docguide"
  >("onboarding");

  const [profile, setProfile] = useState<UserProfile>({
    name: "김한양",
    age: 25,
    residence: "경기",
    income: "150",
    enrollment: "재학",
    interests: ["취업", "교육"]
  });

  const [policies, setPolicies] = useState<Policy[]>([]);
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [selectedPolicyScore, setSelectedPolicyScore] = useState<number>(100);

  // Robust policies database fetching from our full-stack Express server
  useEffect(() => {
    async function fetchPolicies() {
      try {
        const response = await fetch("/api/policies");
        if (response.ok) {
          const data = await response.json();
          if (data.policies && data.policies.length > 0) {
            setPolicies(data.policies);
            return;
          }
        }
      } catch (err) {
        console.warn("Express endpoint not ready yet during direct cold compile, using failsafe fallback.");
      }

      // Standalone failsafe block in case Express server has not finished hot reboot yet
      const fallbackPolicies: Policy[] = [
        {
          id: "ansan-job",
          title: "안산시 청년 취업지원금",
          category: "취업",
          host: "안산시청",
          benefit: "월 50만원 (최대 6개월 / 최대 300만원)",
          period: "2026.06.01 ~ 2026.06.30",
          dDay: "D-7",
          minAge: 19,
          maxAge: 34,
          residence: "경기",
          maxIncomeTier: 120,
          enrollment: ["휴학", "졸업", "기타"],
          interests: ["취업", "교육"],
          description: "취업을 준비하고 있는 안산 지역 미취업 청년들의 생활 안정을 돕기 위해 무상으로 지급하는 소득 보장 자금입니다."
        },
        {
          id: "gyeonggi-edu",
          title: "경기도 청년 기술교육 바우처",
          category: "교육",
          host: "경기도",
          benefit: "연 최대 200만원 교육 바우처",
          period: "2026.06.01 ~ 2026.07.15",
          dDay: "D-14",
          minAge: 19,
          maxAge: 39,
          residence: "경기",
          maxIncomeTier: 150,
          enrollment: ["재학", "휴학", "졸업", "기타"],
          interests: ["교육", "취업"],
          description: "경기도 내 청년들이 IT, 제조, 디자인 등 고부가가치 기술 교육을 원활히 이수할 수 있도록 직업 훈련과 학원비 바우처를 무상 지원합니다."
        },
        {
          id: "youth-rent",
          title: "청년 월세 지원사업",
          category: "주거",
          host: "국토교통부",
          benefit: "월 최대 20만원 (최대 12개월)",
          period: "상시접수 (2026.12.31 까지)",
          dDay: "D-21",
          minAge: 19,
          maxAge: 34,
          residence: "전국",
          maxIncomeTier: 100,
          enrollment: ["재학", "휴학", "졸업", "기타"],
          interests: ["주거"],
          description: "저소득 독립 청년의 전월세 주거비 경감을 지원해 안정적인 미래 준비 여건을 보장해 드리는 보건 주거 지원 복지 정책입니다."
        },
        {
          id: "leap-acc",
          title: "청년도약계좌",
          category: "금융",
          host: "서민금융진흥원",
          benefit: "본인 납입금 대비 매월 최대 6% 매칭 기여금 및 이자 소득세 비과세",
          period: "매월 1일 ~ 15일 신청",
          dDay: "상시접수",
          minAge: 19,
          maxAge: 34,
          residence: "전국",
          maxIncomeTier: 180,
          enrollment: ["재학", "휴학", "졸업", "기타"],
          interests: ["금융"],
          description: "청년들의 자산 형성을 유도하기 위해 본인의 연 저축 기부금과 상응하는 국고 보조금을 매월 매칭 지급하고 특별 우대 금리를 지원하는 장기 적금 계좌입니다."
        }
      ];
      setPolicies(fallbackPolicies);
    }
    fetchPolicies();
  }, [currentScreen]);

  const handleOnboardingSubmit = (newProfile: UserProfile) => {
    setProfile(newProfile);
    setCurrentScreen("loading");
  };

  const handleLoadingComplete = () => {
    setCurrentScreen("list");
  };

  const handleSelectPolicy = (policy: Policy, score: number) => {
    setSelectedPolicy(policy);
    setSelectedPolicyScore(score);
    setCurrentScreen("detail");
  };

  const handleAlertClick = (text: string) => {
    alert(`[알림 원문 팝업] ${text}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      {/* Constraints wrapper to emulate high-fidelity mobile previews on desktop */}
      <div className="w-full max-w-md min-h-screen bg-background relative shadow-2xl overflow-y-auto no-scrollbar border-x border-slate-900">
        
        {currentScreen === "onboarding" && (
          <OnboardingScreen 
            initialProfile={profile} 
            onSubmit={handleOnboardingSubmit} 
          />
        )}

        {currentScreen === "loading" && (
          <LoadingScreen 
            onBack={() => setCurrentScreen("onboarding")} 
            onComplete={handleLoadingComplete} 
          />
        )}

        {currentScreen === "list" && (
          <PolicyListScreen 
            profile={profile} 
            policies={policies} 
            onSelectPolicy={handleSelectPolicy}
            onModifyProfile={() => setCurrentScreen("onboarding")}
            onGoToNotifications={() => setCurrentScreen("notifications")}
          />
        )}

        {currentScreen === "detail" && selectedPolicy && (
          <PolicyDetailScreen 
            policy={selectedPolicy} 
            matchScore={selectedPolicyScore}
            profile={profile}
            onBack={() => setCurrentScreen("list")}
            onGoToGuide={() => setCurrentScreen("docguide")}
          />
        )}

        {currentScreen === "notifications" && (
          <NotificationScreen 
            onBack={() => setCurrentScreen("list")}
            onSelectAction={handleAlertClick}
          />
        )}

        {currentScreen === "docguide" && selectedPolicy && (
          <DocGuideScreen 
            policy={selectedPolicy} 
            onBack={() => setCurrentScreen("detail")}
          />
        )}

      </div>
    </div>
  );
}
