/**
 * DSR 계산기(/ko/tools/dsr-calculator)의 순수 계산 함수. 금액 단위는 호출하는 쪽이 정한다(화면은 "만원").
 * DSR = 모든 대출의 연 원리금 상환액 ÷ 연소득. 신규 대출에는 스트레스 금리를 더한 금리로 원리금을 계산한다.
 * 상환방식: equal = 원리금균등(매달 같은 금액), bullet = 만기일시(원금 ÷ 만기 + 이자로 환산해 연 상환액 산정).
 * 규제의 세부 산정 만기·제외 항목은 반영하지 않는 단순 추정이다.
 */

export type RepayMethod = "equal" | "bullet";

export const LIMIT_OPTIONS = [
  { value: 40, label: "은행 40%" },
  { value: 50, label: "비은행 50%" },
] as const;

export const STRESS_OPTIONS = [
  { key: "none", label: "적용 안 함", rate: 0 },
  { key: "half", label: "0.75% (비수도권 주담대 특례)", rate: 0.75 },
  { key: "full", label: "1.5% (그 밖의 대출 하한)", rate: 1.5 },
  { key: "metro", label: "3.0% (수도권·규제지역 주담대)", rate: 3 },
  { key: "custom", label: "직접 입력", rate: null },
] as const;

/** 연 원리금 상환액. 만기일시는 원금을 만기로 나눈 값과 이자의 합으로 본다. */
export function annualPayment(principal: number, ratePct: number, years: number, method: RepayMethod): number {
  if (principal <= 0 || years <= 0) return 0;
  if (method === "bullet") return principal / years + (principal * ratePct) / 100;
  const n = Math.max(1, Math.round(years * 12));
  const r = ratePct / 1200;
  const monthly = r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
  return monthly * 12;
}

export type ExistingLoan = { balance: number; ratePct: number; years: number; method: RepayMethod };

export function existingAnnual(loans: ExistingLoan[]): number {
  return loans.reduce((s, l) => s + annualPayment(l.balance, l.ratePct, l.years, l.method), 0);
}

/** 연 상환 여력(만원)으로 받을 수 있는 최대 신규 대출. 여력이 없으면 0. */
export function maxNewLoan(roomAnnual: number, ratePct: number, years: number, method: RepayMethod): number {
  if (roomAnnual <= 0) return 0;
  const factor = annualPayment(1, ratePct, years, method);
  return factor > 0 ? roomAnnual / factor : 0;
}

/** DSR(%). 소득이 0이면 null. */
export function dsrPct(totalAnnual: number, income: number): number | null {
  return income > 0 ? (totalAnnual / income) * 100 : null;
}

/** DTI(%): 신규 주택담보대출 연 원리금 + 기존 대출의 연 이자 ÷ 연소득. */
export function dtiPct(newMortgageAnnual: number, existing: ExistingLoan[], income: number): number | null {
  if (income <= 0) return null;
  const interest = existing.reduce((s, l) => s + (l.balance * l.ratePct) / 100, 0);
  return ((newMortgageAnnual + interest) / income) * 100;
}
