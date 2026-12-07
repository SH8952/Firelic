import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { LoanInterestTool } from "@/components/tools/LoanInterestTool";
import { ToolShell, toolMetadata } from "@/components/tools/ToolShell";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "ko" }];
}

const PATH = "/tools/loan-interest";
const TITLE = "대출 이자 계산기: 상환 방식 비교와 추가 상환 효과";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "ko") return {};
  return toolMetadata(
    PATH,
    TITLE,
    "원금, 연 이자율, 기간만 넣으면 원리금균등·원금균등·만기일시의 총 이자와 월 상환액을 한 화면에서 비교하고, 매달 더 갚았을 때 줄어드는 기간과 이자, 같은 돈을 투자했을 때와의 차이까지 보여 줍니다.",
  );
}

export default async function LoanInterestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "ko") notFound();
  setRequestLocale(locale);

  return (
    <ToolShell
      path={PATH}
      title="대출 이자 계산기"
      lead="빌린 돈에 이자가 얼마 붙는지는 이율만으로 정해지지 않고 갚는 방식에 따라 달라집니다. 같은 조건을 세 가지 방식으로 나란히 놓고, 여유 돈이 생겼을 때 더 갚는 쪽과 투자하는 쪽 중 어느 쪽이 나은지까지 확인할 수 있습니다."
      backLabel="계산기 목록"
      related={[
        { slug: "debt-payoff-vs-investing-priority", title: "빚 갚기와 투자 중 무엇이 먼저일까" },
        { slug: "credit-score-and-loan-interest-basics", title: "신용점수와 대출 이자의 기본" },
      ]}
    >
      <LoanInterestTool />

      <article className="mt-14 flex flex-col gap-10 text-sm leading-7 text-[var(--color-text-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">5,000만 원을 연 5%로 10년 빌리면</h2>
          <p className="mt-3">
            설명을 위해 만든 가상의 사례입니다. 5,000만 원을 연 5%, 10년 만기로 빌릴 때 갚는 방식에 따라 이렇게 갈립니다.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="bg-[var(--color-surface)] text-xs text-[var(--color-text-secondary)]">
                <tr>
                  <th className="px-3 py-2 text-left font-normal">방식</th>
                  <th className="px-3 py-2 text-right font-normal">월 상환액</th>
                  <th className="px-3 py-2 text-right font-normal">총 이자</th>
                </tr>
              </thead>
              <tbody className="text-[var(--color-text-primary)]">
                <tr className="border-t border-[var(--color-border)]">
                  <td className="px-3 py-2">원리금균등</td>
                  <td className="px-3 py-2 text-right">매달 약 53.0만 원</td>
                  <td className="px-3 py-2 text-right">약 1,364만 원</td>
                </tr>
                <tr className="border-t border-[var(--color-border)]">
                  <td className="px-3 py-2">원금균등</td>
                  <td className="px-3 py-2 text-right">첫 달 62.5만 원 → 마지막 41.8만 원</td>
                  <td className="px-3 py-2 text-right">약 1,260만 원</td>
                </tr>
                <tr className="border-t border-[var(--color-border)]">
                  <td className="px-3 py-2">만기일시</td>
                  <td className="px-3 py-2 text-right">평소 20.8만 원, 만기 5,020.8만 원</td>
                  <td className="px-3 py-2 text-right">2,500만 원</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3">
            이자만 놓고 보면 원금균등이 가장 적고 만기일시가 가장 많습니다. 하지만 월 부담은 반대로 움직입니다. 원금균등은 첫 달이 원리금균등보다 약 9.5만 원 더 무거운 대신 갈수록 가벼워지고, 만기일시는 평소 부담이 가장 작지만 만기에 큰돈이 한꺼번에 나갑니다. 가장 이자가 적은 방식이 곧 가장 좋은 방식은 아닙니다. 매달 낼 수 있는 금액이 그 방식의 첫 달을 버티는지부터 확인하세요.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">매달 20만 원을 더 갚으면</h2>
          <p className="mt-3">
            같은 사례(원리금균등)에서 약정 상환액과 별개로 매달 20만 원을 더 갚으면 대출이 120개월이 아니라 81개월 만에 끝납니다. 39개월, 3년 3개월이 빨라지고 이자는 약 465만 원이 줄어듭니다. 전체 이자 1,364만 원의 3분의 1 남짓입니다. 이 20만 원은 연 5% 이자를 매년 확실하게 주는 상품과 같은 일을 한 셈입니다. 이자 소득세가 붙지 않는다는 점까지 고려하면 같은 5%라도 예금 이자보다 실속이 큽니다.
          </p>
          <p className="mt-3">
            <Link className="text-[var(--color-primary)] hover:underline" href="/ko/tools/loan-interest?p=5000&r=5&y=10&m=0&x=20&e=7">
              이 사례를 계산기에 불러오기 →
            </Link>
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">더 갚을까, 투자할까: 수익률이 갈림길</h2>
          <p className="mt-3">
            위 사례에서 매달 20만 원을 (가) 더 갚고 대출이 끝난 뒤 갚던 돈 전체(약 73만 원)를 투자하는 경우와, (나) 약정대로 갚으면서 20만 원을 처음부터 투자하는 경우를 10년 뒤 자산으로 비교하면 승부는 투자 수익률이 정합니다. 연 3%면 (가) 약 2,988만 원 대 (나) 약 2,795만 원으로 더 갚는 쪽이 앞서고, 연 5%에서는 3,086만 원 대 3,106만 원으로 사실상 비깁니다. 연 7%면 (가) 3,188만 원 대 (나) 3,462만 원으로 투자 쪽이 앞섭니다. 갈림길은 대출 이율 근처입니다.
          </p>
          <p className="mt-3">
            다만 대출 이율은 확정이고 투자 수익률은 가정이라는 점이 다릅니다. 같은 7%라도 시장이 흔들리는 해에는 마이너스일 수 있고, 갚는 쪽은 어떤 해에도 연 5%가 보장됩니다. 대출 이율이 높을수록(예: 연 8% 이상) 갚는 쪽이 유리한 구간이 넓어지는 이유입니다. 두 선택을 실제 사례로 비교한 글은 <Link className="text-[var(--color-primary)] hover:underline" href="/ko/blog/loan-3-9-percent-repay-or-invest-same-500-two-people">연 3.9% 대출, 같은 월 500만 원을 갚을까 투자할까</Link>와 <Link className="text-[var(--color-primary)] hover:underline" href="/ko/blog/repayment-order-gift-2000-three-loans">대출이 세 개일 때 어떤 순서로 갚을까</Link>에서 볼 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">자주 묻는 질문</h2>
          <dl className="mt-3 flex flex-col gap-4">
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">400만 원을 연 19.19%로 1년 빌리면 이자가 얼마인가요?</dt>
              <dd className="mt-1">
                만기일시라면 400만 원 × 19.19% = 76.76만 원이고, 매달 이자만 낼 경우 월 약 6.4만 원입니다. 매달 원금도 함께 갚는 원리금균등은 이자 합계가 약 42.8만 원으로 줄어듭니다. 원금이 매달 줄어들기 때문입니다.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">500만 원에 연 5%면 한 해 이자는요?</dt>
              <dd className="mt-1">만기일시 기준으로 500만 원 × 5% = 연 25만 원, 한 달에 약 2.1만 원입니다. 원금을 나눠 갚는 방식이면 이보다 적습니다.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">중도상환수수료는 반영되나요?</dt>
              <dd className="mt-1">반영하지 않았습니다. 중도상환수수료는 대출 상품과 시기에 따라 다르므로, 추가 상환을 하기 전에 약정서의 수수료와 면제 조건을 확인하세요. 수수료가 있으면 줄어드는 이자에서 그만큼 빼고 생각해야 합니다.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">변동금리 대출에도 쓸 수 있나요?</dt>
              <dd className="mt-1">입력한 이율이 끝까지 유지된다고 가정합니다. 변동금리라면 현재 이율로 계산한 값은 참고용이며, 금리가 바뀔 때 이율만 바꿔 다시 계산해 보는 방식으로 활용하세요.</dd>
            </div>
          </dl>
        </section>

        <p className="text-xs">
          월 단위 이자, 월말 상환 가정입니다. 은행이 고지하는 금액은 원 단위 반올림과 일수 계산 때문에 조금 다를 수 있습니다. 입력값은 브라우저 안에서만 계산되며 어디에도 전송되지 않습니다. 투자 수익률은 가정이며 결과를 보장하지 않습니다.
        </p>
      </article>
    </ToolShell>
  );
}
