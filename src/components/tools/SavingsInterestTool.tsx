"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readSharedParams, parseBoundedNumber, parseNumberChoice } from "@/lib/shared-params";
import { NumField } from "./NumField";
import { fmtMan, futureValue } from "@/lib/tools";
import { TAX_OPTIONS, calcLadder, calcSavings, type LadderItem, type TaxKind } from "@/lib/savingsInterest";

const MONTH_TILES = [12, 24, 36, 48, 60];

/** 만원 단위 금액 표시. 100만 원 미만은 소수 첫째 자리까지. */
function money(manWon: number): string {
  if (!Number.isFinite(manWon)) return "-";
  if (Math.abs(manWon) < 100) return `${Math.round(manWon * 10) / 10}만 원`;
  return fmtMan(manWon);
}

function RateBars({ nominal, effective, after }: { nominal: number; effective: number; after: number }) {
  const max = Math.max(nominal, 0.0001);
  const rows = [
    { label: "통장에 적힌 금리", v: nominal, fill: "var(--color-border)" },
    { label: "목돈 예금으로 환산하면(세전)", v: effective, fill: "var(--color-primary)" },
    { label: "세금까지 뺀 환산 금리", v: after, fill: "var(--color-accent)" },
  ];
  return (
    <div className="flex flex-col gap-3">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex items-baseline justify-between text-xs text-[var(--color-text-secondary)]">
            <span>{r.label}</span>
            <span className="text-base font-bold text-[var(--color-text-primary)]">연 {r.v.toFixed(2)}%</span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-[var(--color-surface)]">
            <div className="h-full rounded-full" style={{ width: `${Math.max(2, (r.v / max) * 100)}%`, background: r.fill }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Timeline({ rows, lastEnd }: { rows: { endMonth: number; startOffset: number; maturityAfter: number; label: string }[]; lastEnd: number }) {
  const W = 640;
  const rowH = 34;
  const pad = { l: 56, r: 8, t: 8, b: 22 };
  const H = pad.t + rows.length * rowH + pad.b;
  const x = (m: number) => pad.l + (m / Math.max(1, lastEnd)) * (W - pad.l - pad.r);
  const step = lastEnd > 48 ? 12 : lastEnd > 24 ? 6 : 3;
  const ticks: number[] = [];
  for (let m = 0; m <= lastEnd; m += step) ticks.push(m);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="적금별 가입 기간과 만기 시점" className="h-auto w-full">
      {ticks.map((m) => (
        <g key={m}>
          <line x1={x(m)} x2={x(m)} y1={pad.t} y2={H - pad.b} stroke="var(--color-border)" strokeDasharray="2 4" />
          <text x={x(m)} y={H - 6} fontSize="11" textAnchor="middle" fill="var(--color-text-secondary)">
            {m === 0 ? "지금" : `${m}개월`}
          </text>
        </g>
      ))}
      {rows.map((r, i) => {
        const y = pad.t + i * rowH + 6;
        return (
          <g key={r.label}>
            <text x={pad.l - 8} y={y + 14} fontSize="12" textAnchor="end" fill="var(--color-text-primary)">
              {r.label}
            </text>
            <rect x={x(r.startOffset)} y={y} width={Math.max(2, x(r.endMonth) - x(r.startOffset))} height={20} rx={4} fill="var(--color-primary)" opacity={0.85} />
            <text x={Math.min(W - 4, x(r.endMonth) + 4)} y={y + 14} fontSize="11" textAnchor={x(r.endMonth) > W - 110 ? "end" : "start"} fill={x(r.endMonth) > W - 110 ? "#fff" : "var(--color-text-primary)"}>
              {money(r.maturityAfter)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

type Extra = { monthly: number; rate: number; months: number; start: number };

export function SavingsInterestTool() {
  const [monthly, setMonthly] = useState(50);
  const [rate, setRate] = useState(5);
  const [months, setMonths] = useState(12);
  const [taxKind, setTaxKind] = useState<TaxKind>("general");
  const [customTax, setCustomTax] = useState(9.5);
  const [extras, setExtras] = useState<Extra[]>([]);

  // 글 속 사례 링크(?s=50&r=5&n=12&t=0)로 열면 입력값을 채운다. 범위를 벗어난 값은 무시한다.
  useEffect(() => {
    const p = readSharedParams();
    if (!p) return;
    const s = parseBoundedNumber(p.get("s"), 0, 100_000);
    const r = parseBoundedNumber(p.get("r"), 0, 30);
    const n = parseBoundedNumber(p.get("n"), 1, 120);
    const t = parseNumberChoice(p.get("t"), [0, 1]);
    /* eslint-disable react-hooks/set-state-in-effect */
    if (s !== null) setMonthly(s);
    if (r !== null) setRate(r);
    if (n !== null) setMonths(Math.round(n));
    if (t !== null) setTaxKind(TAX_OPTIONS[t].key);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const taxPct = taxKind === "custom" ? Math.min(50, Math.max(0, customTax)) : (TAX_OPTIONS.find((t) => t.key === taxKind)?.rate ?? 0);
  const n = Math.max(1, Math.min(120, Math.round(months)));
  const res = calcSavings({ monthly, ratePct: rate, months: n, taxPct });
  const compoundFv = futureValue(0, monthly, n / 12, rate);
  const compoundGap = compoundFv - (res.paid + res.interestBefore);

  const ladderItems: LadderItem[] = [{ monthly, ratePct: rate, months: n, startOffset: 0 }, ...extras.map((e) => ({ monthly: e.monthly, ratePct: e.rate, months: e.months, startOffset: e.start }))];
  const ladder = calcLadder(ladderItems, taxPct);
  const ladderRows = ladder.items.map((r, i) => ({ endMonth: r.endMonth, startOffset: r.startOffset, maturityAfter: r.maturityAfter, label: String.fromCharCode(65 + i) + " 적금" }));

  const setExtra = (i: number, patch: Partial<Extra>) => setExtras((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const interestShare = res.maturityAfter > 0 ? (res.interestAfter / res.maturityAfter) * 100 : 0;
  const compoundLink = `/ko/tools/compound-interest?i=0&m=${monthly}&r=${rate}&y=${Math.max(1, Math.round(n / 12))}`;

  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <p className="mb-2 text-sm font-medium text-[var(--color-text-primary)]">가입 기간</p>
        <div className="flex flex-wrap gap-2">
          {MONTH_TILES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMonths(m)}
              aria-pressed={n === m}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                n === m ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white" : "border-[var(--color-border)] text-[var(--color-text-primary)] hover:border-[var(--color-primary)]"
              }`}
            >
              {m}개월
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumField label="매달 넣는 돈" unit="만원" value={monthly} onChange={setMonthly} max={100000} />
          <NumField label="통장에 적힌 연 금리" unit="%" value={rate} onChange={setRate} max={30} hint="우대금리 조건을 채웠을 때의 최종 금리를 넣으세요." />
          <NumField label="가입 기간(직접 입력)" unit="개월" value={months} onChange={(v) => setMonths(Math.round(v))} min={1} max={120} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-[var(--color-text-secondary)]">이자 세금</span>
          {TAX_OPTIONS.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={taxKind === t.key}
              onClick={() => setTaxKind(t.key)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                taxKind === t.key ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-text-primary)]" : "border-[var(--color-border)] text-[var(--color-text-secondary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
          {taxKind === "custom" ? (
            <span className="w-28">
              <NumField label="세율" unit="%" value={customTax} onChange={setCustomTax} max={50} />
            </span>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">연 {rate}%라고 적혀 있어도 받는 이자는</h2>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">적금은 넣은 돈마다 묶여 있는 기간이 다릅니다. 첫 달에 넣은 돈만 {n}개월 전체에 이자가 붙습니다.</p>
          <div className="mt-4">
            <RateBars nominal={rate} effective={res.effectiveRatePct} after={res.effectiveRateAfterPct} />
          </div>
          <p className="mt-4 text-sm leading-7 text-[var(--color-text-primary)]">
            {n}개월 동안 평균 {money(res.avgBalance)}이 묶여 있었으니, 같은 이자를 받으려면 목돈 예금은 연 {res.effectiveRatePct.toFixed(2)}%면 됩니다. 적금 금리를 예금 금리와 그대로 비교하면 적금이 훨씬 높아 보이지만 실제 이자 규모는 그만큼 크지 않습니다.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/5 p-5">
          <p className="text-xs text-[var(--color-primary)]">만기에 통장에 들어오는 돈 (세후)</p>
          <p className="mt-1 text-3xl font-bold text-[var(--color-text-primary)]">{money(res.maturityAfter)}</p>
          <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-[var(--color-surface)]" role="img" aria-label="만기금 구성: 납입 원금과 세후 이자">
            <div className="bg-[var(--color-border)]" style={{ width: `${100 - interestShare}%` }} />
            <div className="bg-[var(--color-primary)]" style={{ width: `${interestShare}%` }} />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <dt className="text-[var(--color-text-secondary)]">내가 넣은 돈</dt>
            <dd className="text-right font-medium text-[var(--color-text-primary)]">{money(res.paid)}</dd>
            <dt className="text-[var(--color-text-secondary)]">세전 이자</dt>
            <dd className="text-right font-medium text-[var(--color-text-primary)]">{money(res.interestBefore)}</dd>
            <dt className="text-[var(--color-text-secondary)]">이자에서 빠지는 세금 ({taxPct}%)</dt>
            <dd className="text-right font-medium text-[var(--color-text-primary)]">-{money(res.tax)}</dd>
            <dt className="text-[var(--color-text-secondary)]">세후 이자</dt>
            <dd className="text-right font-semibold text-[var(--color-primary)]">{money(res.interestAfter)}</dd>
          </dl>
          <p className="mt-3 text-xs text-[var(--color-text-secondary)]">한 달 평균으로 보면 이자는 월 {money(res.interestAfter / n)} 정도입니다.</p>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm leading-7 text-[var(--color-text-primary)]">
        <p className="font-semibold">같은 돈을 연 {rate}% 복리로 굴린다면</p>
        <p className="mt-1">
          매달 {money(monthly)}씩 {n}개월 동안 연 {rate}%로 월 복리 적립하면 {money(compoundFv)}이 되어, 적금 세전 만기금({money(res.paid + res.interestBefore)})보다 {money(Math.max(0, compoundGap))} 많습니다. 다만 적금은 원금이 보장되는 대신 이자가 단리이고, 투자의 연 {rate}%는 가정일 뿐입니다.{" "}
          <Link href={compoundLink} className="text-[var(--color-primary)] hover:underline">복리 계산기에서 연도별로 보기 →</Link>
        </p>
      </div>

      <section className="rounded-xl border border-[var(--color-border)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">적금을 겹쳐 넣는다면: 만기 사다리</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          위에서 입력한 적금이 A입니다. 시기를 달리한 적금을 최대 두 개 더해 만기가 언제 이어지는지, 한 달에 동시에 나가는 돈은 얼마나 되는지 확인해 보세요.
        </p>
        {extras.map((e, i) => (
          <div key={i} className="mt-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">{String.fromCharCode(66 + i)} 적금</p>
              <button type="button" onClick={() => setExtras((xs) => xs.filter((_, j) => j !== i))} className="text-xs text-[var(--color-text-secondary)] hover:underline">
                삭제
              </button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              <NumField label="월 납입" unit="만원" value={e.monthly} onChange={(v) => setExtra(i, { monthly: v })} max={100000} />
              <NumField label="연 금리" unit="%" value={e.rate} onChange={(v) => setExtra(i, { rate: v })} max={30} />
              <NumField label="기간" unit="개월" value={e.months} onChange={(v) => setExtra(i, { months: Math.max(1, Math.round(v)) })} min={1} max={120} />
              <NumField label="시작 시점" unit="개월 뒤" value={e.start} onChange={(v) => setExtra(i, { start: Math.round(v) })} max={120} />
            </div>
          </div>
        ))}
        {extras.length < 2 ? (
          <button
            type="button"
            onClick={() => setExtras((xs) => [...xs, { monthly: Math.max(10, Math.round(monthly / 2)), rate, months: n, start: Math.round(n / 2) }])}
            className="mt-4 rounded-lg border border-dashed border-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary)]"
          >
            + 적금 하나 더 겹치기
          </button>
        ) : null}
        <div className="mt-4">
          <Timeline rows={ladderRows} lastEnd={ladder.lastEnd} />
        </div>
        {extras.length > 0 ? (
          <p className="mt-2 text-sm leading-7 text-[var(--color-text-primary)]">
            모두 끝나는 데 {ladder.lastEnd}개월이 걸리고, 세후 만기금 합계는 {money(ladder.totalMaturity)}입니다(넣은 돈 합계 {money(ladder.totalPaid)}). 한 달에 가장 많이 동시에 나가는 돈은 {money(ladder.peakMonthly)}이므로, 월 저축 여력이 이 금액을 버티는지 확인하세요.
          </p>
        ) : null}
      </section>

      <p className="text-xs text-[var(--color-text-secondary)]">
        정기적금(매달 같은 금액을 월초에 넣는 단리) 기준의 계산입니다. 이자 = 월 납입액 × 연 금리 ÷ 12 × n(n+1) ÷ 2. 은행마다 가산·우대금리 조건, 이자 계산 일수, 중도 해지 이율이 다릅니다.
      </p>
    </div>
  );
}
