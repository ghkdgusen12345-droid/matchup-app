import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client as instructed
let aiInstance: GoogleGenAI | null = null;
function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in environment variables.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Policies Database definition
interface Policy {
  id: string;
  title: string;
  category: string;
  host: string;
  benefit: string;
  period: string;
  dDay: string;
  minAge: number;
  maxAge: number;
  residence: string; // "경기", "서울", "인천", "부산", "전국"
  maxIncomeTier: number; // 50 (50% 이하), 100 (100% 이하), 120 (120% 이하), 150 (150% 이하), 999 (무관)
  enrollment: string[]; // ["재학", "휴학", "졸업", "기타"]
  interests: string[]; // ["취업", "교육", "주거", "금융", "건강", "문화", "창업"]
  description: string;
}

const policies: Policy[] = [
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
    residence: "경기", // 안산은 경기도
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
    maxIncomeTier: 180, // 중위 180% 이하 (screenshot mentions 가구소득 중위 180% 이하)
    enrollment: ["재학", "휴학", "졸업", "기타"],
    interests: ["금융"],
    description: "청년들의 자산 형성을 유도하기 위해 본인의 연 저축 기부금과 상응하는 국고 보조금을 매월 매칭 지급하고 특별 우대 금리를 지원하는 장기 적금 계좌입니다."
  },
  {
    id: "startup-dream",
    title: "청년 창업 드림 기금",
    category: "창업",
    host: "중소벤처기업부",
    benefit: "최대 5,000만원 저금리 융자 및 1:1 창업 멘토링 프로그램",
    period: "2026.05.01 ~ 2026.11.30",
    dDay: "D-30",
    minAge: 19,
    maxAge: 39,
    residence: "전국",
    maxIncomeTier: 999, // 소득 무관
    enrollment: ["졸업", "기타"],
    interests: ["창업", "취업"],
    description: "혁신 아이템을 보유하고 창업을 계획 중이거나 창업한 지 3년 이내인 혁신 청년 사업가를 위해 전문 경영 지도와 저리 사업 자금을 지원합니다."
  },
  {
    id: "mind-health",
    title: "청년 마음건강 지원사업",
    category: "건강",
    host: "보건복지부",
    benefit: "3개월간 전문 심리상담 서비스 바우처 제공 (회당 6만원 상당)",
    period: "주소지 주민센터 상시 접수",
    dDay: "상시접수",
    minAge: 19,
    maxAge: 34,
    residence: "전국",
    maxIncomeTier: 999,
    enrollment: ["재학", "휴학", "졸업", "기타"],
    interests: ["건강"],
    description: "일상생활 및 대인관계 등 정서적 문제를 겪는 청년들의 심리 회복과 자아 분별력 회복을 도우며 맞춤형 심층 정서 상담을 제공합니다."
  },
  {
    id: "culture-pass",
    title: "청년 문화예술 패스",
    category: "문화",
    host: "문화체육관광부",
    benefit: "연 15만원 제휴 공연/전시 전용 모바일 쿠폰 카드",
    period: "선착순 소진 시 마감",
    dDay: "D-45",
    minAge: 19,
    maxAge: 24,
    residence: "전국",
    maxIncomeTier: 999,
    enrollment: ["재학", "휴학", "졸업", "기타"],
    interests: ["문화"],
    description: "사회에 첫 발을 내딛는 청년들이 폭넓은 문화 예술을 경험할 수 있도록 도서관, 극장, 박물관, 뮤지컬 등에서 활용 가능한 전용 관람비를 지원합니다."
  }
];

// Return policies
app.get("/api/policies", (req, res) => {
  res.json({ policies });
});

// Gemini-powered Policy analysis endpoint
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { profile, policy } = req.body;
    if (!profile) {
      return res.status(400).json({ error: "Profile information is required." });
    }

    const age = profile.age || 25;
    const residence = profile.residence || "경기";
    const incomeStr = profile.income || "150";
    const enrollment = profile.enrollment || "재학";
    const interests = profile.interests || [];

    const prompt = `
당신은 대한민국 대표 청년 복지 정책 전문가 상담 인공지능 'MatchUp AI 분석기'입니다.
질문자가 입력한 아래 프로필 정보를 바탕으로, 선택한 청년 정책에 대해 심층 분석을 제공하세요.

질문자 프로필:
- 나이: 만 ${age}세
- 거주지역: ${residence}
- 소득구간: 중위소득 ${incomeStr}% 이하
- 학적상태: ${enrollment}
- 관심분야: ${interests.join(", ") || "없음"}

선택한 정책:
- 정책명: ${policy ? policy.title : "전체 맞춤 설계"}
- 주관기관: ${policy ? policy.host : "대한민국 정부"}
- 지원내용: ${policy ? policy.benefit : "맞춤형 복지혜택 추천"}
- 자격조건 요약: 나이조건(${policy ? `만 ${policy.minAge}~${policy.maxAge}세` : "정책별 다름"}), 거주지(${policy ? policy.residence : "전국"}), 소득(${policy ? (policy.maxIncomeTier === 999 ? "무관" : `중위 ${policy.maxIncomeTier}% 이하`) : "정책별 다름"}), 해당분야(${policy ? policy.category : "전체"})

다음 사항들을 포함하여 사용자 입장에서 친근하고 자세하게 한국어로 요지를 분석하여 마크다운(Markdown) 형식으로 설명해 주세요:
1. **자격 심사 결과 요약**: 사용자가 해당 정책 대상자인지 핵심 분석 (만약 조건 불합하는 항목이 있다면, 상세한 이유와 대안 제시)
2. **추천 강점 및 팁**: 해당 정책을 받음으로써 사용자의 미래 설계나 월 예산 관리에 얼마나 큰 보탬이 되는지에 대해 심리학적&통계적으로 설득력 있게 제시
3. **가장 필요한 필수 서류 준비 목록**: 주민등록등본, 건강보험료 납부확인서, 졸업증명서 등 해당 정책을 수혜하기 위해 정부24나 홈택스 등에서 발급받아야 할 필수 서류와 온라인 발급 팁
4. **대안 제안**: 만약 혜택 대상 기간이 지났거나 자격이 약간 아쉽다면, 프로필을 고려해 이 질문자에게 딱 알맞은 다른 추천 청년 프로그램 1가지를 언급하세요.

어투는 정중하면서도 따뜻하고 활짝 피어나는 청춘을 격려하듯 친절하게 "~해요", "~해 드려요" "응원합니다!" 투로 작성해 주세요. 전문적이고 유용한 수치 데이터를 꼭 버무려 설득력 있게 제시하세요.
    `;

    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "청년들의 미래 설계와 정책 자격 파악을 정교하게 돕는 친절하고 전문적인 금융/행정 분석가입니다.",
        temperature: 0.7,
      },
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    res.status(500).json({ error: error.message || "Unknown error during AI generation." });
  }
});

// Vite/Static asset middleware integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production builds
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MatchUp server successfully deployed and active at http://0.0.0.0:${PORT}`);
  });
}

startServer();
