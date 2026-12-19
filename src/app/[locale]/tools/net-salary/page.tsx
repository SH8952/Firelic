import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { NetSalaryTool } from "@/components/tools/NetSalaryTool";
import { ToolShell, toolMetadata } from "@/components/tools/ToolShell";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "ko" }];
}

const PATH = "/tools/net-salary";
const TITLE = "월급 실수령액 계산기: 연봉별 4대보험·세금 공제와 FIRE 기간";
const A = "text-[var(--color-primary)] hover:underline";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "ko") return {};
  return toolMetadata(
    PATH,
    TITLE,
    "연봉이나 월급을 넣으면 2026년 요율의 4대보험과 소득세를 뺀 월 실수령액을 급여명세서 형태로 보여 줍니다. 연봉이 오를 때 실수령이 얼마나 느는지, 이 월급으로 저축하면 FIRE까지 몇 년이 걸리는지도 계산합니다.",
  );
}

export default async function NetSalaryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "ko") notFound();
  setRequestLocale(locale);

  return (
    <ToolShell
      path={PATH}
      title="월급 실수령액 계산기"
      lead="연봉 5,000만 원이라고 해서 매달 416만 원이 들어오지는 않습니다. 4대보험과 세금을 뺀 실제 입금액을 급여명세서 형태로 보여 드리고, 그 월급으로 얼마를 저축하면 FIRE에 언제 닿는지까지 이어서 계산합니다."
      backLabel="계산기 목록"
      related={[
        { slug: "avoiding-lifestyle-inflation", title: "생활비 인플레이션 피하기" },
        { slug: "4-percent-rule-safe-withdrawal-rate", title: "4% 룰과 안전 인출률" },
      ]}
    >
      <NetSalaryTool />

      <article className="mt-14 flex flex-col gap-10 text-sm leading-7 text-[var(--color-text-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">연봉별 월 실수령액 한눈에</h2>
          <p className="mt-3">
            식대 비과세 20만 원, 부양가족 본인 1명 기준으로 계산한 결과입니다. 연봉이 오를수록 공제 비율도 같이 올라, 실수령은 세전 월급의 90%에서 79%까지 줄어듭니다.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="bg-[var(--color-surface)] text-xs text-[var(--color-text-secondary)]">
                <tr>
                  <th className="px-3 py-2 text-left font-normal">연봉</th>
                  <th className="px-3 py-2 text-right font-normal">세전 월급</th>
                  <th className="px-3 py-2 text-right font-normal">월 실수령</th>
                  <th className="px-3 py-2 text-right font-normal">실수령 비율</th>
                </tr>
              </thead>
              <tbody className="text-[var(--color-text-primary)]">
                {[
                  ["3,000만 원", "250만 원", "약 225만 원", "90.1%"],
                  ["4,000만 원", "약 333만 원", "약 292만 원", "87.7%"],
                  ["5,000만 원", "약 417만 원", "약 357만 원", "85.6%"],
                  ["6,000만 원", "500만 원", "약 420만 원", "84.0%"],
                  ["8,000만 원", "약 667만 원", "약 542만 원", "81.2%"],
                  ["1억 원", "약 833만 원", "약 660만 원", "79.2%"],
                ].map((r) => (
                  <tr key={r[0]} className="border-t border-[var(--color-border)]">
                    <td className="px-3 py-2">{r[0]}</td>
                    <td className="px-3 py-2 text-right">{r[1]}</td>
                    <td className="px-3 py-2 text-right">{r[2]}</td>
                    <td className="px-3 py-2 text-right">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3">
            <Link className={A} href="/ko/tools/net-salary?m=0&v=5000&f=20&h=1&c=0">연봉 5,000만 원으로 직접 계산해 보기</Link>
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">연봉 5,000만 원의 명세서를 뜯어보면</h2>
          <p className="mt-3">
            세전 월급 약 416.7만 원에서 식대 20만 원은 비과세라 보험료 계산에서 빠집니다. 나머지 약 396.7만 원을 기준으로 국민연금 18.8만 원, 건강보험 14.3만 원, 장기요양보험 1.9만 원, 고용보험 3.6만 원이 빠져 4대보험 합계가 약 38.5만 원입니다. 여기에 소득세와 지방소득세가 약 21.6만 원 더해져 총 공제는 약 60.1만 원이고, 실수령은 약 356.6만 원이 됩니다. 세금보다 4대보험이 더 큰 몫을 차지하는 구간입니다. 이 중 국민연금은 나중에 연금으로 돌아오고 건강보험은 의료 혜택으로 쓰이므로, 같은 공제라도 성격이 다릅니다.
          </p>
          <p className="mt-3">
            식대 비과세가 없다면 같은 연봉의 실수령은 약 352만 원으로 5만 원 가까이 줄고, 부양가족 3명에 자녀 1명이면 약 363만 원으로 6만 원 넘게 늘어납니다. 연봉이 같아도 수당 구성과 가족 수에 따라 매달 입금액이 달라지는 이유입니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">연봉이 500만 원 오르면 월 실수령은 얼마나 오르나</h2>
          <p className="mt-3">
            연봉 5,000만 원에서 5,500만 원이 되면 월 세전은 약 41.7만 원 오르지만, 실수령은 약 31.8만 원 오릅니다. 오른 금액의 4분의 3 정도만 손에 들어오는 셈입니다. 연봉 협상이나 이직으로 얻는 실수령의 증가는 이렇게 세전 증가분보다 작다는 점을 감안하고 계산하는 편이 정확합니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">실수령액에서 저축률을 정하면 FIRE까지</h2>
          <p className="mt-3">
            연봉 5,000만 원의 실수령 약 357만 원에서 저축률별로 시작 자산 0원, 연 수익률 5%, 인출률 4%를 가정해 목표 자산(연 생활비의 25배)에 닿는 기간을 구하면 이렇습니다.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="w-full min-w-[420px] text-sm">
              <thead className="bg-[var(--color-surface)] text-xs text-[var(--color-text-secondary)]">
                <tr>
                  <th className="px-3 py-2 text-left font-normal">저축률</th>
                  <th className="px-3 py-2 text-right font-normal">월 저축</th>
                  <th className="px-3 py-2 text-right font-normal">FIRE까지</th>
                </tr>
              </thead>
              <tbody className="text-[var(--color-text-primary)]">
                {[
                  ["10%", "약 36만 원", "약 50년 3개월"],
                  ["30%", "약 107만 원", "약 27년 5개월"],
                  ["50%", "약 178만 원", "약 16년 4개월"],
                ].map((r) => (
                  <tr key={r[0]} className="border-t border-[var(--color-border)]">
                    <td className="px-3 py-2">{r[0]}</td>
                    <td className="px-3 py-2 text-right">{r[1]}</td>
                    <td className="px-3 py-2 text-right">{r[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3">
            같은 월급이라도 저축률이 10%에서 30%로 오르면 기간이 23년가량 줄고, 50%가 되면 16년대까지 내려옵니다. 저축률을 올리려면 지출을 줄이는 쪽이 소득을 올리는 쪽보다 효과가 빠른 경우가 많습니다. 소득이 늘어도 지출이 따라 늘면 소용이 없다는 이야기는{" "}
            <Link className={A} href="/ko/guides/avoiding-lifestyle-inflation">생활비 인플레이션 피하기</Link>
            에서, 목표 금액을 정하는 방법은{" "}
            <Link className={A} href="/ko/guides/4-percent-rule-safe-withdrawal-rate">4% 룰과 안전 인출률</Link>
            에서 볼 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">자주 묻는 질문</h2>
          <dl className="mt-4 flex flex-col gap-4">
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">회사 급여명세서와 금액이 다른데요?</dt>
              <dd className="mt-1">소득세는 회사가 간이세액표로 원천징수하고 연말정산에서 정산합니다. 이 계산기는 한 해의 결정세액을 12로 나눈 근사값이라 월별로 몇 천 원에서 몇 만 원 차이가 날 수 있습니다. 상여금을 받는 달이나 공제 항목이 많은 경우 차이가 더 커집니다.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">국민연금은 얼마까지 내나요?</dt>
              <dd className="mt-1">월 기준소득이 659만 원을 넘으면 그 이상은 보험료가 늘지 않습니다. 2026년 7월부터 2027년 6월까지 적용되는 상한이며, 1년 단위로 바뀝니다.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">연말정산 환급은 반영되나요?</dt>
              <dd className="mt-1">
                반영하지 않았습니다. 카드 사용액, 의료비, 연금저축 등으로 돌려받는 금액은{" "}
                <Link className={A} href="/ko/year-end-tax">연말정산 환급 계산기</Link>
                에서 따로 계산해 볼 수 있습니다.
              </dd>
            </div>
          </dl>
        </section>

        <p className="text-xs">
          2026년 12월 19일 확인한 2026년 요율(국민연금 근로자 4.75%, 건강보험 3.595%, 장기요양 건강보험료의 13.14%, 고용보험 0.9%)을 사용한 참고용 근사값입니다. 2027년 요율(국민연금 근로자 5%, 건강보험 3.595% 동결, 장기요양 건강보험료의 13.90%)은 위 계산기에서 2027년을 선택하면 반영되며, 2027년 1월 1일부터는 자동으로 선택됩니다. 요율은 매년 바뀌며 확정 금액은 회사 급여명세서와 4대사회보험 정보연계센터에서 확인하세요. 입력값은 브라우저 안에서만 계산되며 어디에도 전송되지 않습니다.
        </p>
      </article>
    </ToolShell>
  );
}
