import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { DividendIncomeTool } from "@/components/tools/DividendIncomeTool";
import { ToolShell, toolMetadata } from "@/components/tools/ToolShell";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "ko" }];
}

const PATH = "/tools/dividend-income";
const TITLE = "배당금 계산기: 월 배당 목표에 필요한 원금과 세후 수령액";
const A = "text-[var(--color-primary)] hover:underline";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "ko") return {};
  return toolMetadata(
    PATH,
    TITLE,
    "받고 싶은 세후 월 배당을 넣으면 필요한 원금을, 가진 원금을 넣으면 세후 월 배당을 계산합니다. 배당수익률별 필요 원금, 금융소득종합과세 기준까지의 여유, 배당을 재투자하며 모을 때 걸리는 기간도 함께 확인할 수 있습니다.",
  );
}

export default async function DividendIncomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "ko") notFound();
  setRequestLocale(locale);

  return (
    <ToolShell
      path={PATH}
      title="배당금 계산기"
      lead="월 100만 원의 배당을 받으려면 얼마가 있어야 할까요? 목표 배당에서 거꾸로 필요한 원금을 구하고, 반대로 가진 돈이 매달 얼마를 만들어 주는지도 볼 수 있습니다. 세금을 뗀 금액 기준으로 계산합니다."
      backLabel="계산기 목록"
      related={[
        { slug: "4-percent-rule-safe-withdrawal-rate", title: "4% 룰과 안전 인출률" },
        { slug: "korea-fire-account-order-pension-isa-taxable", title: "연금·ISA·일반계좌 투자 순서" },
      ]}
    >
      <DividendIncomeTool />

      <article className="mt-14 flex flex-col gap-10 text-sm leading-7 text-[var(--color-text-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Q. 세후 월 100만 원 배당을 받으려면 얼마가 필요한가요?</h2>
          <p className="mt-3">
            배당수익률 연 4%, 배당세 15.4%를 가정하면 약 3억 5,461만 원입니다. 세전으로는 연 1,418만 원, 세금으로 약 218만 원이 빠지고 세후 연 1,200만 원, 월 100만 원이 남습니다. 수익률이 연 3%로 낮아지면 필요 원금은 약 4억 7,281만 원으로 1억 원 넘게 늘어납니다. 같은 목표라도 수익률 1%p의 차이가 필요 자산을 크게 바꿉니다.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="w-full min-w-[420px] text-sm">
              <thead className="bg-[var(--color-surface)] text-xs text-[var(--color-text-secondary)]">
                <tr>
                  <th className="px-3 py-2 text-left font-normal">세후 월 배당</th>
                  <th className="px-3 py-2 text-right font-normal">연 3%</th>
                  <th className="px-3 py-2 text-right font-normal">연 4%</th>
                </tr>
              </thead>
              <tbody className="text-[var(--color-text-primary)]">
                {[
                  ["50만 원", "2억 3,641만 원", "1억 7,730만 원"],
                  ["100만 원", "4억 7,281만 원", "3억 5,461만 원"],
                  ["200만 원", "9억 4,563만 원", "7억 922만 원"],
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
            <Link className={A} href="/ko/tools/dividend-income?d=0&v=100&y=4&x=0">월 100만 원, 연 4%로 직접 계산해 보기</Link>
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Q. 배당수익률 4%는 현실적인 숫자인가요?</h2>
          <p className="mt-3">
            종목과 시기에 따라 크게 다릅니다. 배당수익률은 배당금을 현재 주가로 나눈 값이라, 주가가 오르면 같은 배당금도 수익률이 낮아 보입니다. 또 배당금은 회사 실적에 따라 줄거나 중단될 수 있습니다. 이 계산기는 입력한 수익률이 유지된다고 가정하므로, 수익률을 2%, 4%, 6%로 바꿔 보며 필요 원금의 범위를 보는 쓰임이 가장 알맞습니다. 목표 모드에서는 수익률별 필요 원금 표가 그 비교를 대신해 줍니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Q. 세금은 15.4%만 보면 되나요?</h2>
          <p className="mt-3">
            국내 배당은 지급될 때 15.4%(소득세 14%, 지방소득세 1.4%)가 원천징수되고, 이자와 배당을 합쳐 연 2,000만 원 이하라면 이것으로 세금 정산이 끝납니다. 합계가 2,000만 원을 넘으면 다음 해 5월 종합소득세 신고에서 다른 소득과 합산해 세금을 다시 계산합니다. 세후 월 100만 원은 세전 연 약 1,418만 원이니 기준의 71%이고, 세후 월 약 141만 원이 되면 세전 연 2,000만 원에 닿습니다.
          </p>
          <p className="mt-3">
            참고로 2026년 1월 1일 이후 지급받는 고배당기업의 배당소득은 신청하면 분리과세를 받을 수 있습니다. 국세청 안내(2026년 3월 9일 보도자료) 기준으로 세율은 배당소득 2,000만 원 이하 14%, 2,000만 원 초과 3억 원 이하 20%, 3억 원 초과 50억 원 이하 25%, 50억 원 초과 30%이고 지방소득세는 별도입니다. 종합소득세 신고 때 분리과세 신청서를 내야 적용되며, 신청한 배당은 금융소득 2,000만 원 초과 여부를 따질 때 빠집니다. 한시 제도로 2026년 지급분(2027년 5월 신고)부터 2029년 지급분(2030년 5월 신고)까지 적용되고, 고배당기업에 해당하는지는 한국거래소 KIND 공시로 확인합니다. 이 계산기는 위의 일반 원천징수 세율(15.4%)을 기준으로 하며 분리과세는 반영하지 않았고, 건강보험료 영향도 계산에 넣지 않았습니다. 출처:{" "}
            <a className={A} href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1349597" target="_blank" rel="noopener noreferrer">국세청 보도자료(고배당기업 배당소득 분리과세)</a>
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Q. 지금 가진 돈이 적은데 월 배당은 언제 가능한가요?</h2>
          <p className="mt-3">
            계산기의 재투자 구간이 이 질문을 위한 것입니다. 연 4%, 세금 15.4%로 시작 자산 0원에서 매달 100만 원씩 넣고 받은 배당을 계속 재투자하면, 세후 월 100만 원에 닿는 데 약 20년 7개월(247개월)이 걸립니다. 시작 자산이 5,000만 원이면 약 16년 8개월(200개월)로 줄어듭니다. 시작 자산의 차이보다 매달 얼마를 꾸준히 넣는지가 더 크게 작용하는 경우가 많으니 두 칸을 번갈아 바꿔 보세요.
          </p>
          <p className="mt-3">
            목표 자산이 어떻게 만들어지는지는{" "}
            <Link className={A} href="/ko/guides/4-percent-rule-safe-withdrawal-rate">4% 룰과 안전 인출률</Link>
            과{" "}
            <Link className={A} href="/ko/tools/compound-interest">복리 계산기</Link>
            에서 함께 볼 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Q. 배당주와 4% 룰은 같은 이야기인가요?</h2>
          <p className="mt-3">
            비슷해 보이지만 다릅니다. 4% 룰은 자산을 조금씩 팔아 쓰는 인출 방식이고, 배당 투자는 자산은 그대로 두고 배당만 받는 방식입니다. 배당만으로 생활하면 원금이 유지되는 장점이 있지만 배당이 줄어들 위험이 있고, 인출은 원금이 줄어들 수 있다는 점이 다릅니다. 어느 쪽이 맞는지는 지출 규모와 위험을 견디는 정도에 따라 달라집니다.
          </p>
        </section>

        <p className="text-xs">
          세후 월 배당 = 원금 × 연 배당수익률 ÷ 12 × (1 − 세율)입니다. 배당금 변동, 주가 등락, 환율, 건강보험료는 반영하지 않았으며 미국 주식은 원천징수 15% 가정입니다. 입력값은 브라우저 안에서만 계산되며 어디에도 전송되지 않습니다. 결과는 참고용이며 투자 권유가 아닙니다.
        </p>
      </article>
    </ToolShell>
  );
}
