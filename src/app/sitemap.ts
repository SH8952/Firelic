import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getGuides, getGuideSlugs, getYearEndGuides } from "@/lib/guides";
import { getPublishedBlogPosts } from "@/lib/blog";
import { FIRE_TYPES } from "@/lib/fireTypes";
import { REFERENCE_TABLES } from "@/lib/referenceTables";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";

const STATIC_PATHS = ["", "/about", "/privacy-policy", "/terms", "/affiliate-disclosure", "/contact", "/guides", "/faq", "/calculators", ...FIRE_TYPES.map((t) => `/calculators/${t}`), ...REFERENCE_TABLES.map((t) => `/reference/${t}`)];

// 언어별 대체 주소(hreflang)를 사이트맵에도 함께 제공한다(페이지 <head>의 hreflang과 동일한 내용).
function languageMap(path: string, locales: readonly string[]): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = `${SITE_URL}/${l}${path}`;
  return languages;
}

// 블로그 예약 공개 글이 날짜에 맞춰 사이트맵에 들어가도록 1시간마다 갱신한다.
export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  // lastmod는 빌드 시각이 아니라 실제 콘텐츠 날짜를 쓴다(2026-10-23).
  // 글이 늘어나면 바뀌는 홈·가이드 목록은 가장 최근 가이드 날짜, 그 외 고정 페이지는 생략.
  const newest = routing.locales
    .flatMap((l) => getGuides(l))
    .map((g) => g.updatedAt ?? g.publishedAt)
    .sort()
    .pop();

  for (const locale of routing.locales) {
    for (const path of STATIC_PATHS) {
      const dynamicPage = path === "" || path === "/guides";
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        ...(dynamicPage && newest ? { lastModified: new Date(newest) } : {}),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.6,
        alternates: { languages: languageMap(path, routing.locales) },
      });
    }
    for (const guide of getGuides(locale)) {
      const available = routing.locales.filter((l) => getGuideSlugs(l).includes(guide.slug));
      entries.push({
        url: `${SITE_URL}/${locale}/guides/${guide.slug}`,
        lastModified: new Date(guide.updatedAt ?? guide.publishedAt),
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: { languages: languageMap(`/guides/${guide.slug}`, available) },
      });
    }
  }

  // 연말정산 섹션(한국어 전용): 언어 대체 주소 없이 ko만 등록한다.
  const yearEnd = getYearEndGuides("ko");
  if (yearEnd.length > 0) {
    const newestYearEnd = yearEnd.map((g) => g.updatedAt ?? g.publishedAt).sort().pop();
    entries.push({
      url: `${SITE_URL}/ko/year-end-tax`,
      ...(newestYearEnd ? { lastModified: new Date(newestYearEnd) } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: { languages: { ko: `${SITE_URL}/ko/year-end-tax` } },
    });
    entries.push({
      url: `${SITE_URL}/ko/year-end-tax/calculator`,
      lastModified: new Date("2026-10-24"),
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: { languages: { ko: `${SITE_URL}/ko/year-end-tax/calculator` } },
    });
  }

  // 블로그(한국어 전용): 공개된 글만 등록한다.
  const blogPosts = getPublishedBlogPosts("ko");
  if (blogPosts.length > 0) {
    const newestBlog = blogPosts.map((p) => p.updatedAt ?? p.publishedAt).sort().pop();
    entries.push({
      url: `${SITE_URL}/ko/blog`,
      ...(newestBlog ? { lastModified: new Date(newestBlog) } : {}),
      changeFrequency: "weekly",
      priority: 0.7,
      alternates: { languages: { ko: `${SITE_URL}/ko/blog` } },
    });
    for (const post of blogPosts) {
      entries.push({
        url: `${SITE_URL}/ko/blog/${post.slug}`,
        lastModified: new Date(post.updatedAt ?? post.publishedAt),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: { languages: { ko: `${SITE_URL}/ko/blog/${post.slug}` } },
      });
    }
  }

  // 재무 계산 도구(한국어 전용): 도구 9종(목록은 /calculators). 새 도구는 공개일을 lastModified 로 쓴다.
  const KO_TOOL_PATHS: [string, string][] = [
    ["/tools/emergency-fund", "2026-11-23"],
    ["/tools/monthly-saving-goal", "2026-11-23"],
    ["/tools/compound-interest", "2026-11-23"],
    ["/tools/severance-pay", "2026-11-23"],
    ["/tools/loan-interest", "2026-12-07"],
    ["/tools/savings-interest", "2026-12-07"],
    ["/tools/dividend-income", "2026-12-07"],
    ["/tools/dsr-calculator", "2026-12-08"],
    ["/tools/net-salary", "2026-12-08"],
  ];
  for (const [path, lastmod] of KO_TOOL_PATHS) {
    entries.push({
      url: `${SITE_URL}/ko${path}`,
      lastModified: new Date(lastmod),
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: { languages: { ko: `${SITE_URL}/ko${path}` } },
    });
  }

  return entries;
}
