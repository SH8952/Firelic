/**
 * 적금 이자 계산기(/ko/tools/savings-interest)의 순수 계산 함수. 금액 단위는 호출하는 쪽이 정한다(화면은 "만원").
 * 정기적금(매달 같은 금액을 월초에 넣는 단리)을 가정한다: 이자 = 월 납입액 × 연 금리/12 × n(n+1)/2.
 * 우대금리·중도해지·자유적립식은 반영하지 않는다.
 */

export type TaxKind = "general" | "exempt" | "custom";

export const TAX_OPTIONS: { key: TaxKind; label: string; rate: number | null }[] = [
  { key: "general", label: "일반과세 15.4%", rate: 15.4 },
  { key: "exempt", label: "비과세", rate: 0 },
  { key: "custom", label: "직접 입력", rate: null },
];

export type SavingsResult = {
  months: number;
  paid: number; // 총 납입액
  interestBefore: number; // 세전 이자
  tax: number;
  interestAfter: number; // 세후 이자
  maturityAfter: number; // 세후 만기 수령액
  /** 같은 이자를 목돈 예금으로 받으려면 필요한 연 이율(세전) = 표시 금리 × (n+1)/(2n) */
  effectiveRatePct: number;
  effectiveRateAfterPct: number;
  /** 적금에 평균적으로 묶여 있는 원금(월 납입액 × (n+1)/2) */
  avgBalance: number;
};

export function calcSavings(args: { monthly: number; ratePct: number; months: number; taxPct: number }): SavingsResult {
  const n = Math.max(1, Math.round(args.months));
  const monthly = Math.max(0, args.monthly);
  const paid = monthly * n;
  const interestBefore = (monthly * (args.ratePct / 100) * ((n * (n + 1)) / 2)) / 12;
  const tax = interestBefore * (Math.max(0, args.taxPct) / 100);
  const interestAfter = interestBefore - tax;
  const factor = (n + 1) / (2 * n);
  return {
    months: n,
    paid,
    interestBefore,
    tax,
    interestAfter,
    maturityAfter: paid + interestAfter,
    effectiveRatePct: args.ratePct * factor,
    effectiveRateAfterPct: args.ratePct * factor * (1 - Math.max(0, args.taxPct) / 100),
    avgBalance: paid * factor,
  };
}

export type LadderItem = { monthly: number; ratePct: number; months: number; startOffset: number };

export type LadderResult = {
  items: (SavingsResult & { startOffset: number; endMonth: number })[];
  totalMaturity: number;
  totalPaid: number;
  peakMonthly: number; // 같은 달에 동시에 나가는 월 납입액의 최댓값
  lastEnd: number;
};

/** 여러 적금을 시작 시점을 달리해 겹쳐 넣을 때의 합계와 동시 납입 최대치. 시작은 오늘로부터 몇 개월 뒤인지(0이면 지금). */
export function calcLadder(items: LadderItem[], taxPct: number): LadderResult {
  const rows = items.map((it) => {
    const r = calcSavings({ monthly: it.monthly, ratePct: it.ratePct, months: it.months, taxPct });
    return { ...r, startOffset: Math.max(0, Math.round(it.startOffset)), endMonth: Math.max(0, Math.round(it.startOffset)) + r.months };
  });
  const lastEnd = rows.reduce((m, r) => Math.max(m, r.endMonth), 0);
  let peak = 0;
  for (let t = 0; t < lastEnd; t++) {
    let sum = 0;
    rows.forEach((r, i) => {
      if (t >= r.startOffset && t < r.endMonth) sum += items[i].monthly;
    });
    peak = Math.max(peak, sum);
  }
  return {
    items: rows,
    totalMaturity: rows.reduce((s, r) => s + r.maturityAfter, 0),
    totalPaid: rows.reduce((s, r) => s + r.paid, 0),
    peakMonthly: peak,
    lastEnd,
  };
}
