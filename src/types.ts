/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Policy {
  id: string;
  title: string;
  category: string;
  host: string;
  benefit: string;
  period: string;
  dDay: string;
  minAge: number;
  maxAge: number;
  residence: string;
  maxIncomeTier: number; // e.g. 50, 100, 120, 150, 999 (999 means no limit)
  enrollment: string[];  // e.g. ["재학", "휴학", "졸업", "기타"]
  interests: string[];   // e.g. ["취업", "교육", "주거", "금융", "건강", "문화", "창업"]
  description: string;
}

export interface UserProfile {
  name: string;
  age: number;
  residence: string;     // e.g. "경기", "서울", "인천", "부산"
  income: string;        // e.g. "150" (150% 이하), "100" (100% 이하), "50" (50% 이하), "none" (잘 모르겠어요)
  enrollment: string;    // e.g. "재학", "휴학", "졸업", "기타"
  interests: string[];   // e.g. ["취업", "교육", "주거", "금융", "건강", "문화"]
}

export interface AlertNotification {
  id: string;
  tag: string;
  type: "urgent" | "success" | "info";
  timeText: string;
  text: string;
}

export interface DocChecklistItem {
  id: string;
  title: string;
  checked: boolean;
  issueUrl: string;
}
