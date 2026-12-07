"use client";

import { useEffect, useId, useState } from "react";
import { readSharedParams, parseBoundedNumber, parseNumberChoice } from "@/lib/shared-params";
import { NumField } from "./NumField";
import { fmtMan } from "@/lib/tools";
import {
  LOAN_METHODS,
  comparePrepayVsInvest,
  principalOvertakesMonth,
  simulateLoan,
  yearlyRows,
  type LoanMethod,
} from "@/lib/loanInterest";

/** 만원 단위 금액 표시. 100만 원 미만은 소수 첫째 자리까지 보여 준다. */
function money(manWon: number): string {
  if (!Number.isFinite(manWon)) return "-";
  if (Math.abs(manWon) < 100) return `${Math.round(manWon * 10) / 10}만 원`;
  return fmtMan(manWon);
}

/** 문장 속에 들어가는 숫자 입력칸. */
function InlineNum({
  label,
  value,
  onChange,
  min,
  max,
  width,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  width: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={shown}
        onFocus={() => setDraft(String(value))}
        onChange={(e) => {
          setDraft(e.target.value);
          const raw = e.target.value.replace(/,/g, "");
          const n = Number(raw);
          if (raw === "" || Number.isNaN(n)) return onChange(min);
          onChange(Math.min(max, Math.max(min, n)));
        }}
        onBlur={() => setDraft(null)}
        className={`${width} mx-1 rounded-md border-b-2 border-[var(--color-primary)] bg-[var(--color-surface)] px-2 py-1 text-center text-lg font-bold text-[var(--color-text-primary)] focus:outline-none`}
      />
    </>
  );
}

function YearBars({
  rows,
  overtakeYear,
}: {
  rows: ReturnType<typeof yearlyRows>;
  overtakeYear: number | null;
}) {
  const W = 640;
  const H = 210;
  const pad = { l: 6, r: 6, t: 14, b: 22 };
  const n = rows.length;
  const max = Math.max(...rows.map((r) => r.principal + r.interest), 1);
  const slot = (W - pad.l - pad.r) / n;
  const bw = Math.min(34, slot * 0.7);
  const h = (v: number) => (v / max) * (H - pad.t - pad.b);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="연도별로 낸 돈 중 원금과 이자의 비중" className="h-auto w-full">
      {rows.map((r, i) => {
        const x = pad.l + slot * i + (slot - bw) / 2;
        const hp = h(r.principal);
        const hi = h(r.interest);
        const base = H - pad.b;
        return (
          <g key={r.year}>
            <rect x={x} y={base - hp} width={bw} height={hp} fill="var(--color-primary)" opacity="0.85" />
            <rect x={x} y={base - hp - hi} width={bw} height={hi} fill="var(--color-accent)" />
            {n <= 15 || r.year === 1 || r.year === n || r.year % 5 === 0 ? (
              <text x={x + bw / 2} y={H - 6} fontSize="11" textAnchor="middle" fill="var(--color-text-secondary)">
                {r.year}년
              </text>
            ) : null}
          </g>
        );
      })}
      {overtakeYear ? (
        <g>
          <line
            x1={pad.l + slot * (overtakeYear - 1)}
            x2={pad.l + slot * (overtakeYear - 1)}
            y1={pad.t - 4}
            y2={H - pad.b}
            stroke="var(--color-text-secondary)"
            strokeDasharray="3 3"
          />
          <text x={pad.l + slot * (overtakeYear - 1) + 4} y={pad.t + 6} fontSize="11" fill="var(--color-text-primary)">
            원금이 이자를 앞서기 시작
          </text>
        </g>
      ) : null}
      <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke="var(--color-border)" />
    </svg>
  );
}

export function LoanInterestTool() {
  const [principal, setPrincipal] = useState(5000);
  const [rate, setRate] = useState(5);
  const [years, setYears] = useState(10);
  const [method, setMethod] = useState<LoanMethod>("annuity");
  const [extra, setExtra] = useState(0);
  const [invest, setInvest] = useState(5);

  // 글 속 사례 링크(?p=5000&r=5&y=10&m=0&x=20&e=5)로 열면 입력값을 채운다. 범위를 벗어난 값은 무시한다.
  useEffect(() => {
    const p = readSharedParams();
    if (!p) return;
    const pr = parseBoundedNumber(p.get("p"), 1, 1_000_000);
    const r = parseBoundedNumber(p.get("r"), 0, 50);
    const y = parseBoundedNumber(p.get("y"), 1, 40);
    const m = parseNumberChoice(p.get("m"), [0, 1, 2]);
    const x = parseBoundedNumber(p.get("x"), 0, 100_000);
    const e = parseBoundedNumber(p.get("e"), 0, 30);
    /* eslint-disable react-hooks/set-state-in-effect */
    if (pr !== null) setPrincipal(pr);
    if (r !== null) setRate(r);
    if (y !== null) setYears(Math.round(y));
    if (m !== null) setMethod(LOAN_METHODS[m].key);
    if (x !== null) setExtra(x);
    if (e !== null) setInvest(e);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const y = Math.max(1, Math.min(40, Math.round(years)));
  const sims = LOAN_METHODS.map((m) => ({ ...m, sim: simulateLoan({ principal, annualRatePct: rate, years: y, method: m.key }) }));
  const cheapest = sims.reduce((a, b) => (b.sim.totalInterest < a.sim.totalInterest ? b : a));
  const current = sims.find((s) => s.key === method) ?? sims[0];
  const withExtra = extra > 0 ? simulateLoan({ principal, annualRatePct: rate, years: y, method, extraMonthly: extra }) : null;
  const yearRows = yearlyRows((withExtra ?? current.sim).rows);
  const overtakeMonth = principalOvertakesMonth((withExtra ?? current.sim).rows);
  const overtakeYear = overtakeMonth && overtakeMonth > 1 ? Math.ceil(overtakeMonth / 12) : null;
  const cmp = comparePrepayVsInvest({ principal, annualRatePct: rate, years: y, method, extraMonthly: extra, investRatePct: invest });
  const monthlyInterestOnly = (principal * rate) / 100 / 12;

  return (
    <div className="flex flex-col gap-8">
      <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-lg leading-[2.6rem] text-[var(--color-text-primary)]">
        <InlineNum label="대출 원금(만원)" value={principal} onChange={setPrincipal} min={1} max={1_000_000} width="w-28" />
        만 원을 연
        <InlineNum label="연 이자율(%)" value={rate} onChange={setRate} min={0} max={50} width="w-20" />
        % 로
        <InlineNum label="대출 기간(년)" value={years} onChange={setYears} min={1} max={40} width="w-16" />
        년 동안 빌립니다.
      </p>

      <div>
        <p className="mb-2 text-sm font-medium text-[var(--color-text-primary)]">갚는 방식 세 가지를 같은 조건으로 놓고 보면</p>
        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="상환 방식 선택">
          {sims.map((s) => {
            const on = s.key === method;
            const interestShare = s.sim.totalPaid > 0 ? (s.sim.totalInterest / s.sim.totalPaid) * 100 : 0;
            return (
              <button
                key={s.key}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setMethod(s.key)}
                className={`flex flex-col gap-2 rounded-xl border p-4 text-left transition ${
                  on
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]"
                }`}
              >
                <span className="flex items-center justify-between text-sm font-semibold text-[var(--color-text-primary)]">
                  {s.label}
                  {s.key === cheapest.key ? (
                    <span className="rounded-full bg-[var(--color-accent)]/30 px-2 py-0.5 text-[11px] font-medium">이자 가장 적음</span>
                  ) : null}
                </span>
                <span className="text-xs text-[var(--color-text-secondary)]">{s.line}</span>
                <span className="text-xs text-[var(--color-text-secondary)]">총 이자</span>
                <span className="-mt-2 text-2xl font-bold text-[var(--color-text-primary)]">{money(s.sim.totalInterest)}</span>
                <span className="h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
                  <span className="block h-full bg-[var(--color-accent)]" style={{ width: `${Math.min(100, interestShare)}%` }} />
                </span>
                <span className="text-xs text-[var(--color-text-secondary)]">
                  낸 돈의 {interestShare.toFixed(1)}%가 이자 ·{" "}
                  {s.key === "annuity"
                    ? `매달 ${money(s.sim.firstPayment)}`
                    : s.key === "equal-principal"
                      ? `첫 달 ${money(s.sim.firstPayment)} → 끝 ${money(s.sim.lastPayment)}`
                      : `평소 ${money(monthlyInterestOnly)}, 만기 ${money(s.sim.lastPayment)}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <p className="mb-2 text-sm font-semibold text-[var(--color-text-primary)]">
          {current.label}으로 갚을 때, 한 해 동안 낸 돈의 구성{withExtra ? " (추가 상환 반영)" : ""}
        </p>
        <YearBars rows={yearRows} overtakeYear={overtakeYear} />
        <p className="mt-2 flex flex-wrap gap-4 text-xs text-[var(--color-text-secondary)]">
          <span><span className="mr-1 inline-block h-2 w-3 bg-[var(--color-primary)] opacity-85" />원금</span>
          <span><span className="mr-1 inline-block h-2 w-3 bg-[var(--color-accent)]" />이자</span>
        </p>
        <p className="mt-3 text-sm leading-7 text-[var(--color-text-primary)]">
          {overtakeMonth && overtakeMonth > 1
            ? `${overtakeMonth}번째 달부터 한 달에 내는 돈 중 원금이 이자보다 커집니다. 그 전까지는 한 달 상환액 중 이자가 원금 이상입니다.`
            : method === "bullet"
              ? "만기일시는 만기 전까지 갚는 원금이 없어 이자만 계속 냅니다. 마지막 달에 원금 전체가 나갑니다."
              : "이 조건에서는 첫 달부터 원금 비중이 이자보다 큽니다. 이율이 낮거나 기간이 짧을 때 나타나는 모양입니다."}
        </p>
      </div>

      <section className="rounded-xl border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/5 p-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">여유 돈이 생기면, 더 갚을까 투자할까</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          위에서 고른 방식({current.label})으로 매달 추가 상환을 하면 어떻게 달라지는지, 같은 돈을 투자에 썼을 때와 원래 만기 시점에서 비교합니다.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <NumField label="매달 더 갚는 돈" unit="만원" value={extra} onChange={setExtra} max={100000} />
          <NumField label="같은 돈을 투자한다면 기대 수익률(연)" unit="%" value={invest} onChange={setInvest} max={30} hint="세금과 수수료는 반영하지 않습니다." />
        </div>
        {withExtra && cmp ? (
          <div className="mt-5 flex flex-col gap-3 text-sm leading-7 text-[var(--color-text-primary)]">
            <p>
              매달 {money(extra)}씩 더 갚으면 대출이 <strong>{cmp.payoffMonth}개월 만에</strong> 끝나, 약정보다 {cmp.monthsSaved}개월 빨라지고 이자를
              <strong> {money(cmp.interestSaved)}</strong> 덜 냅니다.
              이는 이 돈에 연 {rate}%의 확정 수익이 붙은 것과 같은 효과입니다(대출 이율만큼, 세금 없이).
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                <p className="text-xs text-[var(--color-text-secondary)]">더 갚고, 끝난 뒤 갚던 돈 전체를 투자하면</p>
                <p className="mt-1 text-xl font-bold">{money(cmp.prepayAssets)}</p>
              </div>
              <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                <p className="text-xs text-[var(--color-text-secondary)]">약정대로 갚고, 같은 돈을 처음부터 투자하면</p>
                <p className="mt-1 text-xl font-bold">{money(cmp.investAssets)}</p>
              </div>
            </div>
            <p>
              {cmp.winner === "tie"
                ? `두 방법의 차이가 거의 없습니다. 투자 수익률이 대출 이율(연 ${rate}%)과 비슷하면 이렇게 비깁니다.`
                : cmp.winner === "prepay"
                  ? `이 가정에서는 조기 상환 쪽이 ${money(cmp.prepayAssets - cmp.investAssets)} 앞섭니다. 투자 수익률(연 ${invest}%)이 대출 이율(연 ${rate}%)보다 낮기 때문입니다.`
                  : `이 가정에서는 투자 쪽이 ${money(cmp.investAssets - cmp.prepayAssets)} 앞섭니다. 다만 연 ${invest}%는 매년 보장되는 값이 아니고, 갚는 쪽은 연 ${rate}%가 확정이라는 점이 다릅니다.`}
            </p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[var(--color-text-secondary)]">추가로 갚을 금액을 넣으면 단축 기간과 줄어드는 이자가 나옵니다.</p>
        )}
      </section>

      <details className="rounded-xl border border-[var(--color-border)]">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-[var(--color-text-primary)]">연도별 상환표 펼치기</summary>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-[var(--color-surface)] text-xs text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-3 py-2 text-left font-normal">연차</th>
                <th className="px-3 py-2 text-right font-normal">갚은 원금</th>
                <th className="px-3 py-2 text-right font-normal">낸 이자</th>
                <th className="px-3 py-2 text-right font-normal">남은 원금</th>
              </tr>
            </thead>
            <tbody>
              {yearRows.map((r) => (
                <tr key={r.year} className="border-t border-[var(--color-border)]">
                  <td className="px-3 py-2 text-[var(--color-text-primary)]">{r.year}년</td>
                  <td className="px-3 py-2 text-right text-[var(--color-text-secondary)]">{Math.round(r.principal).toLocaleString("en-US")}</td>
                  <td className="px-3 py-2 text-right text-[var(--color-text-secondary)]">{Math.round(r.interest).toLocaleString("en-US")}</td>
                  <td className="px-3 py-2 text-right text-[var(--color-text-primary)]">{Math.round(r.balance).toLocaleString("en-US")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-4 py-2 text-xs text-[var(--color-text-secondary)]">단위: 만원. 은행 실제 고지액은 원 단위 반올림과 일수 계산 때문에 조금 다를 수 있습니다.</p>
      </details>
    </div>
  );
}
