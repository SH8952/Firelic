import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ko", "ja", "es"],
  defaultLocale: "en",
  localePrefix: "always",
  // HTTP Link 헤더의 hreflang 자동 출력을 끈다. 한국어 전용 페이지가 존재하지 않는
  // en/ja/es·x-default 주소를 구글에 알려 404가 계속 늘었다. hreflang은 페이지 HTML
  // (src/lib/seo.ts languageAlternates)과 사이트맵이 이미 정확히 출력한다.
  alternateLinks: false,
});
