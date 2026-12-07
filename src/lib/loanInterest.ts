/**
 * 대출 이자 계산기(/ko/tools/loan-interest)의 순수 계산 함수.
 * 금액 단위는 호출하는 쪽이 정한다(화면은 "만원"). 월 단위 이자, 월말 상환을 가정하며
 * 은행의 원 단위 반올림·영업일 계산은 반영하지 않은 근사값이다.
 */

export type LoanMethod = "annuity" | "equal-principal" | "bullet";

export const LOAN_METHODS: { key: LoanMethod; label: string; short: string; line: string }[] = [
  { key: "annuity", label: "원리금균등", short: "매달 같은 금액", line: "매달 내는 돈이 같습니다. 초반에는 이자 비중이 큽니다." },
  { key: "equal-principal", label: "원금균등", short: "갚을수록 줄어듦", line: "매달 갚는 원금이 같아 초반 부담이 크고 갈수록 가벼워집니다." },
  { key: "bullet", label: "만기일시", short: "이자만 내다가 끝에 원금", line: "평소에는 이자만 내고 만기에 원금을 한 번에 갚습니다." },
];

export type LoanRow = { month: number; payment: number; interest: number; principal: number; balance: number };

export type LoanSim = {
  rows: LoanRow[];
  months: number;
  totalInterest: number;
  totalPaid: number;
  firstPayment: number;
  lastPayment: number;
  maxPayment: number;
};

/** 원리금균등 월 상환액. 이율 0이면 원금을 개월 수로 나눈 값. */
export function annuityPayment(principal: number, annualRatePct: number, months: number): number {
  const r = annualRatePct / 100 / 12;
  if (months <= 0) return 0;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

/** 상환 스케줄을 만든다. extraMonthly(매달 추가 상환)가 있으면 약정 기간보다 일찍 끝날 수 있다. */
export function simulateLoan(args: {
  principal: number;
  annualRatePct: number;
  years: number;
  method: LoanMethod;
  extraMonthly?: number;
}): LoanSim {
  const n = Math.max(1, Math.round(args.years * 12));
  const r = args.annualRatePct / 100 / 12;
  const extra = Math.max(0, args.extraMonthly ?? 0);
  const A = annuityPayment(args.principal, args.annualRatePct, n);
  let balance = Math.max(0, args.principal);
  const rows: LoanRow[] = [];
  for (let m = 1; m <= n && balance > 1e-9; m++) {
    const interest = balance * r;
    let principal = 0;
    if (args.method === "annuity") principal = A - interest;
    else if (args.method === "equal-principal") principal = args.principal / n;
    principal += extra;
    if (m === n || principal > balance) principal = balance; // 마지막 달 또는 남은 원금이 적으면 모두 갚는다
    balance -= principal;
    rows.push({ month: m, payment: interest + principal, interest, principal, balance: Math.max(0, balance) });
  }
  const totalInterest = rows.reduce((s, x) => s + x.interest, 0);
  const totalPaid = rows.reduce((s, x) => s + x.payment, 0);
  return {
    rows,
    months: rows.length,
    totalInterest,
    totalPaid,
    firstPayment: rows[0]?.payment ?? 0,
    lastPayment: rows[rows.length - 1]?.payment ?? 0,
    maxPayment: rows.reduce((mx, x) => Math.max(mx, x.payment), 0),
  };
}

/** 같은 해(12개월 묶음)의 원금·이자 합. */
export function yearlyRows(rows: LoanRow[]): { year: number; principal: number; interest: number; balance: number }[] {
  const out: { year: number; principal: number; interest: number; balance: number }[] = [];
  for (let i = 0; i < rows.length; i += 12) {
    const chunk = rows.slice(i, i + 12);
    out.push({
      year: i / 12 + 1,
      principal: chunk.reduce((s, x) => s + x.principal, 0),
      interest: chunk.reduce((s, x) => s + x.interest, 0),
      balance: chunk[chunk.length - 1].balance,
    });
  }
  return out;
}

/** 한 달 상환액에서 원금이 이자보다 처음 커지는 달. 없으면 null(만기일시 등). */
export function principalOvertakesMonth(rows: LoanRow[]): number | null {
  const hit = rows.find((x) => x.principal > x.interest);
  return hit ? hit.month : null;
}

/** 월말 적립, 월 복리로 모은 금액. */
export function futureValueMonthly(deposit: number, months: number, annualRatePct: number): number {
  const r = annualRatePct / 100 / 12;
  let b = 0;
  for (let i = 0; i < months; i++) b = b * (1 + r) + deposit;
  return b;
}

export type PrepayVsInvest = {
  monthsSaved: number;
  interestSaved: number;
  payoffMonth: number;
  prepayAssets: number; // 조기 상환 뒤 월 상환액 전부를 투자했을 때, 원래 만기 시점의 자산
  investAssets: number; // 약정대로 갚으면서 추가금만 투자했을 때, 원래 만기 시점의 자산
  winner: "prepay" | "invest" | "tie";
};

/**
 * 같은 추가금(extraMonthly)을 (가) 대출 조기 상환에 쓰는 경우와 (나) 투자에 쓰는 경우를 원래 만기 시점에서 비교한다.
 * (가)는 대출이 끝난 달부터 원래 만기까지 (약정 상환액 + 추가금)을 투자한다. 세금·수수료는 반영하지 않는다.
 */
export function comparePrepayVsInvest(args: {
  principal: number;
  annualRatePct: number;
  years: number;
  method: LoanMethod;
  extraMonthly: number;
  investRatePct: number;
}): PrepayVsInvest | null {
  if (args.extraMonthly <= 0) return null;
  const base = simulateLoan({ ...args, extraMonthly: 0 });
  const fast = simulateLoan({ ...args });
  const n = base.months;
  // 대출이 끝난 뒤 투자로 돌릴 월 금액: 조기 상환이 끝난 다음 달의 약정 상환액 + 추가금(만기 달의 원금 일시 상환은 제외)
  const freed = base.rows[Math.min(fast.months, Math.max(0, n - 2))].payment + args.extraMonthly;
  const prepayAssets = futureValueMonthly(freed, Math.max(0, n - fast.months), args.investRatePct);
  const investAssets = futureValueMonthly(args.extraMonthly, n, args.investRatePct);
  const gap = prepayAssets - investAssets;
  return {
    monthsSaved: base.months - fast.months,
    interestSaved: base.totalInterest - fast.totalInterest,
    payoffMonth: fast.months,
    prepayAssets,
    investAssets,
    winner: Math.abs(gap) < Math.max(1, investAssets * 0.005) ? "tie" : gap > 0 ? "prepay" : "invest",
  };
}
