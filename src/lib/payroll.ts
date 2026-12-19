/**
 * 월급 실수령액 계산기(/ko/tools/net-salary)의 순수 계산 함수. 금액은 모두 원 단위.
 * 4대보험 요율은 연도별 상수(PAYROLL_RATES)로 분리해 두었고, 소득세는 연말정산 구조(근로소득공제·인적공제·세율·세액공제)로
 * 한 해 결정세액을 구해 12로 나눈 근사값이다. 실제 월 원천징수액(간이세액표)과는 차이가 날 수 있다.
 */
import { computedTaxOf, earnedIncomeDeduction, earnedTaxCredit } from "./yearEndTax";

const MAN = 10000;

export type PayrollRates = {
  year: number;
  asOf: string;
  pensionPct: number;
  pensionCap: number;
  pensionFloor: number;
  healthPct: number;
  ltcOfHealthPct: number;
  employmentPct: number;
};

/** 2026년 요율(2026-12-19 공식 자료 대조 완료). */
export const PAYROLL_RATES: PayrollRates = {
  year: 2026,
  asOf: "2026-12-19",
  /** 국민연금 근로자 부담률(%) — 보험료율 9.5%의 절반, 2026년 1월 적용 */
  pensionPct: 4.75,
  /** 국민연금 기준소득월액 상·하한(원) — 2026.7.1~2027.6.30 적용 */
  pensionCap: 659 * MAN,
  pensionFloor: 41 * MAN,
  /** 건강보험 근로자 부담률(%) — 보험료율 7.19%의 절반 */
  healthPct: 3.595,
  /** 장기요양보험료 = 건강보험료 × 비율(%) — 소득 대비 0.9448% ÷ 7.19% */
  ltcOfHealthPct: 13.14,
  /** 고용보험(실업급여) 근로자 부담률(%) */
  employmentPct: 0.9,
};

/**
 * 2027년 요율. 국민연금 보험료율 10%(근로자 5%, 공단 안내), 건강보험료율 7.19% 동결(복지부 2026.9.8),
 * 장기요양 소득 대비 0.9994% = 건강보험료의 13.90%(복지부 2026.10.30). 기준소득월액 상·하한은 2027.6.30까지 현행.
 * 고용보험 2027년 요율은 공식 자료로 확인하지 못해 현행 0.9%를 유지한다.
 */
export const PAYROLL_RATES_2027: PayrollRates = {
  year: 2027,
  asOf: "2026-12-19",
  pensionPct: 5,
  pensionCap: 659 * MAN,
  pensionFloor: 41 * MAN,
  healthPct: 3.595,
  ltcOfHealthPct: 13.9,
  employmentPct: 0.9,
};

/** 해당 시점에 적용할 요율. 2027-01-01부터 2027년 요율을 쓴다. */
export function payrollRatesFor(date: Date): PayrollRates {
  return date.getFullYear() >= 2027 ? PAYROLL_RATES_2027 : PAYROLL_RATES;
}

export type PayrollInput = {
  /** 월 세전 급여 총액(원, 비과세 포함) */
  monthlyGross: number;
  /** 월 비과세(식대 등, 원). 식대 비과세 한도는 월 20만 원 */
  monthlyNonTaxable: number;
  /** 부양가족 수(본인 포함, 기본공제 대상) */
  headcount: number;
  /** 자녀세액공제 대상 자녀 수(20세 이하, 연령 하한은 2026년분 9세·2027년분 10세, 2017년생 제외) */
  children: number;
  /** 적용할 4대보험 요율. 생략하면 2026년 요율 */
  rates?: PayrollRates;
};

export type PayrollResult = {
  taxableMonthly: number;
  pension: number;
  health: number;
  ltc: number;
  employment: number;
  insuranceTotal: number;
  incomeTax: number;
  localTax: number;
  deductionTotal: number;
  net: number;
  annualTaxBase: number;
  annualDecidedTax: number;
};

function floor10(v: number): number {
  return Math.floor(v / 10) * 10;
}

export function childCredit(children: number): number {
  if (children <= 0) return 0;
  if (children === 1) return 25 * MAN;
  if (children === 2) return 55 * MAN;
  return 55 * MAN + (children - 2) * 30 * MAN;
}

export function calcPayroll(input: PayrollInput): PayrollResult {
  const R = input.rates ?? PAYROLL_RATES;
  const nonTax = Math.min(Math.max(0, input.monthlyNonTaxable), input.monthlyGross);
  const taxableMonthly = Math.max(0, input.monthlyGross - nonTax);

  const pensionBase = taxableMonthly <= 0 ? 0 : Math.min(R.pensionCap, Math.max(R.pensionFloor, taxableMonthly));
  const pension = floor10((pensionBase * R.pensionPct) / 100);
  const health = floor10((taxableMonthly * R.healthPct) / 100);
  const ltc = floor10((health * R.ltcOfHealthPct) / 100);
  const employment = floor10((taxableMonthly * R.employmentPct) / 100);
  const insuranceTotal = pension + health + ltc + employment;

  const salary = taxableMonthly * 12;
  const incomeAmount = Math.max(0, salary - earnedIncomeDeduction(salary));
  const personal = Math.max(1, input.headcount) * 150 * MAN;
  const base = Math.max(0, incomeAmount - personal - insuranceTotal * 12);
  const computed = computedTaxOf(base);
  const credits = earnedTaxCredit(computed, salary) + childCredit(input.children) + 13 * MAN;
  const decided = Math.max(0, computed - credits);
  const incomeTax = floor10(decided / 12);
  const localTax = floor10(incomeTax * 0.1);

  const deductionTotal = insuranceTotal + incomeTax + localTax;
  return {
    taxableMonthly,
    pension,
    health,
    ltc,
    employment,
    insuranceTotal,
    incomeTax,
    localTax,
    deductionTotal,
    net: input.monthlyGross - deductionTotal,
    annualTaxBase: base,
    annualDecidedTax: decided,
  };
}

/** 월 저축액을 투자하며 연 지출 기준 FIRE 자산(지출 ÷ 인출률)에 닿는 데 걸리는 개월. 70년 안에 못 닿으면 null. */
export function monthsToFire(initial: number, monthlySave: number, annualSpend: number, returnPct: number, withdrawPct: number): number | null {
  if (withdrawPct <= 0 || annualSpend <= 0) return null;
  const target = (annualSpend * 100) / withdrawPct;
  const r = returnPct / 1200;
  let bal = initial;
  for (let m = 0; m <= 70 * 12; m++) {
    if (bal >= target) return m;
    bal = bal * (1 + r) + monthlySave;
  }
  return null;
}
