"use client";

import { Fragment } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Globe, Rss } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { VisitorCounter } from "@/components/VisitorCounter";
import { DevViewportToggle } from "@/components/dev-viewport-toggle";
import { ShareButton } from "@/components/share-button";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";

// 2026-12-01 푸터를 ExifLens(exifnd.com)와 같은 2단 형식으로 맞춤: 1열 = 저작권 · 방문자 카운터(+개발자 전용 전환 버튼),
// 2열 = 언어 링크(지구본 + 점 구분) · 메뉴 링크. 언어 전환 드롭다운은 JS 클릭이라 검색엔진이 따라갈 수 없어
// 각 언어 홈으로 가는 일반 <a> 링크를 둔다(모든 언어 홈은 항상 존재, 현재 언어는 제외).
const FOOTER_LANGUAGES = [
  { code: "ko", label: "한국어" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "es", label: "Español" },
] as const;

export function SiteFooter() {
  const t = useTranslations("nav");
  const calcT = useTranslations("calculator");
  const locale = useLocale();
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const year = new Date().getFullYear();
  // About/Guides/FAQ live only in SiteHeader (top nav); the footer carries
  // just the legal/policy links, matching ExifLens/FlyDroneMap (2026-11-07).
  const links: Array<{ href: string; label: string }> = [
    { href: "/privacy-policy", label: t("privacy") },
    { href: "/terms", label: t("terms") },
    { href: "/affiliate-disclosure", label: t("affiliateDisclosure") },
    { href: "/contact", label: t("contact") },
  ];

  const otherLanguages = FOOTER_LANGUAGES.filter((l) => l.code !== locale);

  return (
    <footer className="border-t border-[var(--color-border)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 text-sm text-[var(--color-text-secondary)]">
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <p>
            © {year} FIRE Calculator. {t("rights")}
          </p>
          <div className="flex items-center gap-3">
            <VisitorCounter />
            {/* 개발자 전용(npm run dev 에서만 표시): PC/모바일 화면 전환 */}
            <DevViewportToggle />
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--color-border)]/60 pt-4 sm:flex-row">
          <nav aria-label={t("languages")} className="flex items-center gap-2 text-xs">
            <Globe className="size-3.5" aria-hidden="true" />
            {otherLanguages.map((l, idx) => (
              <Fragment key={l.code}>
                {idx > 0 ? <span aria-hidden="true">·</span> : null}
                <a
                  href={`/${l.code}`}
                  lang={l.code}
                  hrefLang={l.code}
                  className="hover:text-[var(--color-primary)]"
                >
                  {l.label}
                </a>
              </Fragment>
            ))}
          </nav>
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-[var(--color-primary)]">
                {l.label}
              </Link>
            ))}
            {isHomePage ? (
              <ShareButton
                title={calcT("title")}
                text={calcT("subtitle")}
                url={`${SITE_URL}/${locale}`}
                variant="ghost"
                menuPlacement="top"
              />
            ) : null}
            <a
              href="/rss.xml"
              aria-label="RSS feed"
              title="RSS feed"
              className="hover:text-[var(--color-primary)]"
            >
              <Rss className="size-4" />
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
