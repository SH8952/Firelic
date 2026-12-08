/**
 * 배당금 계산기(/ko/tools/dividend-income)의 순수 계산 함수. 금액 단위는 호출하는 쪽이 정한다(화면은 "만원").
 * 배당수익률은 투자 원금 대비 연 배당 비율(세전)이고, 세율은 배당에서 원천징수되는 비율이다.
 * 배당 성장·주가 변동·환율은 반영하지 않는다.
 */

export type DividendTaxKey = "domestic" | "us" | "custom";
export const DIVIDEND_TAX_OPTIONS: { key: DividendTaxKey; label: string; rate: number | null }[] = [
  { key: "domestic", label: "국내 15.4%", rate: 15.4 },
  { key: "us", label: "미국 주식 15%", rate: 15 },
  { key: "custom", label: "직접 입력", rate: null },
];

/** 금융소득종합과세 판단 기준(이자+배당 합계, 만원). */
export const COMPREHENSIVE_LIMIT = 2000;

function netFactor(taxPct: number): number {
  return 1 - Math.min(100, Math.max(0, taxPct)) / 100;
}

/** 원금으로 받는 배당(만원). */
export function fromPrincipal(principal: number, yieldPct: number, taxPct: number) {
  const annualGross = (principal * yieldPct) / 100;
  const annualNet = annualGross * netFactor(taxPct);
  return { annualGross, annualNet, monthlyGross: annualGross / 12, monthlyNet: annualNet / 12, tax: annualGross - annualNet };
}

/** 세후 월 배당 목표를 만들기 위한 원금(만원). 수익률이 0이면 계산할 수 없어 null. */
export function requiredPrincipal(targetMonthlyNet: number, yieldPct: number, taxPct: number): number | null {
  const f = (yieldPct / 100) * netFactor(taxPct);
  if (f <= 0) return null;
  return (targetMonthlyNet * 12) / f;
}

/** 종합과세 기준 대비 비율(%) — 세전 연 배당 기준. */
export function comprehensiveShare(annualGross: number): number {
  return (annualGross / COMPREHENSIVE_LIMIT) * 100;
}

/**
 * 배당을 재투자하며 매달 적립할 때 세후 월 배당이 목표에 닿는 데 걸리는 개월 수.
 * 매달 말 적립, 배당은 월 1/12씩 세후로 재투자. 상한(maxYears) 안에 못 닿으면 null.
 */
export function monthsToTarget(initial: number, monthlyAdd: number, yieldPct: number, taxPct: number, targetMonthlyNet: number, maxYears = 60): number | null {
  const mRate = ((yieldPct / 100) * netFactor(taxPct)) / 12;
  let bal = initial;
  for (let m = 0; m <= maxYears * 12; m++) {
    if (bal * mRate >= targetMonthlyNet) return m;
    bal = bal * (1 + mRate) + monthlyAdd;
  }
  return null;
}
