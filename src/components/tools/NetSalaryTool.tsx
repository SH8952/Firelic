"use client";

import { useEffect, useState } from "react";
import { readSharedParams, parseBoundedNumber, parseNumberChoice } from "@/lib/shared-params";
import { NumField } from "./NumField";
import { calcPayroll, monthsToFire, payrollRatesFor, PAYROLL_RATES, PAYROLL_RATES_2027 } from "@/lib/payroll";

const MAN = 10000;
const SAVE_CHIPS = [10, 20, 30, 50];

function won(v: number): string {
  return `${Math.round(v).toLocaleString("en-US")}원`;
}
function ymText(months: number | null): string {
  if (months === null) return "70년 안에 도달하지 못함";
  const y = Math.floor(months / 12);
  const m = months % 12;
  return `${y > 0 ? `${y}년 ` : ""}${m > 0 ? `${m}개월` : y === 0 ? "0개월" : ""}`.trim();
}

const PARTS = [
  { key: "net", label: "실수령", color: "var(--color-primary)" },
  { key: "insuranceTotal", label: "4대보험", color: "var(--color-accent)" },
  { key: "incomeTax", label: "소득세", color: "var(--color-text-secondary)" },
  { key: "localTax", label: "지방소득세", color: "var(--color-border)" },
] as const;

export function NetSalaryTool() {
  const [mode, setMode] = useState<"year" | "month">("year");
  const [amount, setAmount] = useState(5000);
  const [meal, setMeal] = useState(20);
  const [kids6, setKids6] = useState(0);
  const [childcare, setChildcare] = useState(0);
  const [headcount, setHeadcount] = useState(1);
  const [children, setChildren] = useState(0);
  const [saveRate, setSaveRate] = useState(30);
  const [assets, setAssets] = useState(0);
  const [returnPct, setReturnPct] = useState(5);
  const [withdrawPct, setWithdrawPct] = useState(4);
  // 4대보험 요율 연도: 기본은 2026년이고, 2027-01-01 이후 접속하면 자동으로 2027년 요율을 쓴다(직접 바꿀 수도 있음).
  const [rateYear, setRateYear] = useState<2026 | 2027>(2026);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (payrollRatesFor(new Date()).year === 2027) setRateYear(2027);
  }, []);
  const rates = rateYear === 2027 ? PAYROLL_RATES_2027 : PAYROLL_RATES;

  // 글 속 사례 링크(?m=0&v=5000&f=20&h=1&c=0)로 열면 입력값을 채운다. 범위를 벗어난 값은 무시한다.
  useEffect(() => {
    const p = readSharedParams();
    if (!p) return;
    const m = parseNumberChoice(p.get("m"), [0, 1]);
    const v = parseBoundedNumber(p.get("v"), 100, 1_000_000);
    const f = parseBoundedNumber(p.get("f"), 0, 20);
    const h = parseBoundedNumber(p.get("h"), 1, 10);
    const c = parseBoundedNumber(p.get("c"), 0, 8);
    /* eslint-disable react-hooks/set-state-in-effect */
    if (m !== null) setMode(m === 0 ? "year" : "month");
    if (v !== null) setAmount(v);
    if (f !== null) setMeal(f);
    if (h !== null) setHeadcount(Math.round(h));
    if (c !== null) setChildren(Math.round(c));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const monthlyGross = Math.round((mode === "year" ? amount / 12 : amount) * MAN);
  // 보육수당 비과세: 6세 이하 자녀 1인당 월 20만 원(2026 귀속부터 근로자 1인당 → 자녀 1인당). 식대 비과세와 합산한다.
  const childcareFree = Math.min(Math.max(childcare, 0), Math.max(0, Math.round(kids6)) * 20);
  const nonTaxable = (Math.min(meal, 20) + childcareFree) * MAN;
  const calc = (g: number) => calcPayroll({ monthlyGross: g, monthlyNonTaxable: nonTaxable, headcount, children, rates });
  const r = calc(monthlyGross);
  const annualGrossMan = (monthlyGross * 12) / MAN;

  const rows: [string, number][] = [
    ["국민연금", r.pension],
    ["건강보험", r.health],
    ["장기요양보험", r.ltc],
    ["고용보험", r.employment],
    ["소득세", r.incomeTax],
    ["지방소득세", r.localTax],
  ];

  const ladder = [-500, 0, 500, 1000].map((d) => {
    const g = monthlyGross + (d * MAN) / 12;
    return { d, annual: annualGrossMan + d, net: g > 0 ? calc(g).net : 0 };
  });

  const save = (r.net * saveRate) / 100;
  const spend = r.net - save;
  const fireMonths = monthsToFire(assets * MAN, save, spend * 12, returnPct, withdrawPct);

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="inline-flex rounded-lg border border-[var(--color-border)] p-0.5 text-sm" role="tablist" aria-label="입력 기준">
          {([["year", "연봉으로 입력"], ["month", "월급으로 입력"]] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={mode === k}
              onClick={() => {
                if (k === mode) return;
                setAmount(k === "month" ? Math.round(amount / 12) : Math.round(amount * 12));
                setMode(k);
              }}
              className={`rounded-md px-4 py-2 font-medium transition ${mode === k ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-text-secondary)]"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-[var(--color-text-secondary)]">4대보험 요율</span>
          {([2026, 2027] as const).map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={rateYear === y}
              onClick={() => setRateYear(y)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${rateYear === y ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-text-primary)]" : "border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}
            >
              {y}년
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <NumField label={mode === "year" ? "세전 연봉" : "세전 월급"} unit="만원" value={amount} onChange={setAmount} min={100} max={1_000_000} hint={mode === "year" ? "상여금을 포함한 연 총액입니다." : "비과세 수당을 포함한 월 총액입니다."} />
          <NumField label="월 비과세 식대" unit="만원" value={meal} onChange={(v) => setMeal(Math.min(20, v))} max={20} hint="식대 비과세 한도는 월 20만 원입니다." />
          <NumField label="부양가족(본인 포함)" unit="명" value={headcount} onChange={(v) => setHeadcount(Math.max(1, Math.round(v)))} min={1} max={10} />
          <NumField label={rateYear === 2027 ? "10~20세 자녀" : "9~20세 자녀"} hint="자녀세액공제 대상 연령입니다. 2017년생은 13세부터 대상입니다." unit="명" value={children} onChange={(v) => setChildren(Math.round(v))} max={8} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <NumField label="6세 이하 자녀" unit="명" value={kids6} onChange={(v) => setKids6(Math.min(10, Math.max(0, Math.round(v))))} max={10} hint="보육수당 비과세 대상 자녀 수입니다." />
          <NumField label="월 보육수당(회사 지급)" unit="만원" value={childcare} onChange={(v) => setChildcare(Math.max(0, v))} max={200} hint="자녀 1인당 월 20만 원까지 비과세입니다(2026 귀속부터). 월급에 포함된 금액을 넣으세요." />
        </div>
      </div>

      <section className="rounded-xl border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/5 p-5">
        <p className="text-xs text-[var(--color-primary)]">매달 통장에 들어오는 돈(예상)</p>
        <p className="mt-1 text-3xl font-bold text-[var(--color-text-primary)]">{won(r.net)}</p>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          세전 월 {won(monthlyGross)} 중 {((r.net / Math.max(1, monthlyGross)) * 100).toFixed(1)}%입니다. 1년이면 약 {won(r.net * 12)}입니다.
        </p>
        <div className="mt-4 flex h-5 overflow-hidden rounded-full bg-[var(--color-surface)]" role="img" aria-label="세전 월급의 구성: 실수령, 4대보험, 소득세, 지방소득세">
          {PARTS.map((p) => {
            const v = p.key === "net" ? r.net : r[p.key];
            return <div key={p.key} style={{ width: `${(v / Math.max(1, monthlyGross)) * 100}%`, background: p.color }} title={p.label} />;
          })}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[var(--color-text-secondary)]">
          {PARTS.map((p) => {
            const v = p.key === "net" ? r.net : r[p.key];
            return (
              <li key={p.key} className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: p.color }} />
                {p.label} {((v / Math.max(1, monthlyGross)) * 100).toFixed(1)}%
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-xl border border-[var(--color-border)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">급여명세서로 보면</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[320px] text-sm">
            <tbody className="text-[var(--color-text-primary)]">
              <tr className="border-b border-[var(--color-border)]">
                <td className="py-2">세전 월급</td>
                <td className="py-2 text-right font-semibold">{won(monthlyGross)}</td>
              </tr>
              {rows.map(([label, v]) => (
                <tr key={label} className="border-b border-[var(--color-border)]">
                  <td className="py-2 text-[var(--color-text-secondary)]">- {label}</td>
                  <td className="py-2 text-right">{won(v)}</td>
                </tr>
              ))}
              <tr>
                <td className="py-2 font-semibold">실수령액</td>
                <td className="py-2 text-right font-bold text-[var(--color-primary)]">{won(r.net)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--color-border)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">연봉이 오르면 실수령은 얼마나 오를까</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-[var(--color-border)]">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-[var(--color-surface)] text-xs text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-3 py-2 text-left font-normal">연봉</th>
                <th className="px-3 py-2 text-right font-normal">월 실수령</th>
                <th className="px-3 py-2 text-right font-normal">현재 대비</th>
              </tr>
            </thead>
            <tbody className="text-[var(--color-text-primary)]">
              {ladder.map((l) => (
                <tr key={l.d} className={`border-t border-[var(--color-border)] ${l.d === 0 ? "bg-[var(--color-primary)]/5 font-semibold" : ""}`}>
                  <td className="px-3 py-2">{Math.round(l.annual).toLocaleString("en-US")}만 원{l.d === 0 ? " (현재)" : ""}</td>
                  <td className="px-3 py-2 text-right">{won(l.net)}</td>
                  <td className="px-3 py-2 text-right">{l.d === 0 ? "" : `${l.net - r.net >= 0 ? "+" : ""}${Math.round(l.net - r.net).toLocaleString("en-US")}원`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-[var(--color-text-secondary)]">연봉이 {ladder[2].d}만 원 오를 때 월 실수령은 {won(ladder[2].net - r.net)} 늘어납니다. 올린 만큼 그대로 받지는 못합니다.</p>
      </section>

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">이 월급으로 FIRE까지 몇 년 걸릴까</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">실수령액에서 저축하고 남은 돈으로 생활한다고 가정합니다. 목표 자산은 연 생활비 ÷ 인출률입니다.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-[var(--color-text-secondary)]">저축률</span>
          {SAVE_CHIPS.map((c) => (
            <button key={c} type="button" aria-pressed={saveRate === c} onClick={() => setSaveRate(c)} className={`rounded-full border px-3 py-1 text-xs font-medium ${saveRate === c ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-text-primary)]" : "border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}>
              {c}%
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <NumField label="지금 가진 투자 자산" unit="만원" value={assets} onChange={setAssets} max={10_000_000} />
          <NumField label="연 수익률 가정" unit="%" value={returnPct} onChange={setReturnPct} max={20} />
          <NumField label="인출률" unit="%" value={withdrawPct} onChange={setWithdrawPct} min={1} max={10} />
        </div>
        <p className="mt-4 text-sm leading-7 text-[var(--color-text-primary)]">
          월 저축 {won(save)}, 생활비 월 {won(spend)}이면 목표 자산 {Math.round((spend * 12 * 100) / Math.max(0.1, withdrawPct) / MAN).toLocaleString("en-US")}만 원에 닿는 데 <strong className="text-[var(--color-primary)]">{ymText(fireMonths)}</strong>이 걸립니다. 수익률은 가정이며 물가와 세금은 반영하지 않았습니다.
        </p>
      </section>

      <p className="text-xs text-[var(--color-text-secondary)]">
        {rates.asOf} 확인 기준 {rates.year}년 요율(국민연금 근로자 {rates.pensionPct}%·기준소득월액 {rates.pensionFloor / MAN}만~{rates.pensionCap / MAN}만 원, 건강보험 {rates.healthPct}%, 장기요양 건강보험료의 {rates.ltcOfHealthPct}%, 고용보험 {rates.employmentPct}%)을 쓴 근사값입니다. 2027년 고용보험 요율은 공식 발표를 확인하지 못해 현행 0.9%를 유지했고, 2027년 선택 시에도 소득세 계산 구조는 2026년 기준 그대로입니다. 소득세는 연말정산 구조로 한 해 세액을 구해 12로 나눈 값이라 회사가 원천징수하는 금액과 다를 수 있습니다. 특별공제·카드공제·퇴직금·상여 시기는 반영하지 않았습니다.
      </p>
    </div>
  );
}
