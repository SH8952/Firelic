"use client";

import { useEffect, useState } from "react";
import { readSharedParams, parseBoundedNumber, parseNumberChoice } from "@/lib/shared-params";
import { NumField } from "./NumField";
import { fmtMan } from "@/lib/tools";
import { LIMIT_OPTIONS, STRESS_OPTIONS, annualPayment, dsrPct, dtiPct, existingAnnual, maxNewLoan, type ExistingLoan, type RepayMethod } from "@/lib/dsr";

type Kind = "mortgage" | "credit";
const KIND_PRESET: Record<Kind, { label: string; years: number; method: RepayMethod; rate: number; stress: "metro" | "full" }> = {
  mortgage: { label: "주택담보대출", years: 30, method: "equal", rate: 4.2, stress: "metro" },
  credit: { label: "신용대출", years: 5, method: "bullet", rate: 5.5, stress: "full" },
};

// 한도 비교표에 보여 줄 스트레스 금리 단계(금융위원회 3단계 스트레스 DSR 기준, 2026-12-19 확인)
const STRESS_ROWS: { s: number; label: string }[] = [
  { s: 0, label: "가산 없음" },
  { s: 0.75, label: "가산 0.75% (비수도권 주담대 특례)" },
  { s: 1.5, label: "가산 1.5% (그 밖의 대출 하한)" },
  { s: 3, label: "가산 3.0% (수도권·규제지역 주담대)" },
];

function money(v: number): string {
  if (!Number.isFinite(v)) return "-";
  if (Math.abs(v) < 100) return `${Math.round(v * 10) / 10}만 원`;
  return fmtMan(v);
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium ${active ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-text-primary)]" : "border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}
    >
      {children}
    </button>
  );
}

export function DsrTool() {
  const [income, setIncome] = useState(6000);
  const [kind, setKind] = useState<Kind>("mortgage");
  const [amount, setAmount] = useState(30000);
  const [rate, setRate] = useState(4.2);
  const [years, setYears] = useState(30);
  const [method, setMethod] = useState<RepayMethod>("equal");
  const [limit, setLimit] = useState<number>(40);
  const [stressKey, setStressKey] = useState<(typeof STRESS_OPTIONS)[number]["key"]>("metro");
  const [customStress, setCustomStress] = useState(1);
  const [loans, setLoans] = useState<ExistingLoan[]>([]);

  // 글 속 사례 링크(?i=10000&n=68200&k=0&r=4.2&s=0)로 열면 입력값을 채운다. 범위를 벗어난 값은 무시한다.
  useEffect(() => {
    const p = readSharedParams();
    if (!p) return;
    const i = parseBoundedNumber(p.get("i"), 100, 1_000_000);
    const n = parseBoundedNumber(p.get("n"), 0, 10_000_000);
    const k = parseNumberChoice(p.get("k"), [0, 1]);
    const r = parseBoundedNumber(p.get("r"), 0, 30);
    const s = parseNumberChoice(p.get("s"), [0, 1, 2, 3]);
    /* eslint-disable react-hooks/set-state-in-effect */
    if (i !== null) setIncome(i);
    if (n !== null) setAmount(n);
    if (k !== null) {
      const kk: Kind = k === 0 ? "mortgage" : "credit";
      setKind(kk);
      setYears(KIND_PRESET[kk].years);
      setMethod(KIND_PRESET[kk].method);
      if (r === null) setRate(KIND_PRESET[kk].rate);
    }
    if (r !== null) setRate(r);
    if (s !== null) setStressKey(STRESS_OPTIONS[s].key);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const pickKind = (k: Kind) => {
    setKind(k);
    setYears(KIND_PRESET[k].years);
    setMethod(KIND_PRESET[k].method);
    setRate(KIND_PRESET[k].rate);
    // 사용자가 직접 고른 값(적용 안 함·0.75%·직접 입력)은 건드리지 않고, 기본 두 단계만 대출 종류에 맞춘다.
    setStressKey((cur) => (cur === "metro" || cur === "full" ? KIND_PRESET[k].stress : cur));
  };

  const stress = stressKey === "custom" ? Math.min(5, Math.max(0, customStress)) : (STRESS_OPTIONS.find((s) => s.key === stressKey)?.rate ?? 0);
  const exist = existingAnnual(loans);
  const newPay = annualPayment(amount, rate + stress, years, method);
  const total = exist + newPay;
  const dsr = dsrPct(total, income);
  const room = (limit / 100) * income - exist;
  const maxLoan = maxNewLoan(room, rate + stress, years, method);
  const ok = dsr !== null && dsr <= limit;
  const scale = Math.max(limit * 1.6, dsr ?? 0, 1);
  const dti = kind === "mortgage" ? dtiPct(annualPayment(amount, rate, years, method), loans, income) : null;
  const setLoan = (i: number, patch: Partial<ExistingLoan>) => setLoans((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumField label="연 소득(세전)" unit="만원" value={income} onChange={setIncome} min={100} max={1_000_000} hint="근로소득은 세전 연봉, 소득 증빙이 되는 금액을 넣으세요." />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-[var(--color-text-primary)]">받으려는 대출</span>
            <div className="flex gap-2">
              {(Object.keys(KIND_PRESET) as Kind[]).map((k) => (
                <Chip key={k} active={kind === k} onClick={() => pickKind(k)}>
                  {KIND_PRESET[k].label}
                </Chip>
              ))}
            </div>
            <div className="mt-1 flex gap-2">
              <Chip active={method === "equal"} onClick={() => setMethod("equal")}>원리금균등</Chip>
              <Chip active={method === "bullet"} onClick={() => setMethod("bullet")}>만기일시</Chip>
            </div>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumField label="신규 대출 금액" unit="만원" value={amount} onChange={setAmount} max={10_000_000} />
          <NumField label="대출 금리(연)" unit="%" value={rate} onChange={setRate} max={30} />
          <NumField label="만기" unit="년" value={years} onChange={setYears} min={1} max={50} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[var(--color-text-secondary)]">규제 비율</span>
            {LIMIT_OPTIONS.map((o) => (
              <Chip key={o.value} active={limit === o.value} onClick={() => setLimit(o.value)}>{o.label}</Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[var(--color-text-secondary)]">스트레스 금리</span>
            {STRESS_OPTIONS.map((o) => (
              <Chip key={o.key} active={stressKey === o.key} onClick={() => setStressKey(o.key)}>{o.label}</Chip>
            ))}
            {stressKey === "custom" ? (
              <span className="w-24">
                <NumField label="가산" unit="%" value={customStress} onChange={setCustomStress} max={5} />
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <section className="rounded-xl border border-[var(--color-border)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">내 DSR은 {dsr === null ? "-" : `${dsr.toFixed(1)}%`}</h2>
        <div className="relative mt-5 h-6 rounded-full bg-[var(--color-surface)]" role="img" aria-label={`DSR ${dsr?.toFixed(1)}%, 규제 비율 ${limit}%`}>
          <div className="flex h-full overflow-hidden rounded-full">
            <div className="h-full bg-[var(--color-border)]" style={{ width: `${Math.min(100, ((exist / Math.max(income, 1)) * 100 / scale) * 100)}%` }} />
            <div className="h-full" style={{ width: `${Math.min(100, ((newPay / Math.max(income, 1)) * 100 / scale) * 100)}%`, background: ok ? "var(--color-primary)" : "var(--color-accent)" }} />
          </div>
          <div className="absolute -top-1 bottom-[-4px] w-0.5 bg-[var(--color-text-primary)]" style={{ left: `${(limit / scale) * 100}%` }} />
          <span className="absolute -top-5 -translate-x-1/2 text-[11px] text-[var(--color-text-secondary)]" style={{ left: `${(limit / scale) * 100}%` }}>규제 {limit}%</span>
        </div>
        <p className="mt-3 flex flex-wrap gap-x-4 text-xs text-[var(--color-text-secondary)]">
          <span>회색: 기존 대출 {money(exist)}/년</span>
          <span>색: 신규 대출 {money(newPay)}/년 (금리 {(rate + stress).toFixed(2)}% 기준)</span>
        </p>
        <p className="mt-3 text-sm leading-7 text-[var(--color-text-primary)]">
          {dsr === null
            ? "연 소득을 입력해 주세요."
            : ok
              ? `규제 비율 ${limit}% 안에 들어옵니다. 여유 상환액은 연 ${money(Math.max(0, limit * income / 100 - total))}입니다.`
              : `규제 비율 ${limit}%를 ${(dsr - limit).toFixed(1)}%p 넘습니다. 신규 대출을 ${money(maxLoan)}까지 줄이거나, 기간을 늘리거나, 기존 대출을 먼저 갚아야 합니다.`}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/5 p-5">
          <p className="text-xs text-[var(--color-primary)]">이 조건에서 받을 수 있는 최대 신규 대출</p>
          <p className="mt-1 text-3xl font-bold text-[var(--color-text-primary)]">{money(maxLoan)}</p>
          <p className="mt-2 text-xs text-[var(--color-text-secondary)]">규제 {limit}% · 소득 {money(income)} · 기존 대출 연 {money(exist)} 반영</p>
        </section>
        <section className="rounded-xl border border-[var(--color-border)] p-5">
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">스트레스 금리가 한도를 얼마나 깎나</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="text-[var(--color-text-primary)]">
                {STRESS_ROWS.map(({ s, label }) => {
                  const m = maxNewLoan(room, rate + s, years, method);
                  const base = maxNewLoan(room, rate, years, method);
                  return (
                    <tr key={s} className="border-t border-[var(--color-border)] first:border-t-0">
                      <td className="py-2 text-[var(--color-text-secondary)]">{label}</td>
                      <td className="py-2 text-right font-semibold">{money(m)}</td>
                      <td className="py-2 text-right text-xs text-[var(--color-text-secondary)]">{s === 0 ? "" : `${money(m - base)}`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-[var(--color-border)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">기존 대출</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">이미 갚고 있는 대출이 있다면 추가하세요. 기존 대출은 스트레스 금리를 더하지 않고 현재 금리로 계산합니다.</p>
        {loans.map((l, i) => (
          <div key={i} className="mt-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">대출 {i + 1}</p>
              <button type="button" onClick={() => setLoans((xs) => xs.filter((_, j) => j !== i))} className="text-xs text-[var(--color-text-secondary)] hover:underline">삭제</button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              <NumField label="남은 원금" unit="만원" value={l.balance} onChange={(v) => setLoan(i, { balance: v })} max={10_000_000} />
              <NumField label="금리" unit="%" value={l.ratePct} onChange={(v) => setLoan(i, { ratePct: v })} max={30} />
              <NumField label="남은 기간" unit="년" value={l.years} onChange={(v) => setLoan(i, { years: Math.max(1, v) })} min={1} max={50} />
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-[var(--color-text-primary)]">상환 방식</span>
                <div className="flex gap-2">
                  <Chip active={l.method === "equal"} onClick={() => setLoan(i, { method: "equal" })}>원리금균등</Chip>
                  <Chip active={l.method === "bullet"} onClick={() => setLoan(i, { method: "bullet" })}>만기일시</Chip>
                </div>
              </div>
            </div>
          </div>
        ))}
        {loans.length < 3 ? (
          <button type="button" onClick={() => setLoans((xs) => [...xs, { balance: 3000, ratePct: 5, years: 3, method: "equal" }])} className="mt-4 rounded-lg border border-dashed border-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary)]">
            + 기존 대출 추가
          </button>
        ) : null}
      </section>

      {dti !== null ? (
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm leading-7 text-[var(--color-text-primary)]">
          <h2 className="text-base font-semibold">참고: DTI로 계산하면</h2>
          <p className="mt-1">
            DTI는 새 주택담보대출의 원리금과 기존 대출의 이자만 더해 연 소득으로 나눕니다. 이 조건에서는 <strong className="text-[var(--color-primary)]">{dti.toFixed(1)}%</strong>입니다. DSR과 달리 기존 대출의 원금 상환액은 넣지 않고 스트레스 금리도 더하지 않습니다. DTI 규제 비율은 지역과 시기에 따라 달라 이 화면에서는 판정하지 않습니다.
          </p>
        </section>
      ) : null}

      <p className="text-xs text-[var(--color-text-secondary)]">
        참고용 추정입니다. 스트레스 금리 선택지는 금융위원회 안내(2026년 12월 19일 확인: 3단계 스트레스 DSR, 수도권·규제지역 주택담보대출 하한 3.0%, 그 밖의 대출 1.5~3.0%, 비수도권 주택담보대출은 산정값의 50%를 2026년 12월 31일까지 적용)를 기준으로 하며, 스트레스 금리는 연 2회(6월·12월) 다시 산정되고 지역·대출 종류·금리 유형에 따라 달라 이후 바뀔 수 있습니다. 실제 심사는 금융회사의 만기 산정, 마이너스통장 한도, 소득 인정 방식에 따라 달라지므로 대출 상담에서 확인하세요.
      </p>
    </div>
  );
}
