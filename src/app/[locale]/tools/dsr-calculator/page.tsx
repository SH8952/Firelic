import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { DsrTool } from "@/components/tools/DsrTool";
import { ToolShell, toolMetadata } from "@/components/tools/ToolShell";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "ko" }];
}

const PATH = "/tools/dsr-calculator";
const TITLE = "DSR 계산기: 스트레스 금리를 반영한 대출 한도와 DTI 비교";
const A = "text-[var(--color-primary)] hover:underline";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "ko") return {};
  return toolMetadata(
    PATH,
    TITLE,
    "연 소득과 기존 대출, 받으려는 대출을 넣으면 DSR 비율과 규제 비율 안에서 받을 수 있는 최대 금액을 계산합니다. 스트레스 금리를 더했을 때 한도가 얼마나 줄어드는지와 DTI 참고값도 함께 보여 줍니다.",
  );
}

export default async function DsrPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "ko") notFound();
  setRequestLocale(locale);

  return (
    <ToolShell
      path={PATH}
      title="DSR 계산기"
      lead="대출 한도는 집값이나 내 신용만으로 정해지지 않고, 버는 돈 대비 갚는 돈의 비율인 DSR에서 한 번 더 걸러집니다. 소득과 기존 대출을 넣고 스트레스 금리(수도권·규제지역 주택담보대출은 3.0%)까지 더한 뒤 얼마까지 받을 수 있는지 확인해 보세요."
      backLabel="계산기 목록"
      related={[
        { slug: "debt-payoff-vs-investing-priority", title: "빚 갚기와 투자 중 무엇이 먼저일까" },
        { slug: "credit-score-and-loan-interest-basics", title: "신용점수와 대출 이자의 기본" },
      ]}
    >
      <DsrTool />

      <article className="mt-14 flex flex-col gap-10 text-sm leading-7 text-[var(--color-text-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">DSR은 한 줄로 이렇게 읽습니다</h2>
          <p className="mt-3">
            DSR(총부채원리금상환비율)은 가진 모든 대출의 1년치 원리금 상환액을 연 소득으로 나눈 값입니다. 금융위원회는 차주별 한도를 은행 40%, 비은행 50%로 안내하고 있습니다. 연 소득이 6,000만 원이라면 은행권 기준으로 1년에 갚는 원리금 합계가 2,400만 원(월 200만 원)을 넘지 않아야 새 대출이 나온다는 뜻입니다. 주택담보대출뿐 아니라 신용대출, 이미 갚고 있는 대출까지 모두 합산합니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">스트레스 금리가 더해지면 한도가 이만큼 줄어듭니다</h2>
          <p className="mt-3">
            스트레스 DSR은 실제 대출 금리에 가산금리(스트레스 금리)를 더해 원리금을 계산하는 제도입니다. 금융당국 안내(2026년 12월 19일 확인)에 따르면 스트레스 금리는 연 2회(6월·12월) 다시 산정하며, 2026년 7월부터 수도권·규제지역 주택담보대출에는 3.0% 이상, 그 밖의 대출에는 1.5%~3.0%가 적용됩니다. 비수도권(규제지역 밖) 주택담보대출은 산정값의 50%만 적용하는 특례가 2026년 12월 31일까지 이어지고, 2027년 이후 적용 방식은 12월 말 은행연합회 고시로 정해질 예정입니다. 실제로 내는 이자가 늘어나는 것은 아니며, 한도를 계산할 때만 쓰는 숫자입니다. 금융위원회가 2025년 7월 3단계를 안내하며 든 예시(소득 1억 원, 수도권 변동금리 주택담보대출, 30년 원리금균등, 금리 4.2%, 가산 1.5%)에서는 한도가 약 6.82억 원에서 약 5.74억 원으로 줄어듭니다. 이 계산기에서 같은 조건을 넣으면 6억 8,164만 원과 5억 7,432만 원이 나와 안내 수치와 맞고, 현재 수도권 기준인 3.0%를 더하면 같은 소득의 한도는 약 4.91억 원까지 내려갑니다.
          </p>
          <p className="mt-3">
            금리 4.2%, 만기 30년, 규제 40%로 소득별 한도를 계산하면 이렇습니다(기존 대출 없음).
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-[var(--color-surface)] text-xs text-[var(--color-text-secondary)]">
                <tr>
                  <th className="px-3 py-2 text-left font-normal">연 소득</th>
                  <th className="px-3 py-2 text-right font-normal">가산 없음</th>
                  <th className="px-3 py-2 text-right font-normal">가산 1.5%</th>
                  <th className="px-3 py-2 text-right font-normal">가산 3.0%</th>
                </tr>
              </thead>
              <tbody className="text-[var(--color-text-primary)]">
                {[
                  ["3,000만 원", "약 2.04억 원", "약 1.72억 원", "약 1.47억 원"],
                  ["5,000만 원", "약 3.41억 원", "약 2.87억 원", "약 2.46억 원"],
                  ["7,000만 원", "약 4.77억 원", "약 4.02억 원", "약 3.44억 원"],
                  ["1억 원", "약 6.82억 원", "약 5.74억 원", "약 4.91억 원"],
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
            소득이 같아도 스트레스 금리 1.5%가 붙으면 한도가 15% 안팎, 수도권·규제지역 주택담보대출의 3.0%가 붙으면 28% 안팎 줄어듭니다.{" "}
            <Link className={A} href="/ko/tools/dsr-calculator?i=10000&n=49100&k=0&r=4.2&s=3">소득 1억 원, 가산 3.0% 사례를 직접 확인하기</Link>
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">기존 대출이 있으면 한도가 훨씬 크게 줄어듭니다</h2>
          <p className="mt-3">
            소득 6,000만 원, 금리 4.2%로 주택담보대출을 받는다고 해 봅시다. 기존 대출이 없다면 한도는 가산 없이 약 4.09억 원, 스트레스 금리 1.5%를 더하면 약 3.45억 원, 수도권·규제지역 주택담보대출 기준 3.0%를 더하면 약 2.95억 원입니다. 아래 기존 대출 계산은 가산 1.5% 기준이며, 여기에 이미 신용대출 3,000만 원(연 5%, 3년 원리금균등)이 있으면 그 상환액이 연 약 1,079만 원이라 한도에서 먼저 빠지고, 새 대출은 약 1.90억 원까지로 줄어듭니다. 대출 3,000만 원이 새 주택담보대출 한도를 1억 5,000만 원 넘게 깎는 셈입니다. 짧은 만기의 대출일수록 연 상환액이 커서 한도에 미치는 영향이 큽니다. 큰 대출을 받기 전에 기존 신용대출을 먼저 정리하는 편이 유리한 이유입니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">신용대출은 한도 계산이 다릅니다</h2>
          <p className="mt-3">
            금융위원회 안내에 따르면 신용대출은 기존과 신규를 합친 잔액이 1억 원을 넘을 때 스트레스 금리를 적용하고, 만기 5년 이상 고정금리는 적용하지 않으며 만기 3~5년 고정금리는 스트레스 금리의 60%만 적용합니다. 금융위 예시(소득 1억 원, 5년 만기 만기일시상환, 금리 5.5%)에서는 한도가 약 1.6억 원에서 3단계 약 1.48억 원이 됩니다. 이 계산기의 만기일시 방식은 원금을 만기 연수로 나눈 값에 이자를 더해 연 상환액을 구하는 단순 추정입니다. 같은 조건에서 1억 5,686만 원, 가산 시 1억 4,815만 원이 나옵니다. 위 안내 수치와 같은 범위입니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">DSR과 DTI는 이렇게 다릅니다</h2>
          <dl className="mt-4 flex flex-col gap-4">
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">무엇을 더하나요?</dt>
              <dd className="mt-1">DSR은 모든 대출의 원금과 이자를 더하고, DTI는 새 주택담보대출의 원리금에 다른 대출의 이자만 더합니다. 기존 신용대출이나 자동차 할부가 있을수록 DSR이 DTI보다 높게 나옵니다.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">스트레스 금리는 어디에 쓰이나요?</dt>
              <dd className="mt-1">스트레스 금리는 DSR 계산에 쓰이며, 이 화면의 DTI 참고값에는 더하지 않습니다. DTI 규제 비율은 지역과 시기에 따라 달라 판정은 하지 않고 비율만 보여 드립니다.</dd>
            </div>
          </dl>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">자주 묻는 질문</h2>
          <dl className="mt-4 flex flex-col gap-4">
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">마이너스통장이나 카드론은 어떻게 넣나요?</dt>
              <dd className="mt-1">금융회사마다 한도 산정 방식과 만기 가정이 다릅니다. 이 계산기에서는 사용 중인 금액을 남은 원금으로, 예상 상환 기간을 남은 기간으로 넣어 대략적인 영향을 볼 수 있고, 정확한 반영은 대출 상담에서 확인하세요.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">전세자금대출도 포함되나요?</dt>
              <dd className="mt-1">이 계산기에는 별도 처리가 없습니다. 전세자금대출 같은 대출의 적용 여부와 방식은 시기와 상품에 따라 달라질 수 있으니 이용하려는 금융회사에 확인하세요.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">대출 이자 자체는 얼마나 나오나요?</dt>
              <dd className="mt-1">
                갚는 방식별 총 이자는{" "}
                <Link className={A} href="/ko/tools/loan-interest">대출 이자 계산기</Link>
                에서 비교할 수 있습니다.
              </dd>
            </div>
          </dl>
        </section>

        <p className="text-xs">
          2026년 12월 19일 확인한 금융위원회·금융당국 안내(스트레스 DSR 3단계, 수도권·규제지역 주택담보대출 가산금리 하한 3.0%, 비수도권 주택담보대출 50% 적용은 2026년 12월 31일까지)를 기준으로 한 참고용 추정입니다. 가산금리는 연 2회(6월·12월) 다시 산정되고 지역별 예외도 바뀔 수 있으며, 실제 심사는 금융회사의 소득 인정과 만기 산정 방식에 따라 달라집니다. 입력값은 브라우저 안에서만 계산되며 어디에도 전송되지 않습니다. 출처:{" "}
          <a className={A} href="https://www.fsc.go.kr/po010101/85824" target="_blank" rel="noopener noreferrer">금융위원회 스트레스 DSR 안내</a>,{" "}
          <a className={A} href="https://fsc.go.kr/no040101?cnId=2914" target="_blank" rel="noopener noreferrer">금융위원회 10.15 대책 카드뉴스</a>
        </p>
      </article>
    </ToolShell>
  );
}
