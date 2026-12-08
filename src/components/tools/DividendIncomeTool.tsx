"use client";

import { useEffect, useState } from "react";
import { readSharedParams, parseBoundedNumber, parseNumberChoice } from "@/lib/shared-params";
import { NumField } from "./NumField";
import { fmtMan } from "@/lib/tools";
import { COMPREHENSIVE_LIMIT, DIVIDEND_TAX_OPTIONS, comprehensiveShare, fromPrincipal, monthsToTarget, requiredPrincipal, type DividendTaxKey } from "@/lib/dividendIncome";

const LADDER = [50, 100, 150, 200];
const YIELDS = [2, 3, 4, 5, 6, 8];

function money(v: number | null): string {
  if (v === null || !Number.isFinite(v)) return "계산 불가";
  if (Math.abs(v) < 100) return `${Math.round(v * 10) / 10}만 원`;
  return fmtMan(v);
}
function ymText(months: number | null): string {
  if (months === null) return "60년 안에 도달하지 못함";
  if (months === 0) return "이미 도달";
  const y = Math.floor(months / 12);
  const m = months % 12;
  return `${y > 0 ? `${y}년 ` : ""}${m > 0 ? `${m}개월` : ""}`.trim();
}

export function DividendIncomeTool() {
  const [mode, setMode] = useState<"goal" | "have">("goal");
  const [target, setTarget] = useState(100);
  const [principal, setPrincipal] = useState(10000);
  const [yieldPct, setYieldPct] = useState(4);
  const [taxKey, setTaxKey] = useState<DividendTaxKey>("domestic");
  const [customTax, setCustomTax] = useState(10);
  const [initial, setInitial] = useState(0);
  const [add, setAdd] = useState(100);

  // 글 속 사례 링크(?d=0&v=100&y=4&x=0)로 열면 입력값을 채운다. 범위를 벗어난 값은 무시한다.
  useEffect(() => {
    const p = readSharedParams();
    if (!p) return;
    const d = parseNumberChoice(p.get("d"), [0, 1]);
    const v = parseBoundedNumber(p.get("v"), 0, 1_000_000);
    const y = parseBoundedNumber(p.get("y"), 0.1, 30);
    const x = parseNumberChoice(p.get("x"), [0, 1]);
    /* eslint-disable react-hooks/set-state-in-effect */
    if (d !== null) setMode(d === 0 ? "goal" : "have");
    if (v !== null) {
      if (d === 1) setPrincipal(v);
      else setTarget(v);
    }
    if (y !== null) setYieldPct(y);
    if (x !== null) setTaxKey(DIVIDEND_TAX_OPTIONS[x].key);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const taxPct = taxKey === "custom" ? Math.min(60, Math.max(0, customTax)) : (DIVIDEND_TAX_OPTIONS.find((t) => t.key === taxKey)?.rate ?? 15.4);
  const needed = requiredPrincipal(target, yieldPct, taxPct);
  const held = fromPrincipal(principal, yieldPct, taxPct);
  const baseP = mode === "goal" ? needed ?? 0 : principal;
  const gross = fromPrincipal(baseP, yieldPct, taxPct);
  const share = comprehensiveShare(gross.annualGross);
  const goalMonths = mode === "goal" ? monthsToTarget(initial, add, yieldPct, taxPct, target) : null;
  const ladderMax = Math.max(...LADDER.map((t) => requiredPrincipal(t, yieldPct, taxPct) ?? 0), 1);

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="inline-flex rounded-lg border border-[var(--color-border)] p-0.5 text-sm" role="tablist" aria-label="계산 방향">
          {([["goal", "월 배당 목표에서 시작"], ["have", "가진 돈에서 시작"]] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={mode === k}
              onClick={() => setMode(k)}
              className={`rounded-md px-4 py-2 font-medium transition ${mode === k ? "bg-[var(--color-primary)] text-white" : "text-[var(--color-text-secondary)]"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {mode === "goal" ? (
            <NumField label="받고 싶은 세후 월 배당" unit="만원" value={target} onChange={setTarget} max={1_000_000} />
          ) : (
            <NumField label="투자 원금" unit="만원" value={principal} onChange={setPrincipal} max={10_000_000} />
          )}
          <NumField label="연 배당수익률(세전)" unit="%" value={yieldPct} onChange={setYieldPct} min={0.1} max={30} hint="주가 대비 1년 배당 비율입니다." />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-[var(--color-text-primary)]">배당 세금</span>
            <div className="flex flex-wrap gap-2">
              {DIVIDEND_TAX_OPTIONS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={taxKey === t.key}
                  onClick={() => setTaxKey(t.key)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${taxKey === t.key ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-text-primary)]" : "border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {taxKey === "custom" ? <NumField label="세율" unit="%" value={customTax} onChange={setCustomTax} max={60} /> : null}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/5 p-5">
        {mode === "goal" ? (
          <>
            <p className="text-xs text-[var(--color-primary)]">세후 월 {money(target)}을 받으려면 필요한 원금</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-text-primary)]">{money(needed)}</p>
          </>
        ) : (
          <>
            <p className="text-xs text-[var(--color-primary)]">{money(principal)}을 연 {yieldPct}%로 굴리면 세후 월 배당은</p>
            <p className="mt-1 text-3xl font-bold text-[var(--color-text-primary)]">{money(held.monthlyNet)}</p>
          </>
        )}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[var(--color-text-secondary)]">세전 연 배당</dt>
            <dd className="font-semibold text-[var(--color-text-primary)]">{money(gross.annualGross)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--color-text-secondary)]">세금 ({taxPct}%)</dt>
            <dd className="font-semibold text-[var(--color-text-primary)]">-{money(gross.tax)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--color-text-secondary)]">세후 연 배당</dt>
            <dd className="font-semibold text-[var(--color-text-primary)]">{money(gross.annualNet)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--color-text-secondary)]">세후 월 배당</dt>
            <dd className="font-semibold text-[var(--color-primary)]">{money(gross.monthlyNet)}</dd>
          </div>
        </dl>
      </div>

      <section className="rounded-xl border border-[var(--color-border)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">금융소득종합과세 2,000만 원까지 얼마나 남았나</h2>
        <div className="mt-3 h-4 overflow-hidden rounded-full bg-[var(--color-surface)]" role="img" aria-label={`세전 연 배당이 기준의 ${Math.round(share)}%`}>
          <div className="h-full rounded-full" style={{ width: `${Math.min(100, share)}%`, background: share >= 100 ? "var(--color-accent)" : "var(--color-primary)" }} />
        </div>
        <p className="mt-3 text-sm leading-7 text-[var(--color-text-primary)]">
          {share >= 100
            ? `세전 연 배당 ${money(gross.annualGross)}은 기준 ${COMPREHENSIVE_LIMIT.toLocaleString()}만 원을 넘습니다. 다른 이자소득과 합산해 종합과세 대상이 될 수 있어 세후 금액이 위 계산보다 줄 수 있습니다.`
            : `세전 연 배당 ${money(gross.annualGross)}은 기준의 약 ${Math.round(share)}%입니다. 이자소득도 합쳐서 봐야 하므로 예금·적금 이자가 있다면 그만큼 여유가 줄어듭니다.`}
        </p>
      </section>

      <section className="rounded-xl border border-[var(--color-border)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">월 배당 목표별 필요 원금 (연 {yieldPct}%, 세후)</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {LADDER.map((t) => {
            const p = requiredPrincipal(t, yieldPct, taxPct);
            return (
              <li key={t}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-[var(--color-text-secondary)]">월 {t}만 원</span>
                  <span className="font-semibold text-[var(--color-text-primary)]">{money(p)}</span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-[var(--color-surface)]">
                  <div className="h-full rounded-full bg-[var(--color-primary)]" style={{ width: `${Math.max(2, ((p ?? 0) / ladderMax) * 100)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        {mode === "goal" ? (
          <div className="mt-5 overflow-x-auto rounded-lg border border-[var(--color-border)]">
            <table className="w-full min-w-[420px] text-sm">
              <thead className="bg-[var(--color-surface)] text-xs text-[var(--color-text-secondary)]">
                <tr>
                  <th className="px-3 py-2 text-left font-normal">배당수익률</th>
                  <th className="px-3 py-2 text-right font-normal">월 {money(target)}에 필요한 원금</th>
                </tr>
              </thead>
              <tbody className="text-[var(--color-text-primary)]">
                {YIELDS.map((y) => (
                  <tr key={y} className="border-t border-[var(--color-border)]">
                    <td className="px-3 py-2">연 {y}%</td>
                    <td className="px-3 py-2 text-right">{money(requiredPrincipal(target, y, taxPct))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {mode === "goal" ? (
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">매달 모으며 배당을 재투자하면 언제 닿을까</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <NumField label="지금 가진 투자금" unit="만원" value={initial} onChange={setInitial} max={10_000_000} />
            <NumField label="매달 추가로 넣는 돈" unit="만원" value={add} onChange={setAdd} max={1_000_000} />
          </div>
          <p className="mt-4 text-sm leading-7 text-[var(--color-text-primary)]">
            받은 배당(세후)을 계속 같은 수익률로 재투자한다고 가정하면 세후 월 {money(target)}에 닿는 데 <strong className="text-[var(--color-primary)]">{ymText(goalMonths)}</strong>이 걸립니다. 주가와 배당금이 그대로라는 가정이라, 실제로는 이보다 빠르거나 느릴 수 있습니다.
          </p>
        </section>
      ) : null}

      <p className="text-xs text-[var(--color-text-secondary)]">
        세후 월 배당 = 원금 × 연 배당수익률 ÷ 12 × (1 − 세율)입니다. 배당금 변동, 주가 등락, 환율, 건강보험료 영향은 반영하지 않았습니다. 미국 주식은 원천징수 15% 가정이며 종목·계좌에 따라 다를 수 있습니다.
      </p>
    </div>
  );
}
