import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { SavingsInterestTool } from "@/components/tools/SavingsInterestTool";
import { ToolShell, toolMetadata } from "@/components/tools/ToolShell";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "ko" }];
}

const PATH = "/tools/savings-interest";
const TITLE = "적금 이자 계산기: 세후 만기 금액과 실제 체감 수익률";
const A = "text-[var(--color-primary)] hover:underline";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== "ko") return {};
  return toolMetadata(
    PATH,
    TITLE,
    "매달 넣는 돈, 적힌 금리, 가입 기간을 넣으면 세후 만기 금액과 이자를 계산하고, 적금 금리가 목돈 예금으로는 연 몇 %에 해당하는지 보여 줍니다. 적금을 겹쳐 넣었을 때 만기가 이어지는 모습까지 확인할 수 있습니다.",
  );
}

export default async function SavingsInterestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "ko") notFound();
  setRequestLocale(locale);

  return (
    <ToolShell
      path={PATH}
      title="적금 이자 계산기"
      lead="적금 통장에 연 5%라고 적혀 있어도 1년 뒤 받는 이자는 원금의 5%가 아닙니다. 넣은 돈마다 묶여 있는 기간이 다르기 때문입니다. 세후 만기금과 함께 같은 이자를 목돈 예금으로 받으려면 몇 %여야 하는지를 보여 드립니다."
      backLabel="계산기 목록"
      related={[
        { slug: "monthly-saving-asset-table-by-period", title: "월 저축액별·기간별 자산 표" },
        { slug: "compound-interest-and-fire-timeline", title: "복리와 FIRE 도달 시점" },
      ]}
    >
      <SavingsInterestTool />

      <article className="mt-14 flex flex-col gap-10 text-sm leading-7 text-[var(--color-text-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">흔한 오해: 연 5%면 600만 원의 5%를 번다?</h2>
          <p className="mt-3">
            월 50만 원씩 1년간 연 5% 적금에 넣는다고 해 봅시다. 넣은 돈은 600만 원이니 이자가 30만 원일 것 같지만 실제 세전 이자는 약 16.25만 원입니다. 첫 달에 넣은 50만 원은 12개월 동안 이자를 받지만 마지막 달에 넣은 50만 원은 1개월치만 받기 때문입니다. 평균으로 보면 1년 내내 묶여 있던 돈은 약 325만 원이고, 그 325만 원에 연 5%가 붙은 셈입니다.
          </p>
          <p className="mt-3">
            여기에 이자소득세 15.4%(소득세 14%, 지방소득세 1.4%)가 빠지면 손에 쥐는 이자는 약 13.7만 원입니다. 600만 원을 넣고 613.7만 원을 받는 것이므로, 목돈 예금으로 환산하면 연 2.3% 안팎에 해당합니다. 적금이 나쁘다는 뜻이 아니라, 적금의 연 금리를 예금 금리와 곧바로 비교하면 안 된다는 뜻입니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">월 50만 원, 연 5%일 때 기간별 결과</h2>
          <p className="mt-3">설명을 위해 만든 가상의 사례입니다. 이자는 단리, 세금은 15.4%로 계산했습니다.</p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-[var(--color-surface)] text-xs text-[var(--color-text-secondary)]">
                <tr>
                  <th className="px-3 py-2 text-left font-normal">가입 기간</th>
                  <th className="px-3 py-2 text-right font-normal">넣은 돈</th>
                  <th className="px-3 py-2 text-right font-normal">세전 이자</th>
                  <th className="px-3 py-2 text-right font-normal">세후 만기금</th>
                  <th className="px-3 py-2 text-right font-normal">예금 환산(세전)</th>
                </tr>
              </thead>
              <tbody className="text-[var(--color-text-primary)]">
                {[
                  ["12개월", "600만 원", "16.25만 원", "613.7만 원", "연 약 2.71%"],
                  ["24개월", "1,200만 원", "62.5만 원", "1,252.9만 원", "연 약 2.60%"],
                  ["36개월", "1,800만 원", "138.75만 원", "1,917.4만 원", "연 약 2.57%"],
                ].map((r) => (
                  <tr key={r[0]} className="border-t border-[var(--color-border)]">
                    <td className="px-3 py-2">{r[0]}</td>
                    <td className="px-3 py-2 text-right">{r[1]}</td>
                    <td className="px-3 py-2 text-right">{r[2]}</td>
                    <td className="px-3 py-2 text-right">{r[3]}</td>
                    <td className="px-3 py-2 text-right">{r[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3">
            기간이 길어져도 환산 금리는 적힌 금리의 절반을 약간 넘는 수준에서 수렴합니다. 반대로 이자 총액은 기간이 길수록 크게 늘어납니다. 12개월에서 24개월이 되면 넣은 돈은 2배인데 이자는 약 3.8배가 됩니다. 두 번째 해의 돈이 첫 해의 돈보다 오래 묶이기 때문입니다.{" "}
            <Link className={A} href="/ko/tools/savings-interest?s=50&r=5&n=24&t=0">
              24개월로 직접 계산해 보기
            </Link>
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">월 400만 원을 넣어도 이자는 월 7만 원대</h2>
          <p className="mt-3">
            월급의 상당 부분을 모으는 사람이라면 금액이 커질수록 환산 금리의 차이가 더 크게 와닿습니다. 월 400만 원을 연 4% 적금에 12개월 넣으면 넣은 돈은 1,600만 원이 아니라 4,800만 원이고, 세전 이자는 104만 원, 세후 약 88만 원입니다. 만기에는 약 4,888만 원이 됩니다. 연 4%니까 192만 원을 받을 것 같지만 실제로는 그 절반 남짓입니다.
          </p>
          <p className="mt-3">
            그렇다고 적금 금리만 볼 것은 아닙니다. 월 400만 원을 꾸준히 모으는 일 자체의 효과가 이자보다 훨씬 큽니다. 이런 속도로 자산이 쌓이는 과정은{" "}
            <Link className={A} href="/ko/blog/monthly-400-saving-milestone-ladder-1eok-to-10eok">
              월 400만 원 저축으로 1억에서 10억까지 가는 단계
            </Link>
            에서 정리했습니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">적금 vs 투자, 이럴 때 적금이 맞습니다</h2>
          <p className="mt-3">
            위 계산기 아래쪽에는 같은 돈을 연 같은 수익률로 월 복리 투자했을 때의 금액을 함께 보여 줍니다. 숫자만 보면 투자가 더 커 보이지만 그 수익률은 가정일 뿐이고 적금은 원금이 지켜진다는 점이 다릅니다. 1~3년 안에 쓸 돈, 비상금, 전세 보증금처럼 줄어들면 곤란한 돈은 적금이 맞고, 10년 이상 두어도 되는 돈은 투자를 따로 고려하는 식으로 나누는 것이 일반적입니다.
          </p>
          <p className="mt-3">
            적은 금액으로 시작하는 방법은{" "}
            <Link className={A} href="/ko/blog/monthly-20man-won-investing-start-kakao-chat">
              월 20만 원으로 투자를 시작한 이야기
            </Link>
            와{" "}
            <Link className={A} href="/ko/guides/small-amount-investing-getting-started">
              소액 투자 시작 가이드
            </Link>
            에서 볼 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">자주 묻는 질문</h2>
          <dl className="mt-4 flex flex-col gap-4">
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">우대금리가 붙으면 어떻게 넣나요?</dt>
              <dd className="mt-1">우대 조건을 모두 채웠을 때의 최종 금리를 &quot;통장에 적힌 연 금리&quot;에 넣으세요. 조건을 일부만 채울 가능성이 있다면 기본 금리와 최종 금리로 두 번 계산해 범위를 보는 편이 안전합니다.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">세금이 없는 적금은 어떻게 계산하나요?</dt>
              <dd className="mt-1">이자 세금에서 &quot;비과세&quot;를 고르면 세금 0%로 계산합니다. 세금우대나 감면 대상이라면 &quot;직접 입력&quot;에 적용 세율을 넣으세요.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">자유적립식이나 중도 해지는 반영되나요?</dt>
              <dd className="mt-1">반영하지 않았습니다. 매달 같은 금액을 넣는 정기적금이 기준이며, 중도 해지 이율과 납입 시점이 달라지는 자유적립식은 은행이 안내하는 값과 차이가 날 수 있습니다.</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--color-text-primary)]">복리 계산기와는 무엇이 다른가요?</dt>
              <dd className="mt-1">
                적금은 이자가 단리로 붙고 투자는 수익이 다시 투자되는 복리로 불어난다고 가정하는 점이 다릅니다. 같은 조건에서 장기 시뮬레이션을 하고 싶다면{" "}
                <Link className={A} href="/ko/tools/compound-interest">복리 계산기</Link>
                를 함께 써 보세요.
              </dd>
            </div>
          </dl>
        </section>

        <p className="text-xs">
          정기적금(매달 같은 금액을 월초에 넣는 단리) 기준의 계산입니다. 은행이 고지하는 금액은 이자 계산 일수와 원 단위 반올림 때문에 조금 다를 수 있습니다. 입력값은 브라우저 안에서만 계산되며 어디에도 전송되지 않습니다. 투자 수익률은 가정이며 결과를 보장하지 않습니다.
        </p>
      </article>
    </ToolShell>
  );
}
