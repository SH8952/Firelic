## 2026-12-24 — 방문자 카운터를 "하루 1방문자" 기준으로 변경 (ExifLens 방식 이식, 로컬 확인 대기)
- 배경: 푸터 Today가 페이지 로드 횟수(새로고침·페이지 이동마다 +1)라 실제 방문자 수로 읽히지 않음. ExifLens 12/24 변경과 동일하게 적용.
- 변경: 페이지를 열 때는 숫자만 읽고(GET, 증가 없음), 첫 사람 행동(클릭·터치·키·스크롤·마우스 이동) 때 POST로 집계. 같은 브라우저는 KST 하루 1회만 집계(`v_seen` 쿠키, 자정 만료). 기존 누적(Total)은 유지, 새 기준은 12/25(KST)부터 비교.
- 봇 보강: 페이지가 30초 보이는데 행동이 없으면 봇 카운터에만 +1(사람 수 미포함). 알려진 봇 UA·관리자 쿠키·로컬은 기존대로 미집계. POST는 same-origin만 허용.
- 파일: `src/app/api/visitor-count/route.ts`, `src/lib/visitor-counter.ts`(KST 헬퍼 추가), `src/components/VisitorCounter.tsx`.
- 검증: tsc·eslint 통과. 로컬은 집계 제외라 푸터 표시만 확인 가능.
- 백업: `_backups/visitor-counter-daily_20261224_142918`.

## 2026-12-22 — 봇 카운터를 서버 집계로 전환(ExifLens·FlyDroneMap 방식 이식) + googleother 보강
- 배경: 푸터 봇 수는 페이지 JS를 실행하는 봇만 잡아 대부분의 봇 방문이 빠졌다. ExifLens(12/19)·FlyDroneMap(12/21)에서 검증된 서버 측 집계를 firelic에 적용(사용자 승인). 12/20 Vercel 기준 봇 요청 약 559건/일, Redis 추가 명령은 최대 하루 약 1,100개 예상.
- 변경: `src/lib/bot-detect.ts` 신설(공용 판별 정규식, googleother·seranking·exauser 등 포함), `src/lib/visitor-counter.ts`에 `recordBotPageHit()` 추가, `src/middleware.ts`에 봇 분기(언어 접두사 페이지·정적 파일 제외, 로컬 제외, `event.waitUntil`) + matcher 봇 항목 추가(ko|en|ja|es), `src/app/api/visitor-count/route.ts`는 정규식을 공용 파일로 옮기고 봇의 중복 증가를 제거.
- 검증: `tsc --noEmit` 오류 0, 봇/사람 UA 샘플로 판별 정규식과 matcher 정규식 일치 확인(DaumApps 사용자는 봇 아님). 클라우드 환경이라 `next dev` 실행은 불가했으므로 localhost 화면 확인은 사용자 몫.
- 주의: matcher의 봇 이름 목록은 `bot-detect.ts`와 수동으로 맞춰야 함. 언어 추가 시 middleware.ts의 (ko|en|ja|es) 위치와 `LOCALE_PAGE_PATH`도 함께 수정. 작업 폴더의 `.gitignore` 변경은 사용자 것이라 이번 커밋에 포함하지 않음.
- 롤백: `git revert <이번 커밋>`. 백업: `_backups/botcounter_*_사전`.

## 2026-12-19 (추가149) — 연말정산 대학생 자녀 교육비·예체능 학원비 안내, 월급 실수령액 보육수당 비과세 입력 추가

- 근거: 국세청 2026 귀속 연말정산 보도자료(2026.12.16) — 대학생 등록금 1인당 900만 원 한도 15%(자녀 소득요건 폐지), 9세 미만·초2 이하 예체능 학원비 교육비 공제 추가, 보육수당 비과세 자녀 1인당 월 20만 원.
- 연말정산 계산기: "대학생 자녀 수"·"대학생 자녀 교육비(등록금)" 입력 추가(수×900만 원 한도, 15%), 예체능 학원비는 기존 "자녀 교육비(300만 원 한도)"에 포함하도록 안내, 맞벌이 배분 비교에도 반영. yearEndTax.ts 입력은 선택값이라 기존 호출·공유 링크에 영향 없음.
- 월급 실수령액: "6세 이하 자녀"·"월 보육수당" 입력 추가(자녀 수×20만 원까지 비과세, 식대 비과세와 합산, 4대보험·소득세 기준에서 제외).
- 검증: tsc·eslint(신규 오류 없음), 로직 스크립트(1,200만 원 입력→공제 135만 원, 대학생 수 0이면 0), localhost 3페이지 200 및 신규 입력 칸 렌더링 확인.
- 부작용: 기본값 0이라 기존 결과 변화 없음. 롤백: `git revert`. 백업: `_backups/pre-edu-childcare_20261219_144311`.

## 2026-12-19 (추가148) — 자녀세액공제 연령 기준을 2026년분(9세 이상)으로 정정

- 배경: 소득세법 개정(법률 제21548호)으로 자녀세액공제 연령이 8세→13세 이상으로 단계 상향(2026년분 9세, 2027년 10세, 2028년 11세, 2029년 12세, 2030년분부터 13세, 2017년생 제외). 국세청 2026.12.16 보도자료로 확인(`claude/firelic-official-source-verification-2-2026-12-19.md`).
- 변경: 월급 실수령액 자녀 칸 라벨을 "9~20세"(2027 요율 선택 시 "10~20세")로 바꾸고 안내 문구 추가, 연말정산 계산기 자녀세액공제 안내 문구 정정, 가이드 `year-end-tax-settlement-basics`의 "8세 이상" 문구와 updatedAt 갱신, payroll.ts 주석 정정. 계산 로직 변경 없음.
- 검증: tsc 통과, eslint는 기존과 동일(YearEndTaxCalculator의 기존 `<a>` 경고 외 신규 없음), localhost 3페이지 200 및 신규 문구 확인.
- 부작용: 없음(문구만). 롤백: `git revert`. 백업: `_backups/pre-child-age_20261219_142918`.

## 2026-12-19 (추가147) — 공식 자료 대조 결과 반영: DSR 스트레스 금리 3.0%, 고배당 분리과세 안내, 월급 실수령액 2027년 요율

- 배경: 요율·기준을 공식 자료(금융위·국세청·복지부·국민연금공단)와 대조해 불일치를 확인(`claude/firelic-official-source-verification-2026-12-19.md`).
- DSR 계산기: 스트레스 금리 선택지에 "3.0% (수도권·규제지역 주담대)" 추가(기존 s=0/1/2 공유 링크 번호 유지, 신규 s=3), 주택담보대출 기본값 3.0%·신용대출 기본값 1.5%, 한도 비교표 4단계, 안내 문구·예시표(가산 3.0% 열)·각주·출처를 2026-12-19 기준으로 갱신(비수도권 주담대 50% 특례 2026-12-31까지 명시).
- 배당금 계산기 페이지: 고배당기업 분리과세(14/20/25/30%, 신청서 필수, 2,000만 원 판단 제외, 2027.5~2030.5 신고) 문단과 국세청 출처 추가. 계산 로직 변경 없음.
- 월급 실수령액: 요율 연도 선택(2026/2027) 추가, 2027-01-01 이후 접속 시 2027년 자동 선택(국민연금 근로자 5%, 건강보험 3.595% 동결, 장기요양 건보료의 13.90%, 고용보험 0.9% 유지·미확인 표기). 연말정산 계산(yearEndTax)은 2026 귀속 그대로 변경 없음.
- 검증: tsc·eslint 통과, localhost 3페이지 200 및 신규 문구·표(4.91억 등) 렌더링 확인, 예시표 수치 재계산 일치.
- 부작용: 기존 공유 링크 `s=2`는 1.5% 유지. 롤백: `git revert`.
- 백업: `_backups/pre-official-verify_20261219_134956`.

## 2026-12-18 (추가146) — 크롤링됨-미색인 가이드 4편에 관련 글·도구 내부 링크 보강

- 배경: GSC 크롤링됨-미색인 콘텐츠 후보 4편을 점검한 결과 기술 결함은 없었고(200·자기 canonical·index,follow), ja·en 가이드는 내부 링크가 0개, ko 25배 글은 가이드 링크 1개뿐이었음.
- 변경(mdx 4개): ko `fire-number-25x-rule-explained`(관련 가이드 3 + 배당금 계산기), ja `purpose-and-mental-health-after-fire`(관련 가이드 4), en `sequence-of-returns-risk`(관련 가이드 4), ko `salary-account-split-system`(다음 단계에 월급 실수령액·비상금·적금 이자 계산기 링크). 각 파일 `updatedAt`을 2026-12-18로 갱신. 코드·계산 로직 변경 없음.
- 검증: 링크 대상 15개 모두 localhost에서 200, 4편 모두 200 렌더링, en 새 단락 노출 확인.
- 부작용: 없음(본문 단락 추가만). 롤백: `git revert`.
- 백업: `_backups/pre-guide-links_20261218_165731`.

## 2026-12-08 (추가145) — 연말정산 환급 계산기의 4대보험 추정을 2026년 요율로 갱신

- 배경: 추가144에서 2026년 요율을 정리하다 `yearEndTax.ts`의 `estimateInsurance`가 이전 요율(국민연금 4.5%·상한 637만 원, 건강·장기요양 약 3.95%)을 쓰는 것을 발견. 사용자가 갱신을 요청.
- 변경(`src/lib/yearEndTax.ts`): 국민연금 4.75%(기준소득월액 1~6월 40만~637만, 7~12월 41만~659만 원), 건강보험 3.595%, 장기요양(건강보험료의 13.14%), 고용보험 0.9%로 교체. 월급 실수령액 계산기(`payroll.ts`)와 같은 요율이며 주석에 "요율이 바뀌면 두 곳을 함께 수정"을 명시. 4대보험료를 직접 입력한 경우는 영향 없음(비워 둘 때의 추정값만 변경).
- 영향: 총급여 5,000만 원 기준 추정 보험료 약 467.5만 → 485.9만 원(+약 18만 원). 소득공제가 늘어 결정세액이 소폭 줄어듦(수만 원 단위). 다른 코드·안내 글에 이 함수 결과를 고정 수치로 적은 곳은 없음.
- 검증: 파이썬 재계산과 일치(3,000/5,000/8,000/1.2억 원 총급여), tsc·eslint 0 오류, localhost에서 연말정산 페이지·계산기 200.
- 부작용: 비워 둔 4대보험 추정값과 그에 따른 환급 추정액이 소폭 달라짐. 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/firelic_backup_20261208_050115_year-end-insurance`.

## 2026-12-08 (추가144) — 재무 도구 이식 5순위(마지막): 월급 실수령액 계산기(`/ko/tools/net-salary`) 신설

- 배경: 이식 계획 5순위로 5종 완료. 요율은 연도별 상수 파일(`PAYROLL_RATES`, 기준일 2026-12-08)로 분리해 매년 값만 갱신하면 되게 함. 근거: 2026년 국민연금 보험료율 9.5%(근로자 4.75%), 기준소득월액 상한 659만·하한 41만 원(2026.7~2027.6, 보건복지부 확정 보도 기사 2건), 건강보험료율 7.19%(근로자 3.595%), 장기요양 소득 대비 0.9448%(건강보험료의 13.14%), 고용보험 근로자 0.9%. 요율 근거는 민간 사이트·보도이며 공식 고시 원문은 직접 확인하지 못해 화면과 본문에 "기준일·근사값"으로 표기.
- 신규: `src/lib/payroll.ts`(4대보험·소득세 계산, FIRE 도달 개월 계산. 소득세는 기존 `yearEndTax.ts`의 근로소득공제·세율·근로소득세액공제를 재사용해 연 결정세액을 12로 나눈 근사), `src/components/tools/NetSalaryTool.tsx`(연봉/월급 입력, 급여명세서 표, 월급 구성 막대, 연봉 ±500·+1,000 비교, 저축률별 FIRE 도달 기간), `src/app/[locale]/tools/net-salary/page.tsx`(연봉별 실수령표, 5,000만 원 명세서 해설, 저축률별 FIRE 기간표, 질문 3개).
- 수정: 도구 목록(`tools/page.tsx`, `calculators/page.tsx`) 항목 추가·허브 설명 9종, 사이트맵, 홈 도구 카드 문구.
- 검증: 파이썬으로 소득세·보험료를 별도 재구현해 연봉 3,000/6,000/1억 케이스 일치(실수령 2,253,610 / 4,200,750 / 7,740,850원). 일반적으로 알려진 연봉별 실수령 수준과도 부합. tsc·eslint 0 오류, localhost 200.
- 참고(미수정): 기존 `yearEndTax.ts`의 `estimateInsurance`는 국민연금 4.5%·상한 637만 원 등 이전 요율을 쓰고 있어 연말정산 추정의 4대보험 소득공제가 소폭 과소 추정됨. 별도 작업으로 갱신 검토 필요.
- 부작용: 없음(기존 계산 로직 변경 없음). 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/firelic_backup_20261208_045443_finance-tools-5`.

## 2026-12-08 (추가143) — 재무 도구 이식 4순위: DSR 계산기(`/ko/tools/dsr-calculator`) 신설

- 배경: 추가142에 이어 이식 계획 4순위. 규제 수치를 먼저 확인한 뒤 작성. 금융위원회 카드뉴스(2025-05-21: DSR 은행 40%·비은행 50%, 스트레스 DSR 3단계 2025-07 시행 가산금리 1.5%·지방 주담대 0.75%, 신용대출 1억 초과 시 적용·만기별 반영 비율)를 근거로 사용. 법령 원문·마이너스통장·카드론 처리는 확인하지 못해 화면과 본문에 "참고용 추정·기준일·출처"를 표기.
- 신규: `src/lib/dsr.ts`(연 원리금 산정, 최대 신규 대출 역산, DSR·DTI 비율, UI와 분리), `src/components/tools/DsrTool.tsx`(소득·신규 대출 입력, 규제 비율과 스트레스 금리 선택, 규제선이 있는 DSR 게이지, 최대 한도, 가산별 한도 비교, 기존 대출 최대 3건, DTI 참고값), `src/app/[locale]/tools/dsr-calculator/page.tsx`(소득별 한도표, 기존 대출 영향 사례, 신용대출, DSR vs DTI, 질문 3개, 출처 링크).
- 수정: 도구 목록(`tools/page.tsx`, `calculators/page.tsx`) 항목 추가·허브 설명 8종, 사이트맵(lastmod 2026-12-08), 홈 도구 카드 문구.
- 검증: 금융위 공식 예시와 대조(소득 1억·4.2%·30년 한도 6.82억→5.74억, 신용 5.5%·5년 만기일시 1.6억→1.48억)가 계산기 결과 6억 8,164만→5억 7,432만, 1억 5,686만→1억 4,815만과 일치. 본문 표는 파이썬 재계산값.
- 부작용: 없음. 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/firelic_backup_20261208_024008_finance-tools-4`.

## 2026-12-07 (추가142) — 재무 도구 이식 3순위: 배당금 계산기(`/ko/tools/dividend-income`) 신설

- 배경: 추가141에 이어 이식 계획 3순위. lifehub 코드는 복사하지 않고 처음부터 작성. 앞선 두 도구와 달리 양방향(목표 월 배당 → 필요 원금 / 가진 원금 → 월 배당) 탭, 필요 원금 막대 사다리, 수익률별 비교표, 종합과세 2,000만 원 게이지, 재투자 도달 기간을 구성하고 본문은 질문·답변 형식.
- 신규: `src/lib/dividendIncome.ts`(필요 원금·세후 배당·종합과세 비율·재투자 도달 개월 계산, UI와 분리), `src/components/tools/DividendIncomeTool.tsx`, `src/app/[locale]/tools/dividend-income/page.tsx`(월 50/100/200만 원 × 연 3%·4% 표, 수익률·세금·재투자 질문 5개).
- 과세 문구: 원천징수 15.4%와 금융소득종합과세 기준 2,000만 원은 일반 원칙으로 서술. 2026년 신설 고배당 기업 분리과세는 요건·세율을 공식 원문으로 확인하지 못해 수치 없이 "국세청 안내에서 확인"으로만 언급(세율 14/20/25/30% 등 세부 수치는 본문에 쓰지 않음).
- 수정: 도구 목록(`tools/page.tsx`, `calculators/page.tsx`) 항목 추가·허브 설명 7종, 사이트맵(lastmod 2026-12-07), 홈 도구 카드 문구.
- 검증: 파이썬 재계산과 TS 결과 일치(연 4% 세후 월 100만 → 3억 5,461만, 연 3% 4억 7,281만, 월 50 1억 7,730만, 월 200 7억 922만, 재투자 247개월/시작 5,000만 200개월).
- 부작용: 없음. 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/firelic_backup_20261207_155204_finance-tools-3`.

## 2026-12-07 (추가141) — 재무 도구 이식 2순위: 적금 이자 계산기(`/ko/tools/savings-interest`) 신설

- 배경: 추가140에 이어 이식 계획 2순위. lifehub 코드는 복사하지 않고 처음부터 작성했고, 입력 방식·핵심 시각화·본문 구조를 대출 이자 계산기와 다르게 구성(월 단위 타일 선택, 표시 금리→예금 환산 금리→세후 3단 비교, 만기 사다리, 오해 바로잡기형 본문).
- 신규: `src/lib/savingsInterest.ts`(정기적금 단리 이자·세금·예금 환산 금리·만기 사다리 계산, UI와 분리), `src/components/tools/SavingsInterestTool.tsx`(가입 기간 타일·세금 선택, 금리 3단 막대, 만기금 구성 막대, 같은 돈 복리 투자 비교와 복리 계산기 연결, 적금 최대 3개 겹침 타임라인과 월 최대 동시 납입액), `src/app/[locale]/tools/savings-interest/page.tsx`(월 50만 원 연 5% 12/24/36개월 표, 월 400만 원 연 4% 사례, 적금 vs 투자, 자주 묻는 질문, 블로그·가이드 연결).
- 수정: 도구 목록(`tools/page.tsx`, `calculators/page.tsx`) 항목 추가·허브 설명 6종, 사이트맵(lastmod 2026-12-07), 홈 도구 카드 문구.
- 검증: 파이썬 재계산과 TS 함수 결과 대조(월 50만 연 5% 12개월 세전 16.25·세후 13.7475·만기 613.7475, 환산 연 2.708%/세후 2.291%, 월 400만 연 4% 12개월 만기 4,887.98, 사다리 합계). tsc·eslint 0 오류. localhost(3039)에서 신규 페이지·공유 파라미터·대출 이자·계산기 목록·홈 200, 허브는 308(슬래시 리다이렉트, 기존 동작), 신규 페이지 서버 렌더에 계산 결과 포함.
- 부작용: 없음(기존 도구·계산 로직 변경 없음). 개발 서버 캐시 폴더 삭제가 막혀 `.next/dev/cache`를 이름만 바꿔 우회(.next는 git 제외). 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/firelic_backup_20261207_154020_finance-tools-2`.

## 2026-12-07 (추가140) — 재무 도구 이식 1순위: 대출 이자 계산기(`/ko/tools/loan-interest`) 신설

- 배경: lifehub 재테크 도구 중 firelic에 맞는 5종(대출 이자·적금 이자·배당금·DSR·월급 실수령액)을 firelic 맥락으로 새로 설계해 순차 공개하기로 함(설계안: 프로젝트 문서 `firelic-finance-tools-port-plan-2026-12-07`). 코드는 lifehub에서 복사하지 않고 처음부터 작성. 이번 항목은 1순위.
- 신규: `src/lib/loanInterest.ts`(상환 스케줄·추가 상환·갚을까 투자할까 비교 계산, UI와 분리), `src/components/tools/LoanInterestTool.tsx`(문장형 입력, 상환 방식 3종 나란히 비교, 연도별 원금·이자 막대와 원금 역전 표식, 추가 상환 효과, 갚기 vs 투자 비교, 접이식 연도표), `src/app/[locale]/tools/loan-interest/page.tsx`(사례 풀이형 본문: 5,000만 원 연 5% 10년 사례, 추가 상환 20만 원, 수익률별 갈림길, 검색에서 자주 나오는 질문, 블로그·가이드 연결).
- 수정: 도구 목록(`tools/page.tsx`, `calculators/page.tsx`)에 항목 추가·허브 제목과 설명을 5종으로, 사이트맵에 신규 주소(lastmod 2026-12-07), 홈 도구 카드 문구.
- 검증: 본문 수치는 별도 파이썬 계산과 TS 함수 결과를 대조(원리금균등 월 53.03만·총이자 1,363.93만, 원금균등 1,260.42만, 만기일시 2,500만, 추가 상환 81개월·이자 465.15만 절감, 투자 비교 3%/5%/7% 값), 이율 0%·1년 만기 경계 확인. tsc·eslint(변경 파일) 0 오류. localhost(포트 3039)에서 신규 페이지·공유 링크 파라미터·허브·계산기 목록·복리 계산기·홈 모두 200이고 신규 페이지 서버 렌더에 계산 결과 포함.
- 부작용: 없음(기존 도구·계산 로직 변경 없음). 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/firelic_backup_20261207_152710_finance-tools-1`.

## 2026-12-01 (추가139) — 블로그 15편 도식 추가 + 표 스타일 개선(앞으로의 새 글에도 적용)

- 배경: 공개된 블로그 글이 텍스트·단순한 표 중심이라 밋밋하다는 지적. 도식과 보기 좋은 표로 집중도를 높이고, 이후 발행하는 글에도 같은 기준을 적용하기로 함(기억 규칙 저장).
- 도식: 15편 모두 1~3개(기존 5편의 1개 포함, 총 32개). 막대·흐름·계단·타임라인·비교·구성비 6종을 글마다 다르게 사용. 도식 속 숫자는 같은 글 본문 표의 값만 사용하고, 본문 문장·숫자는 변경 없음.
- 표 스타일(`src/app/[locale]/blog/[slug]/page.tsx`, `src/lib/blog.ts`): 머리글 배경과 굵은 아래 선, 홀짝 줄 구분, 숫자 폭 고정, 둥근 테두리. 표를 가로 스크롤 상자로 감싸 넓은 화면에서는 본문 폭 전체로 고르게 펼쳐지고(쏠림 없음), 좁은 화면에서는 상자 안에서만 스크롤. 16자 이하의 짧은 칸은 공백을 줄바꿈 없는 공백으로 바꿔 "1억/8,000만/원"처럼 중간에서 끊기지 않게 하고(rehype 플러그인, 새 글에도 자동 적용), 긴 문장 칸은 단어 단위로 자연스럽게 줄바꿈. 가이드 페이지는 영향 없음.
- 검증: tsc·eslint 0 오류, localhost에서 블로그 15편 모두 200·도식(figure) 렌더 확인, 표 스타일 CSS 생성 확인.
- 부작용: 이미 공개된 3편(11/26·11/28·12/01)도 도식과 표 모양이 바뀜(문장·숫자 불변). 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/blog-visual_*`(글 원본·CHANGELOG·페이지 원본).

## 2026-12-01 (추가138) — 애드센스 승인 준비: 한국어 블로그 15편 보강 + 출처 없는 가이드 6편 출처 추가 + 소개 페이지 운영 원칙 보강

- 배경: 블로그 15편 중 14편이 2,000자 미만(중앙값 약 1,340자)이었고, 한국어 가이드 6편에는 외부 출처가 없었음. 공통 작업방 점검 문서를 참고해 전용 방에서 판단하여 진행.
- 블로그 15편(`content/blog/ko`): 모두 공백 제외 2,500자 이상으로 보강(전 1,149~2,012자 → 후 2,501~2,685자). 추가한 숫자는 사이트 계산 로직(월복리·월말 납입, FIRE 목표 = 연 지출 ÷ 인출률)과 같은 식으로 파이썬에서 다시 계산해 검증. 글마다 표·시나리오 비교·점검표·체크리스트 등 구성을 다르게 했고, 가상 사례 표기 규칙 유지. 아직 공개되지 않은 글로의 링크 0건, 끝의 안내 문구는 글 맨 끝으로 정리. 실손 관련 글은 금융위 시행 내용(11/23 시행, 계약전환 할인 3년 50%, 신청 기한 2027-05-22)을 보도 기준으로 반영.
- 가이드 6편(`content/guides/ko`): 퇴직금 표(국가법령정보센터 근로자퇴직급여 보장법·근로기준법), 비상금 목표표·월급 통장 쪼개기(금융소비자 포털 파인), 시작 자산별 도달 기간표·월 저축액별 자산표·필요 월 저축액표(Investor.gov 복리 계산기·복리 설명)에 `참고 자료` 구간 추가. 링크는 모두 열어 응답과 페이지 제목을 확인한 것만 사용. updatedAt 2026-12-01.
- 소개 페이지(한국어, `src/content/policies/ko.ts`): "블로그 글을 쓰는 원칙", "글을 고치고 갱신하는 기준" 두 구간 추가(개인정보 없이 운영 원칙만). 갱신일 2026-12-01.
- 색인 오류: 사이트 쪽 추가 수정 없음(추가137의 Link 헤더 수정이 원인 차단 완료, 남은 수치는 구글 재크롤 대기).
- 검증: tsc·eslint 0 오류, localhost에서 블로그 15편·가이드 3편·소개·블로그 목록 모두 200, 소개 페이지 신규 구간 표시, 가이드 출처 링크 출력 확인.
- 부작용: 없음(본문·문구 추가 위주, 코드 로직 변경 없음). 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/adsense-prep_20261201_063240`.

## 2026-12-01 — 개발자 전용 모바일(DEV) 전환 버튼 + 푸터를 ExifLens 형식(2단·언어 링크)으로 통일
- 요청: exiflens에 만든 로컬 전용 PC/모바일 전환 버튼을 firelic에도 적용, 푸터는 exifnd.com과 같은 형식으로.
- 변경 1 — 개발자 전용 버튼(`src/components/dev-viewport-toggle.tsx` 신규): 푸터 방문자 카운터 오른쪽 `모바일 (DEV)`. 누르면 현재 주소를 갤럭시 S24 울트라 크기(412×915) iframe 으로 열어 실제 모바일 폭의 반응형 규칙을 확인, `PC (Esc)`/Esc 로 복귀. `NODE_ENV !== "development"` 면 null 이라 배포본에는 버튼·코드가 없음(배포 빌드 정적 파일에서 해당 문자열 0건 확인). iframe 안에서는 버튼 숨김. 색상은 firelic 의 `--color-*` 변수 방식으로 맞춤.
- 변경 2 — 푸터 형식 통일(`SiteFooter.tsx`): 1열 = 저작권·방문자 카운터(+DEV 버튼), 2열 = 언어 링크(지구본 아이콘, 현재 언어 제외, 일반 `<a href="/언어">`)·메뉴 링크. 언어 링크는 크롤러가 다른 언어 홈으로 갈 수 있게 하는 링크이며 모든 언어 홈은 항상 존재. 메뉴 링크 구성·홈 전용 공유 버튼·RSS는 기존 그대로.
- 문구: `messages/{ko,en,ja,es}.json 의 nav` 에 `languages`(언어 링크 영역 접근성 라벨) 1줄 추가.
- 검증(클라우드): tsc·eslint 0 오류, 배포 빌드·`next start` 에서 푸터 언어 링크 정상·DEV 버튼 없음, 개발 모드(Playwright)에서 버튼 표시·iframe 폭 412·iframe 안 버튼 숨김·Esc 복귀·페이지 오류 0.
- 부작용: 푸터가 한 줄에서 두 줄로 바뀜(높이 약간 증가). 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/dev-viewport-footer_20261201_043123`.

## 2026-11-30 (추가137) — 한국어 전용 페이지 404 증가 원인(HTTP Link 헤더 hreflang) 차단

- 배경: 서치 콘솔(11-27 업데이트) 404가 25→32건으로 계속 증가. 대상은 한국어 전용 페이지의 en/ja/es·언어 없는 주소. 페이지 HTML의 hreflang은 추가67(10-24)에서 ko만 출력하도록 고쳤으나, next-intl 미들웨어가 HTTP 응답 헤더 `Link: rel="alternate"`로 en·ja·es·x-default 주소를 자동 출력하고 있어 구글이 존재하지 않는 주소를 계속 발견.
- 변경: `src/i18n/routing.ts`에 `alternateLinks: false` 추가(헤더 hreflang만 끔). 페이지 HTML의 hreflang(`languageAlternates`)과 사이트맵은 그대로.
- 검증(localhost:3111): 한국어 전용 페이지 3곳 `Link` 헤더 0건·HTML hreflang ko만, 4개 언어 페이지는 HTML hreflang en·ko·ja·es 유지, `/`→/en, `/guides/…`→/en/… 리디렉션 정상, 타입체크 통과.
- 영향: x-default는 헤더로만 출력되던 것이라 사라짐(리디렉션 주소를 가리키던 값이라 손실 미미).
- 백업: `_backups/firelic-alternatelinks_*`. 기존 404는 구글 재크롤링 후 감소 예상(다음 업데이트에서 확인).

## 2026-11-26 (추가136) — 서치 콘솔 기반 순위 개선 3차(일본어·스페인어 한 번에): 유형별 계산기 보강 + 가이드 제목·설명 개선

- 배경: 한국어(추가134)·영어(추가135) 푸시 완료 후 나머지 두 언어를 한 번에 진행. 사용자 지침: 언어마다 틀이 같아 보이지 않도록 형태·위치를 다르게, 각 언어다운 표현으로.
- 일본어(엔화 기준): 코스트 FIRE=30세 vs 45세 비교 카드(계산기 바로 아래), 바리스타 FIRE=목표액 손계산 번호 목록 4단계(왼쪽 칸 공식 아래), 린 FIRE=지출 10% 절감 서술 2문단(FAQ 뒤), 팻 FIRE=지출별 목표 자산 표(두 칸 블록 뒤).
- 스페인어(유로 기준): 코스트 FIRE=단계별 계산 번호 목록(왼쪽 칸), 바리스타 FIRE=일 부분 근로 유무 서술 예시(계산기 바로 아래), 린 FIRE=월 지출별 목표 표(두 칸 블록 뒤), 팻 FIRE=인출률 4% vs 3.5% 비교 카드(FAQ 뒤).
- 4개 언어를 합치면 같은 유형의 보강 형태·위치가 언어마다 모두 다름(예: 코스트 FIRE = ko 표·상단, en 서술·중간, ja 비교 카드·상단, es 번호 목록·왼쪽 칸). 숫자는 모두 사이트 공식으로 직접 계산(가정 명시), 새 외부 사실 없음.
- 코드 변경 없음(`FireTypesExtra` 재사용), `messages/ja.json`·`messages/es.json`만 추가.
- 가이드 제목·설명 개선(본문 불변, updatedAt 2026-11-26): 일본어 6편, 스페인어 7편(6편 + 노출이 있던 insurance-products-savings-vs-protection). 제목 중복 0.
- 검증: tsc 통과. 클라우드 운영 빌드+`next start`로 4개 언어 × 계산기 4종 = 16개 페이지 200·블록 위치/형태 확인, 일본어·스페인어 가이드 제목 반영 확인.
- 롤백: `messages/ja.json`·`messages/es.json`의 `FireTypesExtra` 삭제 또는 `git revert`. 백업: `_backups/firelic_backup_20261125_234513_순위개선_ja_es_사전`.
- 남은 작업: 4주 후 서치 콘솔에서 계산기·가이드 노출/순위/CTR 비교.

## 2026-11-26 (추가135) — 서치 콘솔 기반 순위 개선 2차(영어): 유형별 계산기 보강 + 가이드 6편 제목·설명 개선

- 배경: 한국어 1차(추가134, 푸시·배포 확인 완료)에 이어 영어. 사용자 지침: 한국어와 똑같이 하면 또 같은 틀이 되므로 형태·위치를 다르게, 번역투가 아닌 영어다운 표현으로.
- 계산기 4종(영어): 한국어와 다른 배치. 코스트 FIRE=35세와 45세를 비교한 서술형 예시(두 칸 블록 뒤), 바리스타 FIRE=파트타임 소득별 목표 포트폴리오 표(FAQ 뒤), 린 FIRE=린 예산 vs 일반 예산 비교 카드(계산기 바로 아래), 팻 FIRE="목표를 확정하기 전 점검" 번호 목록 4단계(왼쪽 칸 공식 아래). 숫자는 사이트 공식으로 직접 계산(가정 명시: 4% 인출률, 팻 FIRE는 실효세율 15%), 새 외부 사실 없음.
- 코드 변경 없음(한국어 때 만든 `FireTypesExtra` 렌더링 재사용). `messages/en.json`에 `FireTypesExtra` 추가.
- 가이드 6편(영어) 제목·설명 개선(본문 불변, updatedAt 2026-11-26): how-inflation-affects-your-fire-number, part-time-consulting-in-retirement, dollar-cost-averaging-for-fire, germany-etf-savings-plan-fire, purpose-and-mental-health-after-fire, dealing-with-market-crashes-after-fire. 제목 중복 0, 설명 150~162자.
- 검증: tsc 통과. 클라우드 운영 빌드+`next start`로 영어 계산기 4종 200·블록 위치/형태 확인(표 1·번호 목록 1), 일본어·한국어 화면 변화 없음, 가이드 제목 반영 확인.
- 남은 작업: 일본어, 스페인어 계산기 보강(언어별로 다른 형태·위치), 효과는 서치 콘솔에서 4주 후 비교.
- 롤백: `messages/en.json`의 `FireTypesExtra` 삭제 또는 `git revert`. 백업: `_backups/firelic_backup_20261125_234153_순위개선_영어_사전`.

## 2026-11-26 (추가134) — 서치 콘솔 기반 순위 개선 1차(한국어): 유형별 계산기 보강 + 가이드 6편 제목·설명 개선

- 배경: 최근 28일 서치 콘솔에서 코스트·바리스타·린·팻 FIRE 계산기 페이지가 노출은 많지만 순위 34~75위였고, 일부 가이드는 5~10위인데 클릭이 없었음. 사용자 지침: "같은 틀 대량 생산" 느낌이 나지 않도록 모든 것을 서로 다르게.
- 계산기 4종(한국어만): 형태와 위치를 유형마다 다르게 둔 보강 블록 1개씩 추가. 코스트 FIRE=나이별 목표 금액 표(계산기 바로 아래), 바리스타 FIRE=일반 FIRE와 비교 카드 2개(두 칸 블록 뒤), 린 FIRE=번호 목록 4단계(왼쪽 칸 공식 아래), 팻 FIRE=서술형 2문단(FAQ 뒤). 글 길이·말투도 다르게 작성. 숫자는 모두 이 사이트의 공식으로 직접 계산(가정 명시, 새 외부 사실 없음).
- 코드: `src/app/[locale]/calculators/[type]/page.tsx`에 선택적 보강 블록 렌더링 추가(번역은 서버 전용 네임스페이스 `FireTypesExtra`, 브라우저 전달 없음, 번역이 없는 언어에서는 아무것도 그리지 않음 → en/ja/es 화면 변화 없음). 번역: `messages/ko.json`에 `FireTypesExtra` 추가.
- 가이드 6편(한국어) 제목·설명 개선(본문 불변, updatedAt 2026-11-26): how-inflation-affects-your-fire-number, part-time-consulting-in-retirement, dollar-cost-averaging-for-fire, germany-etf-savings-plan-fire, purpose-and-mental-health-after-fire, dealing-with-market-crashes-after-fire. 제목 형태를 질문형·정리형·장면형 등으로 섞고 중복 0건.
- 검증: tsc 통과. 클라우드에서 운영 빌드 후 `next start`로 한국어 계산기 4종 200·보강 블록 위치/형태 확인(표 1·번호 목록 1·위치 4가지), 영어 코스트 FIRE 페이지에는 표 없음(변화 없음), 구조화 데이터 6개 유지, 가이드 6편 `<title>` 변경 확인.
- 남은 작업: 영어·일본어·스페인어 계산기 보강(언어별로 다른 형태·위치·표현), 계산기 외 후보(연말정산 계산기·`/es` 보험 가이드 등), 효과는 서치 콘솔에서 4주 후 비교.
- 롤백: `git revert`(또는 `messages/ko.json`의 `FireTypesExtra` 삭제만으로 보강 블록 제거). 백업: `_backups/firelic_backup_20261125_233527_순위개선_사전`.

## 2026-11-26 (추가133) — 블로그 첫 글 상단 안내 문구 정리

- 내용: 첫 글(대출 3.9% 도윤·서연) 상단의 "먼저 밝혀 둡니다…" 안내를 "이 글은 비슷한 고민을 하시는 분들의 사례를 모아 가상의 인물로 구성했으며 대출 조건도 예시"라는 취지로 교체. 다른 14편에는 같은 문구가 없음을 grep으로 확인.
- 운영 원칙: 앞으로 블로그 글에 "먼저 밝혀 둡니다", "먼저 알려 드립니다" 류의 도입 문구는 쓰지 않음(가상 사례 안내가 이미 있어 불필요).
- 백업: `_backups/firelic-blog-notice_*`.

## 2026-11-25 (추가132) — 독일 ETF 저축플랜 가이드 숫자 정정

- 내용: 월 800유로·초기 1만 유로·실질 연 6%(월 복리, 월말 납입) 가정의 "20년 뒤 약 37만 유로"를 검산한 결과 약 40.3만 유로여서 "약 40만 유로"로 정정(27년 차 약 69.6만 유로는 기존 "약 70만 유로"와 일치). ko 가이드는 막대 도식 값(37→40)과 "마지막 절반은 후반 7년" 문장(→ 나머지 약 30만 유로)도 함께 수정. en/ja/es의 같은 문장도 동일하게 정정하고 updatedAt을 2026-11-25로 갱신.
- 백업: `_backups/firelic-germany-fix_*`.

## 2026-11-25 (추가131) — 블로그 예약 발행 10편 추가(12/08~12/29, 화·목·토)

- 배경: 서치어드바이저 검색어 30개에서 남은 주제를 취합해 첫 5편 뒤로 이어지는 글 10편을 예약 등록. 파일만 추가했고 코드 변경은 없음(예약 공개 로직은 추가130 그대로).
- 일정: 12/08(화) first-gen-silson-insurance-policy-reading-order · 12/10(목) later-gen-silson-reenrollment-year-calculator · 12/12(토) find-all-my-insurance-naebohum-chajajum-checklist · 12/15(화) insurance-premium-how-much-income-three-step-budget · 12/17(목) nisa-meaning-japan-account-korean-resident · 12/19(토) 500man-won-10-percent-30-percent-how-much-calculation-note · 12/22(화) barista-fire-two-paths-full-vs-part-time-years · 12/24(목) emergency-fund-first-then-small-investing-monthly-plan · 12/26(토) germany-sparplan-800-euro-broker-checklist · 12/29(화) monthly-400-saving-milestone-ladder-1eok-to-10eok.
- 형식: 증권 읽는 순서 / 재가입 시점 계산표 / 체크리스트 / 3단계 예산 사다리 / 용어 풀이 / 계산 노트 / 시나리오 비교 / 메모 / 쪽지 / 이정표 사다리로 글마다 다르게 구성.
- 조사: 실손보험(금융위원회 보도자료 2026.5.6·2025.4.1, 민간 글은 공식 자료와 맞는 부분만 사용, 세대별 자기부담률·재가입 기준 시점처럼 민간 글끼리 충돌한 항목은 쓰지 않음), 내보험찾아줌(정책브리핑 출처 복지로 뉴스 2024.6.21), 적정 보험료 비율(출처와 한계를 함께 서술), 일본 NISA(금융청 NISAを知る). 일본 iDeCo는 공식 페이지를 읽지 못해(robots 오류) 글에서 제외.
- 숫자: 월 복리·FIRE 계산기 로직으로 계산(표 값 검산 후 독일 원금 합계, 비상금 개월 수, 400만 원 이정표 개월 수 수정). 링크의 가이드 slug와 글 간 링크는 존재 여부를 스크립트로 검증.
- 메모: 기존 가이드 germany-etf-savings-plan-fire의 "20년 뒤 약 37만 유로"는 월 복리 계산(약 40.3만 유로)과 다름 — 별도 점검 필요.
- 검증: 15편 전부 개발 서버에서 200, `BLOG_HIDE_FUTURE=1`에서 목록 정상. 백업: `_backups/firelic-blog2_20261125_105104`.

## 2026-11-25 (추가130) — 블로그 신설(한국어 전용, 가상 사례형, 예약 공개) + 첫 글 5편

- 배경: 승인 보강을 위해 "검색어 기반 롱테일 제목 + 가상 인물의 상황으로 풀어 쓴 글" 섹션을 추가. 서치어드바이저 검색어 30개를 기존 가이드와 짝지어(빚 갚기 1,385회 노출 등) 주제를 정했다. 같은 틀·대량 생산 느낌을 피하려고 글마다 형식을 다르게(두 사람 비교표 / 가계부 기록 / 카톡 대화 / 질문과 답 / 하루 시간순 기록) 구성.
- 코드: `src/lib/blog.ts`(글 읽기·예약 공개 판정, 한국 날짜 기준), `src/app/[locale]/blog/page.tsx`(목록), `src/app/[locale]/blog/[slug]/page.tsx`(상세, 구조화 데이터·이어 읽을 가이드), `SiteHeader.tsx`(가이드 ↔ 연말정산 사이 "블로그" 메뉴, ko에서만), `messages/ko.json`(nav.blog), `src/app/sitemap.ts`(공개된 글만 등록, revalidate 3600).
- 예약 공개: 글 파일의 publishedAt(YYYY-MM-DD) 이후에만 목록·상세·사이트맵에 노출. 공개 전 상세 주소는 404. 페이지는 1시간마다 재생성(ISR). 개발 서버는 미리보기를 위해 모두 보이고, `BLOG_HIDE_FUTURE=1`을 주면 운영과 같은 동작을 확인할 수 있다.
- 첫 글 5편(`content/blog/ko/`): 11/26(목) loan-3-9-percent-repay-or-invest-same-500-two-people, 11/28(토) monthly-500-saving-couple-ledger-5-10-years, 12/01(화) monthly-20man-won-investing-start-kakao-chat, 12/03(목) monthly-150-for-life-needed-principal-qna, 12/05(토) repayment-order-gift-2000-three-loans. 숫자는 모두 월 복리 계산(`futureValue`와 같은 방식)과 FIRE 계산기 로직으로 검증했고, 인물·대출 조건은 가상임을 글에 밝힘.
- 검증: tsc·eslint 통과, 개발 서버에서 목록·상세 5편 200, `/en/blog` 404, `BLOG_HIDE_FUTURE=1`에서 목록 비어 있음·상세 404·사이트맵 미포함 확인. (운영 빌드는 이 VM에서 .next 삭제 권한/용량 문제로 실행하지 못해 Vercel 빌드 결과로 확인 필요)
- 운영 규칙: 화·목·토 주 3편. 다음 글은 같은 방식으로 파일만 추가(publishedAt을 화/목/토로). 실손보험 1·2세대 만료 글은 제도 수치 확인 후 작성 예정.
- 백업: `_backups/firelic-blog_20261125_102131`.

## 2026-11-25 (추가129) — Vercel CPU 다이어트: 미들웨어 적용 범위 축소
- 배경: Observability 분석에서 ExifLens·FlyDroneMap은 11/13 슬림화 후 미들웨어 CPU가 하루 약 45초 → 10~12초로 줄었으나 firelic은 하루 약 11~24초로 줄지 않음(11/23·24 오히려 상승). firelic만 모든 페이지 요청에서 미들웨어가 실행되고 있었음.
- 변경: `src/middleware.ts` matcher를 ExifLens/FlyDroneMap과 같은 방식으로 변경 — 언어 접두사 없는 주소는 항상 실행, 접두사 주소(/ko/…)는 geo-country 쿠키가 없고 봇 UA가 아닌 방문자에게만 실행, `?dev=` 주소는 항상 실행. 동작 로직(쿠키 심기)은 그대로.
- 검증(클라우드 빌드 + `next start`): `/` → `/en` 이동 정상, `/ko` 첫 방문자(국가 헤더) geo-country 쿠키 설정, 쿠키 보유 재방문자·Googlebot은 미들웨어 건너뜀, 빌드 matcher 3개 항목 확인.
- 롤백: matcher를 `["/((?!api|trpc|_next|_vercel|.*\\..*).*)"]` 한 줄로.
- 백업: `_backups/cpu-diet_20261125_080424`. (작업 전부터 있던 `.gitignore` 변경은 이번 커밋에 포함하지 않음)

## 2026-11-24 (추가128) — 승인 보강 4종: 계산기 값 채움 링크, 자체 계산 자료 5편, 제도 수치 심화, 신뢰 신호 점검

- 1) 값이 채워진 계산기 링크: 가이드 약 35편의 사례 문장에 `/ko?cur=KRW&ca=…`(FIRE 계산기), `/ko/year-end-tax/calculator?preset=…`, 도구 4종 링크를 글마다 위치·문구·형태(인라인, 목록, 문답, 관련 도구 줄)를 달리해 연결. 계산기 결과는 사이트 계산식을 그대로 옮긴 스크립트로 검산해 본문에 적고, 연 단위 근사(글)와 월 복리(계산기)의 반 년 안팎 차이는 해당 글에 이유를 명시.
- 코드: 복리·저축 목표·비상금·퇴직금 도구가 주소 파라미터로 입력값을 채움(`CompoundTool`, `SavingGoalTool`, `EmergencyFundTool`, `SeveranceTool`). 파라미터가 없으면 기존 동작 그대로. 범위 검증은 `parseBoundedNumber` 등 기존 공통 함수 사용. tsc·eslint 통과.
- 2) 자체 계산 자료 5편(한국어 전용 신규 가이드): monthly-saving-asset-table-by-period, fire-years-by-starting-assets-table, required-monthly-saving-by-goal-and-period, severance-pay-table-by-tenure-and-wage, emergency-fund-target-table-by-job-and-risk. 표는 사이트 계산식으로 산출, 각 글 끝에 계산 방법·검산·한계를 글마다 다른 형식으로 기술. 기존 글 10편에서 이 자료로 연결.
- 3) 제도 수치 심화(출처 확인 후): 국민연금(2026년 보험료율 9.5%·소득대체율 43%·연금액 2.1% 인상·기준소득월액 659만/41만·크레딧, 직장/지역 보험료 비교표), 건강보험(2026·2027 요율 7.19% 동결·점수당 211.5원, 직장 시절 본인 부담 표), ISA(2026년 10월 보도 기준 개편 현황, 분리과세 9%→지방세 포함 9.9% 표기), 4% 룰(자산 배수×수익률별 소진 시점 표), 수익률 순서 위험(같은 수익률·다른 순서 30년 인출 비교). ISA는 국회 심사 결과 미확인이라 날짜를 밝혀 서술.
- 4) 신뢰 신호 점검: 소개 페이지에 운영자·제작 방식·계산 방식·정정 안내가 이미 있어 변경 없음. 가이드 75편이 모두 3,800자 이상이라 병합·보강 대상 없음. 새로 추가한 출처에 맞춰 3개 글의 확인 시점 문구 갱신.
- 검증: localhost 한국어 가이드 75편 모두 200, 도구·계산기 주소 파라미터 페이지 6종 200, 신규 5편 표 렌더·사이트맵 포함 확인. 백업 `_backups/firelic-boost_20261124_080156`.

## 2026-11-24 (추가127) — 한국어 가이드 품질 점검(링크·중복·숫자 검산)과 수정

- 점검: 한국어 가이드 70편의 내부 링크(깨진 링크 0건), 3개 글 이상에 반복되는 문장, 소제목 반복, 날짜·빈 절·줄바꿈, 저축률별 도달 기간(연 5%·인출률 4%) 재계산(81건 일치), 25배 목표 자산 표기 검산, 이동한 절의 "앞의 표/앞의 예시" 참조 위치를 확인.
- 수정: 부업 글의 도달 기간 수치 정정(약 22.8년 → 약 23.3년, 사이트 공통 계산식 기준), 복리 글의 "16년을 조금 넘는" → "약 16년 안팎"(계산값 15.7년), 소액 투자 글의 새 절을 참조 표 뒤로 이동(표보다 앞에 있던 "앞의 표" 문제), 참고 자료 머리말("제도와 수치는 바뀔 수 있으니…") 11회 반복을 4종으로, 연말정산 환급 계산기 안내 문장 6회 반복을 5종으로 분산.
- 확인만 한 것: 계산 방식 두 종류(비율 기준 도달 기간은 연 복리, 월 적립 평가액은 월 복리)가 글마다 일관됨.
- 검증: localhost 한국어 가이드 70편 모두 200 응답.

## 2026-11-24 (추가126) — 한국어 가이드 새 절 위치·형태 분산(23편) + 남은 가이드 18편 보강

- 기존 새 절 23편(2~4차): 모두 글 끝("참고 자료" 앞)에 몰려 있던 것을 각 글의 관련 절 바로 뒤로 이동. 표 위주였던 10편은 서술형·목록으로 바꿔 표 비중을 낮추고(표 15편 → 7편), 일부 소제목도 바꿈.
- 남은 가이드 18편 보강: what-is-fire, build-emergency-fund-before-fire, compound-interest-and-fire-timeline, asset-allocation-by-fire-stage, debt-payoff-vs-investing-priority, how-inflation-affects-your-fire-number, real-estate-vs-index-funds-for-fire, withdrawal-strategies-bucket-method, emergency-fund-then-what-money-waterfall, side-hustles-to-accelerate-fire, minimum-wage-job-fast-wealth-building, diversified-investing-on-average-salary, dealing-with-market-crashes-after-fire, small-amount-investing-getting-started, canada-rrsp-tfsa-fire-strategy, japan-nisa-ideco-fire-strategy, germany-etf-savings-plan-fire, australia-superannuation-fire-strategy.
- 형태·위치: 질문·답, 번호 달력, 글머리표 점검 질문, 단계 목록, 서술 사례, 숫자 환산 서술 등 18편 모두 표 없이 작성. 위치는 글마다 다른 절 앞(글 끝 아님). 숫자는 해당 글 본문의 수치와 단순 계산만 사용하고 새 외부 사실은 넣지 않음(해외 4편은 글 안 예시 수치를 환산).
- 제외: 표·절이 이미 풍부한 연말정산·보험·부부·차량 계열 12편과 연표 중심의 fire-movement-history-and-origins, stocks-vs-savings 비교 글.
- 검증: localhost 한국어 가이드 70편 전부 200 응답. 새 절을 가진 한국어 가이드 누적 53편.

## 2026-11-24 (추가125) — 한국어 가이드 12편 보강(새 절 추가) + 예시 금액 오류 수정

- 대상(표 없이 서술 위주이던 글 중심): index-fund-investing-for-fire, insurance-products-savings-vs-protection, fire-vs-traditional-retirement, dollar-cost-averaging-for-fire, coast-lean-fat-fire-explained, korea-irp-pension-account-fire, capital-gains-tax-comparison-countries, purpose-and-mental-health-after-fire, estate-planning-basics-for-fire, employer-retirement-match-optimization, part-time-consulting-in-retirement, common-fire-mistakes-to-avoid.
- 내용: 글마다 형태와 위치를 다르게 한 새 절 1개씩. 서술형 6편(인덱스펀드 보수 20년 비교, 적립 vs 일시 투자, 월 저축별 유형 도달 시간, 환급 후 실제 부담, 월 100만 원에 필요한 시간, 생활비 10% 오차), 번호 목록 1편(설계사 질문 6가지), 글머리표 2편(시간 배분 예시, 생애 사건별 서류 점검), 표 3편(인출률별 목표 자산, 세율별 목표 자산, 매칭 공식별 금액). 위치는 글 끝이 아니라 관련 절 바로 뒤로 분산하고 소제목 말투도 질문형·명사형·상황 제시형으로 섞음. 숫자는 계산으로 검산한 설명용 가정이며 새 외부 사실은 넣지 않음.
- 오류 수정: fire-vs-traditional-retirement 본문의 "연 지출 4,800만 원 → 1억 2천만 원 / 1억 3,700만 원"을 "약 12억 원 / 약 13억 7,000만 원"으로 정정(4,800만 ÷ 4% = 12억).
- 검증: localhost 12편 모두 200, 표 렌더 확인. 새 절을 가진 한국어 가이드는 누적 35편.
- 참고: 개발 서버 캐시가 삭제 불가여서 이전 `.next`를 `_backups/next_cache_old_*`로 옮겨 새로 빌드함(커밋 대상 아님).

## 2026-11-24 (추가124) — 짧은 페이지에서도 푸터를 화면 하단에 고정

- 배경: 소개 등 내용이 짧은 페이지에서 푸터가 본문 바로 아래에 떠 있었음.
- 변경: `src/app/[locale]/layout.tsx` — body를 `flex min-h-screen flex-col`로, 본문(children)을 `flex-1` 래퍼로 감싸 푸터가 항상 화면 맨 아래(내용이 길면 그 뒤)에 위치. 모든 언어·페이지 공통.
- 검증: localhost ko/about·ko/terms·ko·en/about 200, 구조 반영 확인, tsc 통과. 백업 `_backups/firelic-stickyfooter_*`.

## 2026-11-24 (추가123) — 홈 계산기 한국어 기본값을 원화(KRW)로 변경

- 배경: 한국어 홈 계산기가 USD·30세·$1,500 월 저축 기본값으로 시작해 한국 방문자에게 낯선 첫 화면이었음.
- 변경: `src/components/FireCalculator.tsx` — 언어가 ko일 때만 통화 KRW, 현재 자산 65,000,000원 · 월 저축 2,000,000원 · 연 지출 52,000,000원으로 시작(시나리오 B 월 저축은 슬라이더 단위에 맞춰 1,100,000원). en/ja/es는 기존 USD 기본값 그대로. 공유 링크의 `cur` 값은 그대로 우선 적용되고, `cur`가 없으면 해당 언어 기본 통화를 사용.
- 검증: localhost `/ko` 첫 화면에 ₩65,000,000·FIRE 목표 ₩1,529,411,765 표시, `/en` 은 $50,000·$1,176,471 그대로, 공유 링크(`?cur=USD`) 200, tsc·eslint 통과. 백업 `_backups/firelic-krwdefault_*`.

## 2026-11-24 (추가122) — 한국어 소개 페이지 개편(운영자 Moneykeeper, AI 사용 공개)

- 배경: 소개 페이지가 550자 수준으로 운영 주체·제작 방식·계산 근거가 없었음. 운영자가 금융 전문가가 아니고 글을 AI의 도움으로 작성한다는 사실을 그대로 밝히는 투명형으로 개편.
- 변경: `src/content/policies/ko.ts` 소개 문구(운영자 Moneykeeper, 제작 방식, 계산 방식과 한계, 하지 않는 일, 오류 정정, 광고와 제휴), `types.ts`에 선택 필드 `sections`·`updatedLabel` 추가, `PolicyPageView.tsx`가 소제목 구간과 "최종 수정" 표기를 지원. en/ja/es와 다른 정책 페이지는 변경 없음.
- 검증: localhost `/ko/about` 200, `/en/about` 200(기존 그대로), tsc·eslint 통과. 백업 `_backups/firelic-policies_*`.

## 2026-11-24 (추가121) — 한국어 가이드 도식 재배치(1~3개 혼합) + 글 끝 틀 해소 + 짧은 글 8개 보강

- 도식: 70개 모두 1개씩이던 구성을 글마다 1~3개로 변경(1개 48편, 2개 20편, 3개 2편, 총 도식 137개 렌더 확인). 새 도식은 해당 글의 표·목록 값만 사용, 위치는 각 표·설명 절 뒤에 배치하고 일부는 절 앞부분으로 이동. 설명 문구가 "위/아래 표"를 가리키는 일부 캡션 정리.
- 글 끝 틀: "참고 자료" 머리말 6종, 마지막 "최종 확인" 줄 5종 문구로 분산(날짜는 기존 값 그대로).
- 깊이 보강: 짧은 가이드 8개에 형태가 다른 새 절 추가(연금 1억 5,000만 원 인출 비교표, 인상분 연·10년 환산, 예·아니오 문답, 3칸 절감표, 월 150만 원 흐름표, 퇴직금 계산 근거, 월 10만 원의 효과, 여섯 가지 질문). 숫자는 본문 값에서 검산.
- 미반영: 소개 페이지(닉네임 확정 후 별도 작업), 홈 계산기 한국어 기본값(원화) 변경은 위험 점검 후 별도.
- 검증: ko 가이드 70개 localhost 200, figure 137개, tsc 통과. 백업 `_backups/firelic-ko-diagrams2_20261124_070202`.

## 2026-11-23 (추가120) — 한국어 가이드 70개 전체에 도식 1개씩 추가

- 배경: 애드센스 "가치가 별로 없는 콘텐츠" 대응 — 번역본과 차별되는 한국어 전용 시각 자료로 본문을 풍부하게.
- 신규: `src/components/guides/diagrams.tsx` — 가로 막대(DiagramBars)·흐름도(DiagramFlow)·비율 분할(DiagramSplit)·타임라인(DiagramTimeline)·비교(DiagramCompare)·계단(DiagramStairs) 6종. 서버 컴포넌트, CSS 변수 색상(라이트/다크 대응), 좁은 화면에서는 세로 배치, figure+aria-label.
- 등록: `src/components/guides/tools/index.ts`의 `guideTools`에 합쳐 MDX에서 바로 사용(타입 캐스트 포함).
- 적용: `content/guides/ko/` 70개 전부에 도식 1개씩. 숫자는 같은 글 본문의 표·문장과 동일한 값만 사용(새 수치 없음). 도식 종류와 위치를 글마다 달리함. `updatedAt` 2026-11-23. en/ja/es 번역본은 변경 없음.
- 검증: localhost에서 ko 가이드 70개 모두 200 + figure 포함, `tsc --noEmit`·eslint 통과.

## 2026-11-23 (추가119) — 번역 가이드 반복 소제목 정리 + 한국어 가이드 16개 깊이 보강

- 배경: 한국어 구조 정리(추가118) 후에도 en/ja/es 번역본에 같은 틀의 반복 소제목이 남아 있었고, 짧은 한국어 가이드는 본문 깊이가 부족.
- 변경 ① en/ja/es 가이드 소제목 57개를 글마다 다른 표현으로 교체(주소·슬러그·본문 불변). 언어별 파일 내 소제목 중복 0건, 언어 전체에서 반복되는 소제목은 "참고 자료"류만 남음.
- 변경 ② 한국어 가이드 16개에 글마다 형태가 다른 새 절 추가(약 500~630자): 비교표, 워크시트, 6개월 로드맵, 가드레일 규칙, 역산표, 시나리오 표 등. 숫자는 직접 검산(예: 6억 원·월 100만 원 파트타임 중단 시 인출률 6.0%, 9억 원·월 350만 원 생활비 시 약 4.7%). `updatedAt` 2026-11-23.
- 대상: fire-milestones-roadmap-1eok-to-9eok, korea-national-pension-early-vs-delayed-claim, fire-number-25x-rule-explained, credit-score-and-loan-interest-basics, monthly-paycheck-from-portfolio-withdrawal-design, jeonse-vs-monthly-rent-cost-comparison, sequence-of-returns-risk, 4-percent-rule-safe-withdrawal-rate, how-to-calculate-your-savings-rate, barista-fire-part-time-work 외 batch1 6개.

## 2026-11-23 (추가118) — 한국어 가이드 41개 구성 틀 다양화("한눈에 보기" 공통 틀 해소)

- 배경: 애드센스 거절 사유("가치가 별로 없는 콘텐츠")의 유력 원인으로 "같은 틀의 대량 생산" 의심. 점검 결과 한국어 가이드 70개 중 41개가 첫 소제목을 "한눈에 보기: …"(숫자 표)로 시작하고 "흔한 실수 → 계산기에 적용하기 → 참고 자료"로 끝나는 같은 틀이었음(11/23 앞서 고친 13개는 제외).
- 변경(`content/guides/ko/` 41개, 주소·슬러그·본문 문장 불변, `updatedAt` 2026-11-23): ① 모든 "한눈에 보기" 소제목을 글마다 다른 문구로 교체 ② 그 표 구간의 위치를 글마다 달리 배치(맨 앞 유지/2~3번째/끝부분) ③ "흔한 실수"·"계산기에 적용" 계열 소제목 80여 개를 글마다 다른 표현으로 교체(연말정산 6편의 "조기 은퇴 관점에서 보면"·"자주 묻는 질문" 포함). 소제목 전체 중복 0건 검증.
- 검증: 41개 가이드 localhost 200, h2 5개 이상, en 가이드 200, "위/아래" 참조 문구는 같은 구간 안에서만 쓰이는 것 확인.
- 백업: `_backups/firelic-guides-restructure_<시각>`, 태그 `pre-restructure-1123`. 롤백: `git revert <이번 커밋>`.

## 2026-11-23 (추가117) — 도구 모음 허브를 계산기 목록으로 통합(카테고리 분리)

- 변경: 별도 허브 `/ko/tools`를 없애고 `/ko/calculators`(한국어만) 안에 "FIRE 유형별 계산기 / 생활 재무 도구 / 관련 참고표" 3개 카테고리로 정리. `/ko/tools`는 `/ko/calculators`로 영구 이동(308). 도구 4개 주소는 그대로, 상단 돌아가기·브레드크럼·홈 카드 링크·사이트맵(허브 항목 제거)을 계산기 목록 기준으로 수정. en/ja/es 계산기 목록은 변경 없음.
- 검증: tsc·eslint 통과, localhost에서 ko 계산기 목록에 카테고리 노출, en/ja/es 200·카테고리 없음, `/ko/tools` 308, 도구 페이지 200, 사이트맵 도구 4개.
- 백업: `_backups/firelic-tools-merge_20261123_145513`. 롤백: `git revert <이번 커밋>`.

## 2026-11-23 (추가116) — 한국어 전용 재무 계산 도구 4종 + 도구 모음 허브 신설

- 배경: 애드센스 11/22 재거절(가치가 별로 없는 콘텐츠) 대응. 글만 있는 사이트에서 "직접 쓰는 도구 + 설명"이 있는 사이트로 보강. lifehub 도구에서는 계산 로직(퇴직금 공식)만 참고하고 문구·화면은 전부 새로 작성, 도구마다 화면 틀과 글 구성을 다르게 함.
- 신규(한국어 전용, 다른 언어 404): `/ko/tools`(허브), `/ko/tools/emergency-fund`(직업 형태 카드+위험 요인 체크 방식), `/ko/tools/monthly-saving-goal`(역산+기간×수익률 비교표), `/ko/tools/compound-interest`(SVG 누적 그래프+연도표+72법칙), `/ko/tools/severance-pay`(3단계 입력+IRP 25년 비교). 코드: `src/lib/tools.ts`, `src/components/tools/*`, `src/app/[locale]/tools/*`.
- 연결: 홈 한국어 카드(`home-tools-card.tsx`, 연말정산 배너 아래), 사이트맵 5개 URL, 관련 ko 가이드 8개 끝에 "관련 도구" 링크 1줄(본문·updatedAt 불변). 헤더 메뉴·광고 배치는 변경 없음(도구 페이지 광고 없음).
- 검증: tsc·eslint 통과, localhost 5개 URL 200·`/en/tools` 404, 계산값 대조(퇴직금 사례 2,496일·평균임금 97,826원·2,007만 원, 복리 24년차 교차), 홈 카드·가이드 링크·사이트맵 노출 확인.
- 백업: `_backups/firelic-tools-pre_20261123_144115`, 태그 `pre-tools-1123`. 롤백: `git revert <이번 커밋>`.

## 2026-11-23 (추가115) — 홈 투자 자문 경고 문구를 도구 바로 아래로 이동

- 배경: 경고 문구가 페이지 맨 아래(FAQ 뒤)에 있어 도구와 안내문이 멀리 떨어져 보인다는 지적.
- 변경: `src/components/FireCalculator.tsx` — 도구 섹션 끝과 "이용 방법" 사이에 `t("disclaimer")` 문단 추가(작은 글씨·가운데 정렬). `src/app/[locale]/page.tsx` — 맨 아래 `DisclaimerFooter` 제거(하단 광고는 유지). 4개 언어 모두 같은 위치. 문구 내용·번역 키 변경 없음. `calculators/*`·`reference/*` 페이지의 하단 푸터 문구는 그대로.
- 검증: tsc·eslint 통과, localhost 4개 언어 200, 문구는 화면에 1회(도구 아래, 이용 방법 앞)만 표시.
- 백업: `_backups/firelic-disclaimer-move_20261123_143044`. 롤백: `git revert <이번 커밋>`.

## 2026-11-23 (추가114) — 한국어 가이드 심화 3회차(마무리): 얇은 글 3개 재작성

- 변경(`content/guides/ko/`, 주소·슬러그 불변, `updatedAt` 2026-11-23): `salary-negotiation-job-change-income-growth`(협상 3막: 준비·대화 흐름·인상분 배분 + 가상 이직 제안 총보상 비교), `severance-pay-job-change-irp-guide`(퇴직금 문답 9개), `fire-milestones-roadmap-1eok-to-9eok`(등산 지도식 구간표 + 구간 길이 + 하락 충격 비교).
- 이로써 2,500자 미만이던 한국어 가이드 13개의 심화가 모두 끝남(추가112~114). 기존 수치(도달 기간·퇴직금 25년 복리·마일스톤 표)는 재계산해 일치 확인. 퇴직금 글의 제도 설명은 기존의 보수적 표현을 유지(최종 확인일 변경 없음).
- 검증: 3개 글 localhost 200, 내부 링크 깨짐 0건, MDX 특수문자 오류 없음.
- 백업: `_backups/firelic-guides-pre-deepen3_20261123_142228`. 롤백: `git revert <이번 커밋>`.

## 2026-11-23 (추가113) — 한국어 가이드 심화 2회차: 얇은 글 5개를 각각 다른 구성으로 재작성

- 배경: 추가112에 이어 한국어 가이드 심화. 글마다 구성·어조를 다르게 하는 원칙 유지.
- 변경(`content/guides/ko/`, 주소·슬러그 불변, `updatedAt` 2026-11-23): `korea-health-insurance-after-early-retirement`(퇴직일 기준 달력 + 비교 템플릿 + 가상 사례 2건 + 보험료별 목표 자산표), `first-salary-first-year-plan`(월급일 당일 순서 + 주거 형태별 예산표 3종 + 석 달 3단계 + 자주 나오는 고민), `monthly-paycheck-from-portfolio-withdrawal-design`(포트폴리오 3칸 + 한 해 인출 달력 + 나쁜 해·좋은 해 시나리오 + 월 300만 원 분해), `cut-fixed-costs-checklist`(6주 프로젝트: 한 주에 한 곳), `savings-rate-target-table-by-income`(3문항 진단 + 줄이기 vs 벌기 비교 + 5%p 사다리 12개월).
- 오류 정정: `cut-fixed-costs-checklist` 의 "월 30만 원 절감 시 목표 자산 7,500만 원 감소" → 9,000만 원(30만×12÷0.04)으로 수정. 건강보험 글의 출처·제도 설명은 기존 정책브리핑 기사 내용 그대로 유지(최종 확인일 변경 없음).
- 분량: 공백 제외 약 2,100~2,500자 → 약 2,650~3,200자. FIRE 도달 기간은 기존과 같은 계산 방식(연 단위 적립, 실질 5%, 인출률 4%).
- 검증: 5개 글 localhost 200, 내부 링크 깨짐 0건, MDX 특수문자 오류 없음.
- 백업: `_backups/firelic-guides-pre-deepen2_20261123_141757`. 롤백: `git revert <이번 커밋>`.
- 남은 얇은 글 3개: `salary-negotiation-job-change-income-growth`, `severance-pay-job-change-irp-guide`, `fire-milestones-roadmap-1eok-to-9eok`.

## 2026-11-23 (추가112) — 한국어 가이드 심화 1회차: 얇은 글 5개를 각각 다른 구성으로 재작성

- 배경: 애드센스 11/22 거절(사유 동일: 가치가 별로 없는 콘텐츠). 한국어 가이드 70개 중 2,500자 미만 13개를 점검해 심화하기로 함. 같은 틀(표 2개 + 소제목 6개)의 반복을 피하기 위해 글마다 구성과 어조를 다르게 함.
- 변경(`content/guides/ko/`, 주소·슬러그 불변, `updatedAt` 2026-11-23): `car-ownership-cost-vs-transit-fire-impact`(5년 타임라인 + km당 단가 + 월 약 330km 손익분기 + 가상 사례 2건), `three-month-spending-audit-without-budget-app`(60분 작업표 + 결제 패턴 6종 + 명세서 10줄 판독 연습 + 석 달 뒤 비교표), `couple-money-management-shared-vs-separate`(세 번의 대화 + 가상 부부 3쌍 + 말투 표), `bonus-and-tax-refund-allocation-plan`(네 개의 봉투 + 상황별 비율표 + 가상 직장인 3명), `jeonse-vs-monthly-rent-cost-comparison`(같은 집 세 가지 계약 + 기회비용 포함 월 총비용 + 계약 시점별 점검).
- 분량: 공백 제외 약 1,900~2,300자 → 약 2,800~3,600자. 숫자는 모두 설명용 가정이며 FIRE 도달 기간은 기존 가이드와 같은 계산 방식(실질 5%, 인출률 4%, 연 단위 적립)으로 재계산. 새 외부 출처 링크 추가(자동차365·보험다모아·HUG·등기소 등).
- 검증: 5개 글 localhost 200, 내부 링크 깨짐 0건, MDX 특수문자 오류 없음.
- 백업: `_backups/firelic-guides-pre-deepen_20261123_140828`. 롤백: `git revert <이번 커밋>`.
- 남은 얇은 글 8개는 다음 회차에서 진행.

## 2026-11-16 (추가111) — GA4 개발자 제외 강화: 제외 대상에서는 gtag.js 파일 자체를 로드하지 않음

- 배경: 기존 코드는 `gtag('config')` 호출만 `dev_exclude=1` 쿠키로 막고 `gtag/js?id=...` 파일은 `<Script src>` 로 항상 로드했다. ExifLens 에서 이 파일이 로드되면 config 호출 없이도 page_view 가 자동 전송되는 것이 확인되어, 같은 구조인 firelic 에도 동일 수정을 적용.
- 변경: `src/components/GoogleAnalytics.tsx` — 정적 gtag.js `<Script src>` 제거. 인라인 스크립트에서 제외 대상(쿠키 또는 localhost/127.0.0.1/[::1])이면 `window['ga-disable-<GA_MEASUREMENT_ID>']=true` 로 두고 gtag.js 를 로드하지 않음. 일반 방문자는 gtag.js 동적 로드 + `gtag('config')` 로 기존과 동일. `gtag()`·dataLayer·consent default 는 항상 정의.
- 검증: `tsc --noEmit`·eslint 통과. 같은 스크립트를 Playwright 로 확인 — 일반 방문자는 gtag.js 1회 요청·config 1, 관리자 쿠키/localhost 는 gtag.js 요청 0·config 0·ga-disable=true.
- 주의: 작업 트리의 `.gitignore` 미커밋 변경은 이번 작업과 무관하므로 건드리지 않음(푸시 스크립트는 명시 파일만 add).
- 상태: 푸시 대기(`firelic_ga제외_Push.command`). 배포 후 `?dev=<토큰>` 접속 상태에서 GA 실시간에 본인 접속이 사라지는지 확인.
- 백업: `_backups/firelic_backup_20261115_194545_ga제외강화_사전`. 롤백: `git revert <이번 커밋>`.

## 2026-11-15 (추가110) — GA4 속성 분리: FIRE Calculator (firelic.com) 전용 속성·새 측정 ID 적용

- 배경: 3개 사이트(ExifLens·FlyDroneMap·firelic)가 GA4 속성 1개("경제적 자유를 찾아 떠나자 - GA4")에 스트림으로 같이 들어 있어 애널리틱스 홈에서 한꺼번에 보였다. 스트림은 다른 속성으로 옮길 수 없어, 사이트별 새 속성을 만들고 측정 ID 를 교체하는 방식으로 분리.
- 변경: `src/lib/analytics.ts` — Vercel 환경변수(`NEXT_PUBLIC_GA_MEASUREMENT_ID`) 대신 ExifLens·FlyDroneMap 과 같이 코드에 ID 고정(production 빌드에서만 사용, 로컬 개발은 수집 안 함). Vercel 환경변수 값은 이제 쓰이지 않음(남겨 두어도 무해, 대시보드에서 삭제 가능). `.env.example` 안내 문구 정리.
- 새 속성: `FIRE Calculator (firelic.com)` (시간대 대한민국, 통화 USD) / 웹 스트림 `FIRE Calculator` / 측정 ID `G-BJLE06QNMV` (이전 `G-TX5XJZ7QDJ`).
- 동작 차이: 새 속성은 0부터 수집을 시작한다(이전 기록은 기존 속성에 그대로 남음, 이어지지 않음). 애드센스·서치 콘솔 연결은 새 속성에서 따로 설정해야 한다.
- 상태: 푸시·배포 완료(9ad15a5). 실사이트 확인: 홈 HTML 의 측정 ID 가 새 ID 로 바뀜, GA 실시간 보고서에서 새 속성이 page_view·first_visit 수집 확인.
- 백업: `_backups/firelic_backup_20261115_131253_ga분리_사전`. 롤백: `git revert <이번 커밋>`.

## 2026-11-15 (추가109) — 홈 정적화(ISR 5분): 첫 접속 지연(콜드 스타트) 해소

- 배경: 홈이 요청마다 서버에서 만들어지는 구조라, 한동안 접속이 없으면 첫 접속이 1~2초 느렸다(함수 콜드 스타트; 모바일 북마크 접속에서 2~3초). 10/18 최적화로 다른 페이지가 정적이 된 뒤 홈만 함수로 처리되며 서버가 자주 잠들게 된 것이 원인.
- 변경: `src/app/[locale]/page.tsx` 1개 파일 — `export const dynamic = "force-dynamic"` → `export const revalidate = 300`(5분마다 새로 만들어 CDN 캐시에서 즉시 응답, 만료 후 첫 요청도 이전 캐시를 즉시 내주고 뒤에서 갱신). 무작위 가이드/FAQ 카드: "요청마다" → "5분마다" 바뀜(노출 FAQ 항목과 FAQPage 구조화 데이터는 항상 같은 묶음). 쇼핑 추천이 없어 다른 변경 불필요.
- 검증(클라우드 `next build` 전/후 + `next start`): 홈 4개 언어가 정적(●)으로 생성, `Cache-Control: s-maxage=300, stale-while-revalidate`, geo-country 쿠키 정상, 만료 후 첫 요청 STALE→다음 요청에서 카드 묶음 교체 확인, 4개 언어 Playwright 콘솔 오류·번역키 노출 0건, 홈 섹션 구성 동일, tsc 0 오류.
- 동작 차이: 홈의 무작위 가이드/FAQ 카드가 5분마다 바뀜.
- 상태: 푸시·배포 완료(c0e8d52). 실사이트 확인: /ko 캐시 HIT(정적), 재접속 0.2~0.3초대.
- 백업: `_backups/firelic_backup_20261115_064643_home-static-before`. 롤백: `git revert <이번 커밋>`.

## 2026-11-13 (추가108) — Vercel 사용량 최적화(번역 슬림화·rss 캐시)

- 배경: Vercel Hobby 한도 초과(Fluid Active CPU 4h39m/4h, ISR 읽기 816K/1M, Fast Origin Transfer 7.84GB/10GB) 대응. 원인은 모든 페이지 HTML에 번역 전체(약 100KB)가 중복으로 실려 ISR 읽기·전송량이 커진 것과, 매 요청 실행되는 서버 코드(CPU). 사이트가 보여주는 내용·기능은 그대로 두고 전송량·CPU만 줄이는 방향.
- 번역 슬림화: `src/i18n/client-messages.tsx` 신규. 루트 `layout.tsx` 는 공통 클라이언트 번역(`Consent·ErrorPage·Share·calculator·nav`)만 보내고, `calculators/[type]`·`guides/[slug]` 폴더에 `layout.tsx` 를 새로 두어 유형별 계산기(`FireTypes`)·가이드 미니 계산기(`GuideTools`) 번역만 추가 전달.
- `rss.xml`(요청 시 생성) 에 CDN 캐시 헤더(`s-maxage=3600`).
- 홈 무작위 가이드/FAQ 카드는 요청마다 달라지는 기존 동작을 그대로 두기 위해 `force-dynamic` 유지. `middleware.ts` 는 Edge 실행이라 Fluid CPU 와 무관해 변경하지 않음.
- 검증(클라우드 `next build`, 변경 전/후 비교): MISSING_MESSAGE 0건, 프리렌더 HTML 259개 페이지 보이는 텍스트 전부 동일, 정적 HTML 용량 약 26% 감소(about 60.6KB→31.4KB), 4개 언어 홈·계산기·가이드(미니 계산기 3종 포함) Playwright 콘솔 오류·번역키 노출 0건.
- 동작 차이: 새 클라이언트 컴포넌트에서 `useTranslations("X")` 를 쓰면 해당 폴더 `layout.tsx`(또는 루트 `LAYOUT_NAMESPACES`)에 "X" 를 추가해야 함.
- 상태: 푸시·배포 완료(979f872). 실사이트 확인: `/ko/about` HTML 63KB→34KB, 가이드(미니 계산기 포함)·유형별 계산기·홈·`rss.xml` 정상 응답.
- 백업: `_backups/firelic_backup_20261113_062446_vercel-slim-before`. 롤백: `git revert <이번 커밋>`.

## 2026-11-12 (추가107) — 사이트 아이콘 파일을 ExifLens·FlyDroneMap과 같은 위치·구성으로 정리 (`src/app/icon.png`·`apple-icon.png`)

- 배경: 사용자 요청. 앞서 카카오 앱 아이콘용으로 만든 파일을 `_brand/` 가 아니라 다른 프로젝트와 같은 `src/app` 에 두고 싶다는 요청(추천안으로 진행).
- 변경: `src/app/icon.png`(512×512, 둥근 모서리·투명 배경 — 기존 `icon.svg` 를 그대로 PNG로 변환, 카카오용 아이콘과 평균 색 차이 0.47) 신규, `src/app/apple-icon.png`(180×180, 모서리 채운 정사각형 — iOS 홈 화면 아이콘이 검은 모서리 없이 나오도록) 신규. `_brand/` 폴더(카카오용 128·512 아이콘)는 같은 그림이 `icon.png` 로 들어와 삭제(128 크기는 필요 시 `icon.png` 축소로 재생성 가능, 카카오 등록은 이미 완료).
- 사이트 반영: Next.js 파일 규칙에 따라 PNG 탭 아이콘과 아이폰 홈 화면 아이콘(apple-icon, 기존에 없었음)이 추가됨. `icon.svg`·`favicon.ico` 는 그대로 유지. 코드·주소·색인 영향 없음.
- 검증: 이 환경은 next dev 불가 → 푸시 전 사용자 localhost 에서 탭 아이콘 확인.
- 상태: 푸시·배포 완료(e96c7fb), 실사이트 확인 완료(favicon.ico·icon.png 512·icon.svg·apple-icon.png 180 모두 정상 응답, 탭 아이콘 선언 ExifLens·FlyDroneMap 과 동일 구성).
- 백업: `_backups/firelic_backup_20261111_155112_아이콘정리_사전`. 롤백: `git revert <이번 커밋>`.

## 2026-11-11 (추가106) — 공유 강화 이식(ExifLens·FlyDroneMap 방식): GA4 share·UTM·언어별 채널·카카오 카드·계산기 결과 공유 링크

- 배경: ExifLens 에서 완료·검증한 공유 강화 1~3단계를 형제 사이트에 순서대로 이식(FlyDroneMap 053464e 완료 → firelic). 카카오 앱 아이콘 등록용 파일 `_brand/firelic-kakao-app-icon-128.png`(128×128)·`-512.png` 도 함께 제작(저장소에는 올리지 않음).
- 1단계(공유 버튼): `src/components/share-button.tsx` 교체 — GA4 권장 이벤트 `share`(method·content_type·item_id), 공유 링크에 UTM(`utm_source=share&utm_medium=<채널>&utm_campaign=tool|guide|page`), 언어별 채널(ko: 카카오·밴드·X·페이스북 / en: X·페이스북·WhatsApp·텔레그램 / ja: LINE·X·페이스북 / es: WhatsApp·텔레그램·X·페이스북). firelic 은 shadcn 버튼이 없어 기존 자체 스타일(`var(--color-*)`)에 맞춰 이식. 신규 `src/lib/share-links.ts`(콘텐츠 종류: 홈·`/calculators/*`·`/year-end-tax` = tool, `/guides` = guide).
- 2단계(카카오): 일반 공유는 `sendScrap`(페이지 OG 정보 카드: 큰 이미지·제목·설명), 결과 공유는 결과 문구 피드 카드(`scrapImage` 로 카카오 서버에 이미지 올림). OG 이미지는 기존 동적 `opengraph-image` 사용. 트위터 카드 메타는 이미 있어 변경 없음.
- 3단계(결과 공유 링크): FIRE 계산기 본체(`FireCalculator.tsx`)와 유형별 계산기(`FireTypeCalculator.tsx`: 코스트·바리스타·린·팻)에 입력값 복원 링크 + 결과 요약 문구. 파라미터는 통화(`cur`)·나이(`ca`·`ta`/`ra`)·자산(`pf`)·월 저축(`mc`)·지출(`ex`)·파트타임 소득(`pt`, 바리스타만)·수익률(`rr`)·인출률(`wr`)·세율(`tx`). 모든 값은 통화별 허용 범위·목록으로 검증하고 맞지 않으면 기본값 유지. 통화 환산 로직(`rescaleInputsBetween`)은 기존 `handleCurrencyChange` 안의 코드를 그대로 모듈 함수로 분리해 복원에도 같은 규칙 적용(동작 동일). 결과 공유 버튼은 계산기 결과 영역(결과 카드 아래·유형별은 결과 영역 맨 위)에 배치, 푸터의 기존 공유 버튼은 페이지 공유로 유지. 공유 링크는 현재 보고 있던 시나리오의 입력값을 시나리오 A 로 복원(비교 모드는 공유하지 않음).
- 제외: 연말정산 계산기(`YearEndTaxCalculator`)는 연봉·공제 등 소득 정보가 주소에 남게 되므로 결과 링크화하지 않음(기존 결과 복사 기능 유지).
- 번역: `messages/{ko,en,ja,es}.json` 에 `calculator.shareText`, `FireTypes.calc.shareText`·`shareTextCoast` 추가.
- 색인 영향 없음: 페이지 canonical 은 파라미터 없는 기본 주소 유지(신규 색인 주소 없음).
- 검증: tsc 0 오류, 변경 파일 eslint 무경고, 4개 언어 ICU 문구 해석 통과, 5개 통화×2개 규모 입력값 링크 왕복(생성→파싱) 일치, 잘못된 값(미지원 통화·범위 초과·음수·문자) 거부 확인. 이 작업 환경은 맥용 SWC 가 없어 build·dev 실행 불가 → 푸시 후 실사이트에서 확인 예정.
- 사용자 확인 필요: 카카오 개발자 콘솔에서 firelic 전용 앱 생성 → JavaScript 키를 Vercel(moneypick/firelic) 환경변수 `NEXT_PUBLIC_KAKAO_JS_KEY` 로 등록 + 웹 도메인 `https://firelic.com` 등록 → 재배포.
- 상태: 푸시·배포 완료(8ca92b0). 실사이트 확인: 공유 링크로 열면 통화·나이·자산 등 입력값 복원, 잘못된 값(범위 초과·문자·음수)은 기본값 유지, canonical 은 파라미터 없는 주소, 카카오 SDK 초기화(앱 키 연결)·scrap·scrapImage 사용 가능, 공유 메뉴에 카카오·밴드·X·페이스북 표시.
- 백업: `_backups/firelic_backup_20261111_143433_공유강화이식_사전`. 롤백: `git revert <이번 커밋>`.

## 2026-11-07 (추가105) — 시그니처 색상 딥 에메랄드로 개편 + 그래프 색 버그 수정 + 모드 전환 버튼 개선

- 배경: 금융·자산 사이트에 맞는 전문적이고 안정감 있는 색으로 바꾸고 싶다는 요청. 라이트·다크 모두 색이 어색하고 특히 그래프가 이상하다는 지적. 실제 사이트를 두 모드로 열어 확인한 결과, 그래프 선·면이 지정한 초록·파랑이 아니라 **검정**으로 그려지고 있었음(원인: Chart.js 가 그리는 canvas 는 CSS 변수 `var(--...)` 를 해석하지 못함). 축 글자·격자도 라이브러리 기본 회색이라 다크 모드와 어긋났음.
- 색상: `globals.css` 토큰 전면 교체. 브랜드 `#047857`(라이트, 흰 배경 대비 5.5:1) / `#34D399`(다크, 대비 10:1). 배경·카드·테두리·글자는 초록 기 없는 중립 슬레이트로(라이트 `#F7F8FA`/`#FFFFFF`/`#E3E7EC`/`#111827`, 다크 `#0D1117`/`#151B23`/`#2A323C`/`#E6EDF3`). 그래프 두 색은 적립=에메랄드, 인출=블루(`#2563EB`/`#60A5FA`, 적록색약에서도 구분되는 조합). 강조(앰버)는 톤을 낮춘 골드(`#E5A823`/`#F2C14E`), 위험색은 `#B91C1C`/`#F87171`. 다른 사이트와 겹치지 않음(ExifLens 바이올렛·FlyDroneMap 스카이 블루·lifehub 앰버).
- 새 토큰 `--color-on-primary`(라이트 흰색 / 다크 어두운 초록): 다크 모드에서 밝은 초록 버튼 위 흰 글자가 안 보이던 문제 해결. `ScenarioTabs`·`CurrencySelector`·`ConsentBanner`·`GuideToolCta`·`error`·`not-found`·`reference` 페이지의 `text-white`(초록 배경 위)를 이 토큰으로 교체. `home-year-end-banner` 는 정의되지 않은 `--color-background` 를 쓰고 있어 같은 토큰으로 정정. `YearEndTaxCalculator` 의 `text-red-500` 은 `--color-danger` 로, 강조 칩의 어두운 글자색은 `#111827` 로 통일.
- 그래프: `FireChart.tsx` 가 `var(--color-...)` 를 실제 색으로 풀어 쓰고(MutationObserver 로 `<html>` class 변화를 감지해 모드 전환 시 즉시 다시 그림), 축 글자·제목·격자·테두리·범례·툴팁을 모드 토큰에 맞춤. 면 채우기는 `rgba(…, 0.16)`. 계산 로직과 데이터는 변경 없음.
- 모드 전환 버튼: 이모지(☀️/🌙) → 선 아이콘(해/달, lucide). 접근성 문구를 4개 언어(`nav.toLightMode`·`toDarkMode`)로 번역. 기본은 기존과 같이 기기 설정을 따르고 눌러서 바꾸면 저장됨.
- 로고·공유 이미지: `opengraph-image.tsx` 의 배경 그라디언트·원·포인트 색 교체. 헤더 로고(`Logo.tsx`)는 아래 파비콘과 같은 디자인으로 통일(후속 수정 참고).
- 파비콘·헤더 로고(후속 수정): 형제 사이트(ExifLens 인디고+바이올렛, FlyDroneMap 네이비+스카이)와 같은 구성으로 — 어두운 에메랄드 둥근 사각형(`#064E3B`) 위에 시그니처 밝은 에메랄드(`#34D399`) 추세 화살표, 점은 화살표와 구분되도록 골드(`#F2C14E`). `icon.svg`·`favicon.ico`(16·32·48)·헤더 `Logo.tsx` 가 모두 같은 도형·색. 밝은/어두운 배경 모두에서 확인. 백업 `_backups/firelic_backup_20261107_113316_logo_dot_color`.
- 헤더 순서(후속 수정): 모드 전환 버튼을 언어 선택 **오른쪽**으로 이동(데스크톱·모바일 모두). ExifLens·FlyDroneMap 과 같은 순서(언어 선택 → 모드 버튼 → 모바일은 햄버거). `SiteHeader.tsx` 한 파일만 변경.
- 검증: tsc 0 오류. 변경 파일 eslint 통과(단 `YearEndTaxCalculator.tsx` 는 HEAD 에도 있던 기존 지적 3건 — 라인 180 effect 내 setState, 540·556 `<a>` 링크 — 이 그대로이며 이번 변경과 무관). 그래프 색 처리는 격리 환경에서 Chart.js 로 라이트·다크를 직접 그려 선·면·축·격자가 의도한 색으로 나오는 것을 확인. 이 작업 환경(리눅스 arm64)은 맥용 node_modules 의 SWC 가 없어 build·dev 실행 불가 → 로컬 `FIRE Calculator 실행.command` 확인 필요.
- 백업: `_backups/firelic_backup_20261107_111952_theme_emerald_chart_fix`. 롤백: `git revert <이번 커밋>`.

## 2026-11-07 (추가104) — 푸터의 소개·가이드·FAQ 중복 링크 제거

- 상단 메뉴와 푸터에 소개·가이드·FAQ가 중복 노출되어, 추가103에서 넣은 푸터 3개 링크를 제거. 푸터는 정책 링크(개인정보·약관·제휴 고지·문의)와 RSS만 유지(ExifLens/FlyDroneMap과 동일 구조).
- 백업 `_backups/pre-footer-dedupe_*`. 롤백: `git revert <이번 커밋>`.

## 2026-11-06 (추가103) — 제휴 배너 숨김 + 푸터 사이트맵 링크 + 가이드 breadcrumb

- 백업 `_backups/pre-trust-upgrade_*`, 롤백 지점 git 태그 `score100-baseline`(커밋 0f66bc9, adpass 100점 상태).
- 1) 계산기 하단의 클릭되지 않는 제휴 파트너 배너(AffiliateBanner)를 화면에서 제거(제휴 승인 전까지). 컴포넌트 파일은 보존, FireCalculator에서 import·렌더·파트너 상수만 제거.
- 2) 푸터에 소개·가이드·FAQ 링크 추가(기존 정책 링크 앞). 전 언어 공통.
- 3) 가이드 상세 글 상단에 눈에 보이는 breadcrumb(홈 › 가이드/연말정산 › 글 제목) 추가. 기존 BreadcrumbList JSON-LD와 일치.
- 로컬 확인: ko/en 홈에서 파트너명 0건, 푸터 링크 정상, 가이드 breadcrumb 1개, tsc 오류 없음.
- 롤백: `git revert <이번 커밋>` 또는 `git reset --hard score100-baseline`(푸시 후에는 revert 권장).

## 2026-11-05 — 미완성 텍스트 진단 2차 대응: 추후 추가·자리표시자 문구 정리
- 배경: 1차 수정이 아직 푸시되지 않은 상태였고, 추가로 ko/ja 가이드 안내의 "추후/今後 추가 예정"과 제휴 고지의 "placeholder·승인 대기" 표현이 남아 있었음.
- 변경: `messages/{ja,ko}.json` Guides.empty 뒷 문장 제거, `src/content/policies/{en,es,ja,ko}.ts` 제휴 고지 3번째 문단을 "표시된 파트너명은 참고용이며 활성 링크가 아님, 추후 추가 시 명확히 표시" 취지로 재작성(고지 의미 유지).
- 검증: JSON 파싱, 잔여 문구 재검색.
- 백업: _backups/placeholder-fix2_*

## 2026-11-05 — 진단 도구 "미완성·자리표시자 텍스트" 오류 대응: "준비 중·coming soon" 문구 중립화
- 배경: 애드패스 재검사에서 firelic.com이 96점(콘텐츠 품질 오류 1건 "공사 중 / Coming soon")으로 유지. 가이드 빈 목록 문구가 번역 데이터에 남아 있던 것이 원인으로 추정.
- 변경: `messages/{en,es,ko}.json`의 Guides.empty만. en/es는 "...English only. More languages coming soon." 에서 뒷 문장 제거, ko "가이드를 준비 중입니다." → "표시할 가이드가 없습니다." 코드 변경 없음.
- 검증: JSON 파싱 확인, 잔여 문구 검색 결과 없음. 화면 동작 변화 없음(가이드가 없을 때만 표시).
- 백업: _backups/placeholder-text-fix_*

## 2026-11-05 (추가102) — 애드패스 점검 지적 대응: 가이드 3편 굵은 글씨 표시 오류 수정

- 애드패스(애드센스 점검 사이트)가 "미완성·자리표시자 텍스트"를 오류 1건으로 지적(96점). 라이브 사이트맵 261개 페이지를 전수 검사해 "Coming soon/공사 중/준비 중" 같은 문구는 없음을 확인했고, 대신 마크다운 `**`가 굵은 글씨로 바뀌지 않고 그대로 노출되는 페이지 3곳을 발견: `ko/insurance-checkup-five-steps`, `ko·ja/debt-payoff-vs-investing-priority`(닫는 `**` 앞이 따옴표·괄호이고 뒤가 글자라 마크다운 규칙상 굵게 처리 안 됨).
- 수정: `'**내보험다보여**'를`, `…수익률**"입니다`, `…リターン**」なのです` 처럼 굵게 범위의 끝을 글자로 맞춤. 로컬 확인: 3페이지 모두 `**` 노출 0, 굵은 글씨 정상 렌더. 백업 `_backups/pre-adpass-md-*`.

## 2026-10-30 (추가101) — 푸시할 때 IndexNow 자동 알림 + 연말정산 변경분 1회 일괄 알림

- 배경: IndexNow 는 가이드 자동 발행 스크립트(`publish-guide.command`)에만 연결돼 있어, 수동 푸시한 연말정산 글·계산기·홈 변경은 알림이 나가지 않았음(Bing 웹마스터에서 사이트맵 261개 중 73개만 집계, 색인 20개).
- 신규 `automation/indexnow-push-hook.py`: push 범위의 변경 파일을 공개 주소로 변환해(가이드·페이지) 배포 확인 후 200 인 주소만 전송, 24시간 내 중복 전송 방지(`~/Library/Logs/firelic-indexnow-sent.json`). 신규 `automation/push-and-notify.sh`: push 후 훅 호출(실패해도 push 결과 불변).
- 기존 `indexnow-submit.py`·`publish-guide.command` 변경 없음. 같은 구조를 ExifLens·FlyDroneMap 에도 적용. 연말정산 변경분(추가89~) 40개 주소 1회 일괄 알림은 일회용 스크립트로 실행(실행 후 자동 삭제). 백업 `_backups/firelic_backup_20261030_063506_indexnow-hook`.

## 2026-10-24 (추가100) — 데스크톱에서 FIRE 배지가 입력 카드 오른쪽 끝을 넘던 문제 수정

- 데스크톱에서는 입력 카드가 380px 고정 열이라 탭+배지 줄(전체 폭)이 카드 오른쪽 끝을 넘던 문제: 탭+배지 묶음을 lg 이상에서 카드와 같은 380px 폭으로 제한하고, 배지는 모든 화면에서 작은 글자(text-xs)로 통일. 공간이 모자라면 묶음 안에서 줄바꿈. 백업 `_backups/pre-badges-fit2-*`.

## 2026-10-24 (추가99) — 모바일에서 FIRE 배지가 카드 오른쪽 끝을 넘던 문제 수정

- 시나리오 탭 옆 Coast/Lean FIRE 배지가 모바일 폭에서 아래 입력 카드 오른쪽 끝보다 튀어나오던 문제 수정: 모바일에서 배지 글자·여백을 줄이고(`text-xs px-2.5`), 공간이 부족하면 카드 안에서 줄바꿈되도록 처리. 데스크톱(sm 이상)은 기존 크기 유지. 백업 `_backups/pre-badges-fit-*`.

## 2026-10-24 (추가98) — 홈 Coast/Lean FIRE 배지 위치 이동

- 결과 카드 아래에 있던 Coast FIRE·Lean FIRE 배지를 시나리오 A/B 탭 오른쪽 빈 공간으로 이동(`ScenarioTabs`의 `badges`). 비교 모드에서는 기존처럼 표시하지 않음. 계산 로직 변경 없음. 백업 `_backups/pre-badges-move-*`.

## 2026-10-24 (추가97) — 월세 세액공제와 표준세액공제 관계 확정, 중복 계산 오류 수정

- 조사 결과(대학 안내문이 인용한 국세청 안내 + 법령 구조): 특별소득공제·특별세액공제·월세 세액공제를 신청하지 않은 경우에만 표준세액공제 13만 원 적용 → 월세 공제와 동시 적용 불가.
- 계산기 오류 수정: 월세 공제가 13만 원 미만이고 다른 공제가 없을 때 표준세액공제와 월세 세액공제가 함께 더해지던 문제 수정(표준 적용 시 월세 공제 0 처리). 13만 원 이상이면 기존과 동일.
- 월세 가이드에 "표준세액공제 13만 원과는 함께 받을 수 없습니다" 문단 추가. 백업 `_backups/pre-rent-standard-*`.

## 2026-10-24 (추가96) — 홈 화면 연말정산 배너 카드

- 홈 FIRE 계산기 바로 아래(FIRE 유형 카드 위)에 연말정산 배너 카드 추가: 환급 계산기·연말정산 가이드 허브로 연결. 한국어 전용(`HomeYearEndBanner`, 다른 언어는 렌더링 안 함). 신규 `src/components/home-year-end-banner.tsx`. 백업 `_backups/pre-home-yearend-*`.

## 2026-10-24 (추가95) — 연말정산 계산기 예시 입력 중복 정리

- 입력칸 위 "예시로 채우기" 줄과 페이지 하단 "총급여별 예시로 바로 계산해 보기" 섹션이 같은 기능이라 하나로 통합. 하단 섹션의 제목·안내 문구를 입력칸 위로 옮기고, 예시 칩(페이지 이동 없이 즉시 입력)과 `초기화`·`입력값 링크 복사` 버튼은 같은 섹션에 유지. 하단 섹션 삭제. `?preset=` 주소 접근은 기존대로 동작. 백업 `_backups/pre-yecalc-preset-*`.

## 2026-10-24 (추가94) — 연말정산 계산기 섹션 제목 위치·월세 안내 문구 수정

- 입력 섹션 제목(기본 정보, 카드, 연금계좌·보험, 의료비·교육비·월세, 맞벌이 비교)이 테두리 선에 걸쳐 보이던 브라우저 기본 `legend` 표시를 카드 안쪽 상단 제목으로 변경(다른 카드와 통일). 접근성을 위해 `fieldset`+화면 낭독용 `legend`는 유지.
- 월세 입력 안내 문구를 한 줄에 들어가도록 "총급여 8천만 원 이하 무주택 세대주 등"으로 축약. 계산 로직 변경 없음. 백업 `_backups/pre-yecalc-ui-*`.

## 2026-10-24 (추가93) — 연말정산 환급 계산기 2단계 (부부 비교·시나리오 링크·가이드 추천)

- 부부 배분 비교: 계산기 하단 체크박스로 배우자 정보(총급여·기납부세액·카드·연금저축·IRP)를 입력하면 "가족 공제(기본공제·자녀세액공제·자녀 교육비)"와 "의료비"를 본인/배우자 앞으로 올리는 4가지 조합의 두 사람 결정세액 합계를 비교하고 가장 유리한 조합과 절세액을 표시. 연금·카드·월세는 각자 본인 기준. 낸 세금 한도로 환급이 제한된다는 안내 포함.
- 시나리오 링크: `?preset=3000|4000|5000|6000` 로 입력 자동 채움, `?salary=...&creditCard=...` 개별 값 지원, "입력값 링크 복사" 버튼(금액이 주소에 담기므로 공유 시에만 사용). 계산기 페이지에 총급여별 예시 링크 섹션 추가.
- 가이드 추천: 입력(카드 문턱 미달, 연금 한도 여유, 월세, 의료·교육비, 가족 수, 환급 적음)에 따라 연말정산 글 최대 4편 추천.
- 정확도 보정: 월세 세액공제를 신청하는 경우 표준세액공제(13만 원) 병행 여부가 확인되지 않아 보수적으로 표준세액공제를 적용하지 않도록 변경(환급 과대 계산 방지). 화면 문구에도 반영.
- 글 연결: 연말정산 신규 6편에 계산기 링크 문장 추가, 입문 글 목록에 계산기 링크 추가(updatedAt 변동 없음).
- 검증: tsc 오류 없음, 빌드 271/271, 배분 조합 계산 샘플 확인(고소득 배우자에게 가족 공제 배정 시 세금 합계 최소). 백업 `_backups/pre-yecalc2-*`.

## 2026-10-24 (추가92) — 연말정산 환급 계산기 1단계 (`/ko/year-end-tax/calculator`)

- 배경: 경쟁 사이트 7곳 조사(프로젝트 문서 `firelic-yearend-calculator-research-2026-10-24.md`)에서 비교·what-if 부재를 확인하고, 사용자 승인으로 1단계(기본 계산 + 12월 시뮬레이션 + 투자 연결)를 구현.
- 신규 파일: `src/lib/yearEndTax.ts`(계산 로직), `src/components/YearEndTaxCalculator.tsx`(클라이언트 UI), `src/app/[locale]/year-end-tax/calculator/page.tsx`(ko 전용, 다른 언어 404). 기존 계산기·컴포넌트는 수정하지 않음. 허브 페이지 상단에 계산기 링크 카드, 사이트맵에 ko 1건 추가.
- 계산 범위: 근로소득공제, 기본공제(150만 원/인), 4대보험료 공제(미입력 시 추정), 카드 소득공제(25% 문턱, 신용→체크→전통시장 순 차감, 기본한도 300/250만 원 + 자녀 가산 + 추가한도), 소득세 누진세율표, 근로소득세액공제와 한도, 자녀세액공제, 연금계좌(600/900만 원, 15%/12%), 보장성보험료, 의료비(3% 문턱), 교육비, 월세(17%/15%), 표준세액공제 13만 원, 지방소득세 별도 표시.
- 차별 기능: 12월 연금계좌 추가 납입 슬라이더, 추가 카드 사용 예정액의 신용 vs 체크 환급 증가 비교, 환급금 10년 투자 환산 + FIRE 계산기 링크, 예시 프리셋 4종.
- 검증: 총급여 5천만 원 기본 케이스와 카드+연금 케이스를 손계산과 대조(근로소득공제 1,225만, 과표 3,157.5만, 산출세액 347.6만 등 일치), 월세·연금·카드 한도 단위 검증, 0원·1억·2억 경계값 비정상(NaN) 없음. tsc 오류 없음, 빌드 271/271.
- 미반영(화면에 명시): 인적 추가공제, 기부금, 주택청약·주택자금, 대학생 자녀 교육비, 난임시술비 구분, 도서·공연·체육시설 우대 공제, 감면.
- 2단계 후보: 부부 비교, 시나리오 링크 프리필, 글 추천. 백업 `_backups/pre-yecalc-*`.

## 2026-10-24 (추가91) — 연말정산 글 6편에 FAQ 추가 (키워드 조사 반영)

- 근거: 구글 연관검색어(시드 12개, Chrome 연동으로 직접 확인)와 네이버 검색광고 키워드도구 엑셀(455행, 사용자 제공)을 대조. 네이버 데이터는 상위 일반어 위주라 롱테일 문구는 구글 연관검색어를 우선 사용.
- 변경: 연말정산 신규 6편 각각에 "자주 묻는 질문" 5개씩(총 30개)을 "참고 자료" 앞에 추가. 답변은 본문에서 확인한 수치만 사용하고, 확인이 어려운 항목(월세 공제와 집주인 영향 등)은 단정하지 않는 문구로 작성. 코드·구조화 데이터 변경 없음.
- 반영한 질문 예: 월세 세액공제 집주인 불이익, 안경 구입비 입력, 실손보험 제외, 부모님 소득 기준, 토해내는 이유, 중도 입사자 정산.
- 백업 `_backups/pre-faq-*`.

## 2026-10-24 (추가90) — 연말정산 전용 섹션(/ko/year-end-tax) 신설 + 롱테일 키워드 글 6편

- 배경: 한국 연말정산 시즌(12월~1월) 검색 증가에 앞서, 사용자 요청으로 일반 가이드 목록과 분리된 별도 연말정산 섹션을 만들고 상황별 롱테일 키워드 글을 추가.
- 구조: 신규 글은 `category: "연말정산"`으로 지정 → `getGuidesByCategory`에서 제외되어 `/guides` 목록에는 나타나지 않고, 허브 `/[locale]/year-end-tax`(한국어 전용, 다른 언어는 404)에만 모음. 허브 첫 칸에는 기존 입문 글 `year-end-tax-settlement-basics`(카테고리 유지)를 함께 노출. 본문 URL은 기존 방식 `/ko/guides/{slug}` 유지.
- 코드: `src/lib/guides.ts`(YEAR_END_CATEGORY, getYearEndGuides), 허브 페이지 신규, `SiteHeader`(ko 전용 메뉴 "연말정산", 데스크톱·모바일), 가이드 상세(연말정산 글은 빵부스러기·상단 카테고리 링크를 허브로), `/guides` 상단 배너(ko), 사이트맵(ko 허브 1건, hreflang은 ko만), `messages/ko.json`(nav.yearEndTax, yearEnd 블록).
- 신규 글 6편(ko 전용): `credit-vs-debit-card-year-end-tax-split`(카드 공제, 연봉 5천만 원 신용·체크 비율), `pension-savings-irp-december-deposit-refund`(연금저축·IRP 12월 납입 환급표), `monthly-rent-tax-credit-requirements-refund`(월세 세액공제), `medical-education-donation-year-end-tax-checklist`(의료비 3% 문턱·안경·산후조리원·난임·교육비), `dual-income-dependents-year-end-tax-allocation`(맞벌이·부양가족 배분, 부모님 소득 100만 원), `why-year-end-tax-refund-is-small-checklist`(환급이 적은 이유 7가지).
- 기존 글: `year-end-tax-settlement-basics`에 6편 링크 섹션 추가(updatedAt 10-24).
- 사실 확인: 2026년 귀속 현행 기준(카드 25% 문턱·15/30/40% 공제율·한도 300/250만 원, 연금계좌 600/900만 원·16.5%/13.2%, 월세 17%/15%·한도 1,000만 원, 의료비 3% 문턱 등). 국세청·법령 페이지 본문이 조회되지 않아 복수의 보도·금융사 자료로 대조. 2026 세제개편안(2027년 사용분부터 대중교통 우대 폐지 등)은 국회 확정 전이라 현행과 구분해 서술. 확정 전 항목은 수치 기재 보류.
- 발행일: 6편 모두 2026-10-24. 빌드 270/270(신규 7페이지), 백업 `_backups/pre-yearend-*`.

## 2026-10-24 (추가89) — 신규 한국어 가이드 18편 lastmod를 발행일로 통일

- 배경: 유입이 적고 색인 전인 지금 시점에 사이트맵 lastmod를 발행일(10-03~10-23)과 맞추기로 결정.
- 변경: 신규 18편의 `updatedAt`을 각 `publishedAt`과 동일하게 수정. 코드 변경 없음 — 사이트맵·RSS·JSON-LD dateModified가 모두 `updatedAt ?? publishedAt`을 쓰므로 함께 일치하고, 발행일과 같으면 화면의 "최종 수정" 표기는 숨겨짐.
- 보강한 기존 37편은 실제 수정일 `updatedAt` 2026-10-24 유지. 이후 글을 실제로 고칠 때만 `updatedAt`을 올림.

## 2026-10-24 (추가88) — 신규 한국어 가이드 18편의 발행일(publishedAt)을 10월 3일~23일로 분산

- 배경: 자동 발행이 10-02부터 중단되어 발행 간격이 비어 있어, 사용자 요청으로 신규 18편의 `publishedAt`을 작성 순서대로 10-03~10-23(하루 한 편 안팎)에 배정. 최종 수정일(`updatedAt`)은 실제 작업일인 10-24 유지.
- 변경 파일: `content/guides/ko/` 신규 18편의 프런트매터 `publishedAt` 한 줄씩. 본문·주소·로직 변경 없음.
- 배정: 10-03 월급 통장 쪼개기, 10-04 연말정산, 10-06 보험 점검, 10-07 신용점수·대출, 10-08 고정비, 10-09 첫 월급, 10-10 ETF, 10-12 연봉 협상, 10-13 연금계좌 수령, 10-14 전세 vs 월세, 10-15 퇴직금, 10-16 보너스·환급금, 10-17 3개월 지출, 10-18 자동차, 10-20 마일스톤, 10-21 부부 재무, 10-22 저축률 목표표, 10-23 은퇴 후 월급.

## 2026-10-24 (추가87) — 신규 한국어 가이드 2편 (새 글 5단계)

- `savings-rate-target-table-by-income`(돈 관리 기초): 월 실수령 200/300/400/500만 원 × 저축률 20/30/40%의 월 저축액·10년 평가액(월복리 연 5%)·FIRE 도달 기간(36.7/28.0/21.6년) 12행 표, 구간별 출발점 표.
- `monthly-paycheck-from-portfolio-withdrawal-design`(은퇴 이후): 9억 원 인출률 3/3.5/4/4.5% → 월 225/262.5/300/337.5만 원, 현금 버킷 1~2년치 구조, 물가 2% 시 월 300만 원이 10/20년 뒤 약 366/446만 원, 하락장 규칙(10% 절감 시 인출률 5.7%→5.1%).
- 코드 변경 없음. 금액은 설명용 가정으로 명시.

## 2026-10-24 (추가86) — 신규 한국어 가이드 2편 (새 글 4단계)

- `fire-milestones-roadmap-1eok-to-9eok`(조기 은퇴 실현): 월 저축 105만/150만 원, 실질 5% 월복리로 1/3/6/9억 도달 시간(105만·0원 시작 6.8/15.8/24.4/30.5년, 3,000만 시작 4.5/13.5/22.2/28.3년, 150만 4.9/12.2/19.7/25.2년), 단계별 집중 과제 표·점검표. 월복리 계산이라 계산기 값과 소수점 차이 가능함을 본문에 명시.
- `couple-money-management-shared-vs-separate`(돈 관리 기초): 실수령 350·250만 원 부부, 공동 생활비 300만 원 반반 vs 소득 비율(175/125) 비교, 통장 구조 3가지, 합산 저축률 33.3%→25.7년·41.7%→20.7년, 규칙 5개.
- 코드 변경 없음. 모든 금액은 설명용 가정으로 명시.

## 2026-10-24 (추가85) — 신규 한국어 가이드 2편 (새 글 3단계, 모두 돈 관리 기초)

- `three-month-spending-audit-without-budget-app`: 카드 명세서·통장 3개월로 지출 4분류, 월 실수령 350만 원 예시(고정 40%·변동 필수 약 17%·선택 약 13%·저축 30%), 새는 돈 질문 5개, 월 25만 원 절감 시 저축률 약 37%·FIRE 약 28.0→23.3년.
- `car-ownership-cost-vs-transit-fire-impact`: 자동차 월 환산 78만 원(가정) 항목 표, 대중교통 대체 시 저축률 30.0%→48.9%·FIRE 28.0→17.1년(교통비 0 참고 52.3%·15.6년), 월 78만 원은 인출률 4% 기준 목표 자산 약 2.34억 원, 구매 전 체크리스트.
- 모든 금액은 설명용 가정으로 명시. 코드 변경 없음.

## 2026-10-24 (추가84) — 신규 한국어 가이드 2편 (새 글 2단계)

- `severance-pay-job-change-irp-guide`(보험·세금·연금): 퇴직금 = 30일분 평균임금 × 근속연수 개념, 월 평균임금 350만 원 가정 시 3/5/10년 → 1,050/1,750/3,500만 원, 55세까지 25년 연 5% 운용 시 약 3,556/5,926/1억 1,852만 원, IRP 이전(원칙·예외는 법령 확인 안내) 구조, 이직 체크리스트 7개.
- `bonus-and-tax-refund-allocation-plan`(돈 관리 기초): 보너스·환급금 300만 원 배분 순서(비상금→빚→세제 계좌→투자·소비), 30년 뒤 비교(전부 투자 약 1,297만, 투자 100만 약 432만), 매년 300만 원 30년 적립 약 1.99억(연 5%).
- 퇴직금·IRP 이전 예외 요건은 세부를 단정하지 않고 고용노동부·금융회사 확인 안내로 처리. 코드 변경 없음.

## 2026-10-24 (추가83) — 신규 한국어 가이드 2편 (새 글 1단계)

- `pension-account-withdrawal-tax-plan`(보험·세금·연금): 연금수령 5.5/4.4/3.3%(종신 4.4%) vs 연금외수령 16.5%, 1,000만 원 인출 시 세금 55만/44만/165만 원, 연 1,500만 원 초과 시 종합과세 대상(1,200만→66만, 2,000만→16.5% 선택 시 330만), 이연퇴직소득 70%/60% 구조, 수령 요건·체크리스트. 근거: 미래에셋투자와연금센터 설명(국세청 기준 확인 안내 포함). 연금수령한도 공식은 미확인이라 기재하지 않음.
- `jeonse-vs-monthly-rent-cost-comparison`(돈 관리 기초): 전세 3억·보증금 5천 전환 시 전환율 4/5/6% → 월세 약 83.3/104.2/125만 원, 보증금 2.5억 기회비용(3.5%) 월 약 72.9만 원, 월 31만 원 차이 시 저축률 30%→21.1%·FIRE 28.0→35.5년, 계약 전 점검 순서.
- ISA는 2026 세제개편안(2026-08 발표)이 입법 전이라 이번에도 제외. 코드 변경 없음.

## 2026-10-24 (추가82) — 기존 ko 가이드 12편 보강 (6차, 해외 제도 7편·국민연금·건강보험 글 제외 전부 완료)

앞부분 "한눈에 보기" 추가(본문·주소 유지).
- 조기 은퇴 실현: `coast-lean-fat-fire-explained`(유형별 목표 6/9/15억, 코스트 금액 20/25/30년 약 3.39/2.66/2.08억), `barista-fire-part-time-work`(파트타임 월 0/50/100/150만 → 목표 9/7.5/6/4.5억), `fire-vs-traditional-retirement`(목표 15/20/25/30/40년 → 필요 저축률 53.7/43.1/34.4/27.3/17.1%), `fire-movement-history-and-origins`(연표).
- 소득: `side-hustles-to-accelerate-fire`(부수입 월 30/50/100만 전액 저축 → 24.3/22.4/18.7년).
- 은퇴 이후: `sequence-of-returns-risk`(−20/−30/−40% → 인출률 5.0/5.7/6.7%, 회복 +25/+43/+67%), `healthcare-costs-in-early-retirement`(월 10/20/30만 → 목표 +3,000/6,000/9,000만), `withdrawal-strategies-bucket-method`(버킷 예시), `dealing-with-market-crashes-after-fire`(생활비 10% 절감 시 인출률), `purpose-and-mental-health-after-fire`(연 2,000시간 점검표), `part-time-consulting-in-retirement`(월수입별 목표), `estate-planning-basics-for-fire`(점검표).
- 코드 변경 없음. 수치는 직접 계산한 설명용 가정.

## 2026-10-24 (추가81) — 기존 ko 가이드 5편 보강 (5차)

앞부분 "한눈에 보기" 추가(본문·주소 유지).
- `emergency-fund-then-what-money-waterfall`: 여윳돈 순서 표, 연 23% 카드 300만 원 → 연 이자 약 69만 원.
- `small-amount-investing-getting-started`: 월 5/10/30만 원 × 10/20/30년(연 5%) 평가액.
- `avoiding-lifestyle-inflation`: 실수령 350→420만 원 시나리오(전부 소비 25.0%·31.9년, 절반 저축 33.3%·25.7년, 전액 저축 41.7%·20.7년).
- `fire-number-25x-rule-explained`: 월 300만 원 기준 20/25/30/33배 목표 자산.
- `common-fire-mistakes-to-avoid`: 실수 점검표와 내부 링크.
- 남은 보강 12편(조기 은퇴 실현 5, 은퇴 이후 7). 코드 변경 없음.

## 2026-10-24 (추가80) — 사이트 방향 전환 5단계: 한국어 사이트 부제·홈/가이드 소개 문구 변경 (이름 유지, A안)

- `messages/ko.json` 3곳만 변경: `calculator.subtitle`(헤더·푸터·계산기 페이지 공통 부제) → "월급 관리부터 조기 은퇴까지, 내 숫자로 계산하는 돈 길라잡이", `home.guideHighlightsSubtitle` → "통장 정리, 보험·세금 점검, 투자 시작, 은퇴 계산까지 — 숫자로 보는 실전 가이드입니다.", `Seo.guidesDescription`(가이드 목록 메타 설명) → 돈 관리 전반 표현으로.
- 사이트 이름(FIRE Calculator), 홈 메타 title/H1("파이어족 FIRE 계산기…")·homeDescription은 검색 키워드 유지를 위해 변경하지 않음. 계산 로직·URL 변경 없음. en/ja/es는 미변경.

## 2026-10-24 (추가79) — 사이트 방향 전환 3단계(4차): 기존 ko 가이드 5편 보강

앞부분 "한눈에 보기" 추가(본문·주소 유지).
- `4-percent-rule-safe-withdrawal-rate`: 월 300만 원 기준 인출률 3/3.5/4/4.5% → 12억/약 10.29억/9억/8억 원.
- `compound-interest-and-fire-timeline`: 월 50만 원·연 5% 10/20/30년 → 평가액 약 7,764만/2억 552만/4억 1,613만 원.
- `how-inflation-affects-your-fire-number`: 물가 2%/3%·20년 → 월 생활비 약 446/542만 원, 목표 자산 약 13.4/16.3억 원(명목).
- `dollar-cost-averaging-for-fire`: 5회차 가격 변동 예시(평균 단가 약 8,108원, 평가 +23%).
- `asset-allocation-by-fire-stage`: 주식 30% 하락 가정 시 80/20·60/40·40/60 손실 비교.
- 코드 변경 없음. 모든 수치는 직접 계산한 설명용 가정.

## 2026-10-24 (추가78) — 사이트 방향 전환 3단계(3차): 기존 ko 가이드 5편 보강

앞부분 "한눈에 보기" 추가(본문·주소 유지).
- `what-is-fire`: 월 생활비 200/300/400/500만 원 → 목표 자산 6/9/12/15억 원, 저축률 10~50% → 51.4/36.7/28.0/21.6/16.6년.
- `diversified-investing-on-average-salary`: 월 30/60만 원 × 10/20/30년(연 5%) 평가액 표.
- `minimum-wage-job-fast-wealth-building`: 실수령 200→230만 원 시나리오(25.0%→31.9년, 인상분 전액 저축 34.8%→24.7년, 절반 28.3%→29.3년, 60만 원 저축 26.1%→31.0년).
- `stocks-vs-savings-vs-crypto-vs-insurance-comparison`: 네 가지 한 장 비교표(예금자보호 1억 원 반영).
- `real-estate-vs-index-funds-for-fire`: 비교 표와 대출 금리별 월 상환액.
- 국민연금·건강보험 글은 이미 숫자 중심이라 이번 보강에서 제외. 코드 변경 없음.

## 2026-10-24 (추가77) — 사이트 방향 전환 3단계(2차): 기존 ko 가이드 5편 보강

삭제·병합 없이 앞부분에 "한눈에 보기" 표·링크 추가.
- `korea-irp-pension-account-fire`: 연금계좌 세액공제 표(연 600만/900만 원 × 16.5%/13.2% → 99/79.2만, 148.5/118.8만 원).
- `korea-fire-account-order-pension-isa-taxable`: 월 저축액 30/75/150만 원별 배분 예시.
- `insurance-products-savings-vs-protection`: 확인할 3가지, 보험료 25만 원 정리 시 저축률 30%→약 37%.
- `how-to-invest-your-first-big-savings`: 목돈 순서 표.
- `employer-retirement-match-optimization`: 한국 직장인 확인 항목 표(퇴직연금 유형·부담금·추가 납입·상품 수수료).
- 코드 변경 없음.

## 2026-10-24 (추가76) — 사이트 방향 전환 3단계(1차): 기존 ko 가이드 5편 보강 (본문 유지, 앞부분 실전 섹션 추가)

삭제·병합 없이 기존 URL을 유지하고, 각 글 앞부분에 숫자 표와 내부 링크가 있는 "한눈에 보기" 섹션을 추가함. 비상금 2편은 내용이 "만들기 전/후"로 구분되어 병합하지 않고 상호 링크만 강화.
- `build-emergency-fund-before-fire`: 월 필수지출 180/250/350만 원별 3·6개월치 목표와 월 50만 원 저축 시 기간(약 21.6/30/42개월), 국내 보관처 안내(예금자보호 1억), 국내 출처 추가.
- `how-to-calculate-your-savings-rate`: 5분 계산법, 저축률 10~70% → FIRE 기간 표(51.4/36.7/28.0/21.6/16.6/12.4/8.8년).
- `increase-savings-rate-practical-tips`: 효과 큰 순서 표(고정비·이자·소득·자동화)와 신규 글 링크, 월 30만 원 절감 시 38.6%·약 22.5년.
- `debt-payoff-vs-investing-priority`: 금리별 판단 기준 표, 신용대출 이자 예시.
- `index-fund-investing-for-fire`: 시작 전 체크 4가지, 보수 차이 예시, ETF 입문 글 연결.
- 코드 변경 없음.

## 2026-10-24 (추가75) — 사이트 방향 전환 2단계(2차): 신규 한국어 가이드 2편

- `etf-basics-cost-comparison`(재테크·투자): ETF 개념, 비교 항목 5가지, 월 50만 원·20년·세전 6% 가정에서 총보수 0.05%/0.5%/1%/2% → 약 2억 2,966/2억 1,781/2억 552/1억 8,339만 원(0.05% 대비 약 1,185/2,414/4,627만 원 차이).
- `salary-negotiation-job-change-income-growth`(소득 키우기): 실수령 300→330만 원 시나리오(저축 90만 원 기준) 인상분 전액 저축 36.4%·약 23.8년, 절반 31.8%·약 26.7년, 전부 소비 27.3%·약 30.1년(기준 30%·약 28.0년). 협상·이직 준비 순서.
- ISA는 2026년 개정 수치가 보도마다 달라(예상·논의 단계) 확정 자료 확인 전까지 신규 글에서 제외.
- 코드 변경 없음(콘텐츠만). 수치는 직접 계산.

## 2026-10-24 (추가74) — 사이트 방향 전환 2단계: 신규 한국어 가이드 3편 (돈 관리 기초)

**신규 가이드(한국어 전용, 2026-10-24)**
- `credit-score-and-loan-interest-basics`: 신용점수 평가 항목 표, 금리 차이별 이자(신용대출 3,000만 원·36개월: 5%/7%/9% → 총이자 약 237/335/434만 원, 주담대 2억·30년: 4% 월 약 95.5만·총이자 약 1.44억 vs 7% 월 약 133.1만·약 2.79억), 월 37만 원 이자 절감 시 저축률 30%→약 41%(약 28→약 21년), 관리 6단계.
- `cut-fixed-costs-checklist`: 고정비 6곳 점검 순서, 월 30만/45만 원 절감 시 저축률 38.6%/42.9%·FIRE 약 22.5/20.1년(현재 약 28.0년).
- `first-salary-first-year-plan`: 실수령 250만 원 기준 저축률 20/30/40% → 약 36.7/28.0/21.6년, 12개월 체크리스트.

모든 수치는 FIRE 공식(실질 5%, 인출률 4%, 0원 시작)과 원리금균등 공식으로 직접 계산. 코드 변경 없음(콘텐츠만).

## 2026-10-24 (추가73) — 사이트 방향 전환 1단계: 한국어 카테고리 개편 + 돈 관리 로드맵 + 신규 가이드 3편

**배경**: "은퇴만 다루면 너무 한정적이고 가이드가 현실성 없이 형식적"이라는 사용자 판단에 따라, 주제를 돈 관리 전반으로 넓히고 최종 목적지를 조기 은퇴로 잇는 길라잡이 구조로 전환(계획서: 프로젝트 문서 `firelic-site-redesign-plan-2026-10-24.md`). 한국어 우선.

**카테고리 개편(ko 49편)**: 돈 관리 기초 / 보험·세금·연금 / 재테크·투자 / 소득 키우기 / 조기 은퇴 실현 / 은퇴 이후 / 해외 제도 참고(해외 7편 격하). mdx 프런트매터의 `category`만 변경, 본문 변경 없음. `guides.ts`에 로케일별 카테고리 정렬(`CATEGORY_ORDER_BY_LOCALE`, ko만 지정, 다른 언어는 기존 동작).

**로드맵 박스**: `guides/page.tsx`가 메시지의 `guides.journeySteps`(label+slug 배열)가 있으면 그것을 사용하고 없으면 기존 4단계 유지. ko는 5단계(월급 통장 쪼개기 → 보험·연말정산 점검 → 소액 투자 시작 → FIRE 목표 금액 계산 → 은퇴 이후 인출 설계).

**신규 가이드(한국어 전용, 2026-10-24, 시나리오·표·체크리스트·다음 단계 링크·출처 포함)**
- `salary-account-split-system`: 통장 4개 구조, 실수령 250/350/500만 원 배분표, 저축률별 FIRE 도달 기간(24%→32.8년, 30%→28.0년, 40%→21.6년, 실질 5%·인출률 4%·저축 0원 시작 가정).
- `year-end-tax-settlement-basics`: 소득공제·세액공제 차이, 카드 공제 계산(총급여 4천·카드 1,600만 예시: 신용 90만/체크 180만 공제), 연금계좌 900만 한도, 자녀·혼인·청약·전세대출 공제, 1월 체크리스트. 수치는 KB Think·경향신문·카드고릴라 보도와 기존 가이드의 연금계좌 수치 기준(2025년 귀속).
- `insurance-checkup-five-steps`: 내 보험 조회, 실손 세대표, 중복·과다 점검, 보험료 25만 원 정리 시 저축률 30%→약 37%(약 28년→약 23년), 해지 전 확인, 예금자보호 1억 원(2025-09-01 시행).

**검증**: tsc·eslint 오류 0, 빌드 248/248. ko 가이드 목록의 7개 카테고리 순서와 로드맵 5단계 렌더 확인, 신규 3편 표·섹션 렌더 및 ko 단독 hreflang 확인.

## 2026-10-24 (추가72) — 가이드 목록의 영문 카테고리 제목을 ko/ja/es 현지어로 수정 (본문·코드 변경 없음)

**원인**: 일부 가이드의 카테고리 값이 영어(`Practical Wealth-Building Strategies`, `Retirement Life & Withdrawal Strategy`)로 들어가 있어, 한국어 목록 페이지에 영문 섹션 제목이 따로 표시됨(ja·es도 동일). 자동 발행으로 만들어진 글에서 생긴 불일치.

**수정**: 해당 mdx 11개의 `category` 프런트매터를 같은 언어의 기존 카테고리명으로 통일(ko 5개, ja 3개, es 3개). 각 언어의 기존 섹션에 합쳐져 섹션 수가 줄고, 영문 제목은 사라짐. `CATEGORY_ORDER`(영어 기준 정렬 키)는 변경하지 않음.

**검증**: 빌드 245/245. ko·ja·es 가이드 목록의 섹션 제목이 모두 현지어임을 확인.

**참고**: 자동 발행 예약 작업이 앞으로도 영어 카테고리를 쓰면 같은 현상이 재발할 수 있음(프롬프트의 카테고리 지시 확인 필요).

## 2026-10-24 (추가71) — 숫자 표기 다듬기: 영어 단수형, 스페인어 소수점·천 단위 (계산 로직 변경 없음)

**배경**: 추가69·70 확인 중 발견된 두 가지 어색함을 정리. "1 yrs"처럼 값이 1일 때 복수형이 나오던 문제, 스페인어 화면에서 소수점이 점(54.1)으로 표시되던 문제.

**수정**
- `src/lib/formatNum.ts` 신설(로케일별 숫자 표기). 결과 카드·A/B 비교표·결과 해설/민감도 표·참고 표 페이지의 나이/기간/비율/금액에 적용. 스페인어는 54,1 / 1.176.471, 그 외 언어는 기존과 동일한 표기.
- `messages/*.json`: `calculator.yearsToFireUnitOne` 추가(en "yr", es "año", ko/ja 동일 단위). 결과 해설의 "N년 단축" 값이 1일 때만 단수형 사용.
- 수정 파일: `ResultCards.tsx`, `ComparisonTable.tsx`, `ResultInsights.tsx`, `reference/[table]/page.tsx`.

**검증**: tsc·eslint 오류 0, 빌드 245/245. es 화면에서 "54,1 / 24,1 años / 1 año antes", 참고 표 "69,3 años" 확인, en은 "1 yr sooner" 확인.

## 2026-10-24 (추가70) — 참고 자료 표 페이지 2종 신설 (콘텐츠 풍부화 5단계)

**배경**: "월 생활비 얼마면 FIRE 가능한가", "저축률 몇 %면 몇 년" 같은 조회형 질문에 바로 답하는 정적 표 페이지를 추가해 검색 진입점을 늘림.

**신규 경로** (4개 언어 × 2 = 8페이지, 빌드 237 → 245)
- `/{locale}/reference/fire-number-by-spending`: 월 생활비 10단계 × 인출률 3/3.5/4/4.5% 표. FIRE 목표 = 월 생활비 × 12 ÷ 인출률. 언어별 통화(en USD, es EUR, ko KRW, ja JPY)와 단위(억·만 / 億·万) 표기.
- `/{locale}/reference/years-to-fire-by-savings-rate`: 저축률 10~70% × 실질 수익률 3~7% 표(저축 0원 시작, 인출률 4%). 년수 = ln(1+(1−s)r/(sw)) ÷ ln(1+r).
- 각 페이지: 표 읽는 법, 계산식·가정, FAQ 3개(FAQPage·BreadcrumbList JSON-LD), 관련 표·계산기·가이드 링크, 광고 슬롯, 면책 문구.

**코드**: `src/lib/referenceTables.ts`, `src/app/[locale]/reference/[table]/page.tsx`, `messages/*.json`의 `Reference` 네임스페이스, 사이트맵에 경로 추가, `/calculators` 목록 페이지 아래에 두 표로 가는 링크 추가.

**검증**: tsc·eslint 오류 0, 빌드 245/245. 손계산 대조: 월 300만 원·4% → 9억 원, 월 $3,000·4% → $900,000, 저축률 50%·5% → 16.6년이 en/ko/ja/es 렌더와 일치.

## 2026-10-24 (추가69) — 계산기 결과 화면 강화: 해설·진행률·조정 효과·민감도 표 (콘텐츠 풍부화 4단계)

**배경**: 메인 계산기는 숫자 카드와 그래프만 보여 줘서 결과를 해석할 단서가 부족했음. A/B 비교 모드는 이미 있어 중복을 피하고 해석 정보를 추가.

**신규**
- `src/lib/fireInsights.ts`: 기존 `simulateFire`를 재사용해 (1) 조정 효과(월 저축 +10%, 연 생활비 −10%, 실질 수익률 +1%p)와 (2) 5×5 민감도 표(실질 수익률 ±2%p × 월 저축 50~150%)를 계산. 계산 로직 자체는 건드리지 않음.
- `src/components/ResultInsights.tsx`: 해설 문장(목표 나이 대비 앞섬/늦음/미도달), 목표 자산 대비 진행률 바, 조정 효과 목록, 민감도 표(현재 설정 칸 강조, 가로 스크롤 대응, 표 캡션·scope 접근성 속성).
- `messages/{en,ko,ja,es}.json`: `calculator.insights` 추가.

**수정**: `FireCalculator.tsx` — 비교 모드가 아닐 때 그래프 아래에 `ResultInsights` 표시(비교 모드는 기존 화면 유지).

**검증**: tsc·eslint 오류 0, 빌드 237/237. 기본값에서 민감도 표 중앙 칸(6%, 월 1,500)이 결과 카드의 FIRE 달성 나이 54.1세와 일치함을 en/ko/ja/es 모두 확인.

## 2026-10-24 (추가68) — 인기 가이드 3편에 글 속 미니 계산기 + 섹션 보강 (콘텐츠 풍부화 3단계)

**배경**: 노출이 가장 많은 가이드 3편(부동산 vs 인덱스, 물가와 FIRE 목표, 401(k) vs Roth)의 체류 시간과 활용도를 높이기 위해, 본문에 바로 숫자를 넣어볼 수 있는 계산기와 보강 섹션을 추가.

**신규 컴포넌트** (`src/components/guides/tools/`, 클라이언트)
- `RealEstateVsIndexTool`: 매입가·대출·임대수익·보유 기간 등을 넣어 부동산 총자산과 인덱스 투자 평가액 비교(기본값 기준 부동산 합계 $313,676).
- `InflationTool`: 연 지출·물가율·기간·인출률로 물가 반영 FIRE 목표 금액과 물가율 2~5% 민감도 표(기본값 기준 $1,557,967).
- `RothVsTraditionalTool`: 지금/나중 세율·기간·수익률로 전통형 vs Roth 비교(기본값 기준 전통형 $34,053, Roth $29,410).
- `tool-parts.tsx`(공통 UI), `index.ts`(`guideTools` 맵).

**연결 방식**
- `src/lib/guides.ts`: MDX 컴파일 결과 `Content`가 `components` prop을 받도록 타입 확장.
- `guides/[slug]/page.tsx`: `<Content components={guideTools} />`로 MDX 안에서 도구 사용.
- `messages/{en,ko,ja,es}.json`: `GuideTools` 네임스페이스 추가.

**콘텐츠**: 3편 × 4개 언어 = 12개 파일의 출처 섹션 앞에 보강 섹션과 도구 삽입, `updatedAt`을 2026-10-24로 갱신.

**검증**: tsc·eslint 오류 0, 빌드 237/237. 개발 서버에서 en/ko/ja/es 렌더 값이 손계산과 일치함을 확인.

## 2026-10-24 (추가67) — 한국 시장 전용 가이드 3편 + 한국어 전용 글의 hreflang 수정 (콘텐츠 풍부화 2단계)

**배경**: 서치콘솔에 "파이어족 계산기" 등 한국어 검색이 잡혀 있어 번역이 아닌 한국 현실 기준 글을 추가. 기존 `korea-irp-pension-account-fire`와 겹치지 않게 주제를 나눔.

**신규 가이드(한국어 전용, 카테고리 "국가별 은퇴·세제 가이드")**
- `korea-national-pension-early-vs-delayed-claim`: 출생연도별 수령 나이, 조기노령연금(1년당 6%p 감액, 최대 5년), 연기연금(1년당 7.2%, 최대 5년), 예시 월 100만 원 가정의 손익분기(조기 약 76.7세, 연기 약 83.9세), FIRE 계산기에 연금 반영하는 2단계 방법, 추납·임의가입·임의계속가입.
- `korea-health-insurance-after-early-retirement`: 임의계속가입 조건(퇴직 전 18개월 중 1년 이상, 신청 2개월 이내, 최대 36개월), 지역가입자 보험료 구조, 건보료를 FIRE 목표 금액에 넣는 계산 예시.
- `korea-fire-account-order-pension-isa-taxable`: 연금저축 600만/합산 900만 세액공제(16.5%·13.2%), ISA(연 2천만·총 1억·200만 비과세·초과 9%), 배당 14%·금융소득종합과세 2천만·해외주식 양도세 20%·기본공제 250만, 계좌 순서 판단 틀.
- 모든 수치는 국민연금공단·정책브리핑·금융감독원·국세청 자료로 확인했고, 글 끝에 출처와 최종 확인일 표기. ISA는 2026년 개편 논의 중이라 "가입 전 최신 확인"으로 안내.
- 기존 `korea-irp-pension-account-fire` 글 끝에 세 글로 가는 안내 문단 추가.

**수정**
- `src/lib/seo.ts` `languageAlternates(path, locales?)`: 대상 언어를 지정할 수 있게 함. 가이드 상세는 실제로 존재하는 언어만 hreflang에 넣도록 변경(한국어 전용 글이 없는 en/ja/es 주소를 가리키던 문제 방지).

**검증**: `tsc --noEmit`, `eslint src` 통과, `npm run build` 237/237, 로컬 dev에서 3편 200·한국어 전용 글 hreflang ko 1개·기존 글 4개·en 주소 404·사이트맵 포함 확인.
**백업**: `_backups/firelic_backup_20261024_061612_FIRE유형페이지전`

## 2026-10-24 (추가66) — FIRE 유형별 전용 계산기 4종 + 목록 페이지 (콘텐츠 풍부화 1단계)

**배경**: 노출·방문이 가장 적은 사이트라서 콘텐츠를 풍부하게 하기로 함. 서치콘솔에 "barista fire calculator", "firecalc", "파이어족 계산기" 검색이 잡혀 있어, 검색 진입점을 늘리는 방향으로 진행(권장 순서 1→4→2→3→5 중 1단계).

**변경**
- 새 경로 `/{locale}/calculators`(목록)와 `/{locale}/calculators/{coast-fire|barista-fire|lean-fire|fat-fire}`(4종) — 4개 언어 × 5 = 20페이지 신설.
- `src/lib/fireTypes.ts`: 유형 정의, 통화별 시작값(기존 슬라이더 범위의 배수로 환산), Coast FIRE 계산(코스트 목표 금액·달성률·도달 나이·은퇴 시점 자산).
- `src/components/FireTypeCalculator.tsx`: 유형별 계산기(기존 `simulateFire`·`calcFireNumber` 재사용). Coast: 코스트 기준선 vs 내 자산 차트, Barista: 파트타임 소득 반영 목표 금액·일반 FIRE와의 기간 차이, Lean/Fat: 지출 구간 표시.
- 페이지마다 소개·계산 방식·공식·적합한 사람·유의할 점·FAQ 3개(FAQPage JSON-LD)·다른 유형/가이드 링크 포함. `messages/*.json`에 `FireTypes` 네임스페이스 추가(en/ko/ja/es), `nav.calculators`, `home.fireTypesTitle/Subtitle` 추가.
- 상단 메뉴(데스크톱·모바일)에 "계산기" 추가, 홈 하단에 유형 카드 4개 섹션(`home-fire-types.tsx`), 사이트맵에 20페이지 추가(hreflang 포함).
- 기존 메인 계산기·가이드 코드는 수정하지 않음.

**검증**: `tsc --noEmit`, `eslint src` 오류 없음. 로컬 dev에서 4개 언어 렌더링과 수치 직접 확인(코스트 $153,065, 바리스타·린 $735,294, 팻 $2,941,176 — 손계산과 일치), 잘못된 유형은 404. `npm run build` 234/234 페이지 생성.
**백업**: `_backups/firelic_backup_20261024_061612_FIRE유형페이지전`

## 2026-10-23 (추가65) — 노출 상위 3편 제목·설명 보강, 한국어 홈 키워드, www→루트 308 리다이렉트

**배경**: Search Console(8/29~10/20) 노출 상위 페이지 3편(real-estate-vs-index-funds 49회, how-inflation 20회, us-401k 16회)과 검색어(real estate investing vs index funds, roth ira vs traditional ira for early retirement, 파이어족 계산기 등)에 맞춰 제목·설명을 다듬음.

**변경**
- 3편 × 4개 언어(12개 파일) 제목·설명 재작성(모두 70자 미만, 검색어 포함): 예) "Real Estate vs Index Funds for FIRE: A Worked $100K Comparison", "401(k) vs Roth IRA for Early Retirees: Access Before 59½".
- `messages/ko.json` `Seo` 홈 제목·설명·H1에 "파이어족" 키워드 반영.
- Vercel(외부 설정): www.firelic.com → firelic.com 리다이렉트를 307(임시)에서 308(영구)로 변경 완료.

**검증**: 프론트매터 gray-matter 검증, `tsc --noEmit`, `npm run build` 214/214 페이지 생성.
**백업**: `_backups/firelic_backup_20261023_065817_노출상위3편메타전`

## 2026-10-23 (추가64) — 가이드 41편 공식 출처 섹션 + 최종수정일 추가 (4개 언어, 164개 파일)

- 배경: SEO 점검(추가63 보고)의 8번 — 출처·최종수정일이 있는 가이드가 43편 중 2편뿐이었음. 파일럿 2편(what-is-fire, index-fund-investing-for-fire)을 제외한 41편에 확대.
- 작업: 각 가이드 끝에 "참고 자료(Sources and further reading)" 섹션(주제에 맞는 공식·교육 자료 2~3개, 링크 설명은 4개 언어로 번역)과 최종 확인일을 추가하고 frontmatter에 `updatedAt: "2026-10-23"` 기재(화면에 "최종 수정" 표시). 글 본문은 수정하지 않음.
- 출처 선정: 미국(IRS·SSA·CFPB·SEC Investor.gov·BLS·FDIC·HealthCare.gov·Medicare·DOL·NIA·NAIC), 영국(GOV.UK·MoneyHelper), 캐나다(CRA), 호주(ATO·Moneysmart), 일본(금융청 NISA·iDeCo 공식), 한국(국민연금공단·국세청·최저임금위원회), 독일(BZSt), 교육 자료(Bogleheads Wiki, Wikipedia). iDeCo 공식 사이트를 제외한 모든 링크는 WebFetch로 실제 열림을 확인(iDeCo 사이트는 robots 정책으로 자동 조회가 막혀 있어 공식 주소만 확인).
- 검증: `npm run build` 214/214 페이지 생성(MDX 컴파일 포함).

## 2026-10-23 (추가63) — SEO·노출 개선 1차: 홈 메타·H1, 미리보기 이미지, 사이트맵, 제목 길이, 관련 가이드

**배경**: 미구현 작업·SEO 점검 보고(`claude/firelic-unimplemented-and-seo-audit-2026-10-23.md`)의 항목을 가벼운 순서대로 진행.

**변경**
- 홈 `generateMetadata` 신설 + `messages/*.json`에 `Seo` 네임스페이스 추가: 홈 제목·설명을 en/ko/ja/es 언어별로 제공(기존엔 레이아웃의 영어 고정 문구가 전 언어에 노출). 홈에 화면에는 보이지 않는 H1(`sr-only`) 추가.
- `/guides` 목록 페이지 description을 언어별로 추가(기존엔 영어 기본값).
- `src/lib/seo.ts`에 `ogImages(locale)` 추가, 홈·가이드 목록·FAQ·정책 5종에 og:image 명시(페이지가 openGraph를 재정의하면 레이아웃/파일 기반 이미지가 빠지던 문제).
- `src/app/sitemap.ts`: lastmod를 빌드 시각이 아니라 글의 updatedAt/publishedAt으로(고정 페이지는 생략, 홈·가이드 목록은 최신 가이드 날짜), 언어별 대체 주소(hreflang) 추가.
- 가이드 제목 70자 이상 23건 정리(en 7, es 16) — 모두 70자 미만으로.
- `src/components/guides/related-guides.tsx` 신규: 가이드 상세 하단에 같은 카테고리 가이드 3개를 순환 방식으로 연결(43편×4개 언어 일괄, 본문 수정 없음). `guides.relatedTitle` 4개 언어 추가. 대표 이미지 `sizes`를 768px로 갱신.

**검증**: `tsc --noEmit`, `eslint src`, 로컬 dev 렌더링 확인(4개 언어 홈 제목·설명·H1, og:image, 관련 가이드 링크, 사이트맵 204 URL·xhtml 816), `npm run build` 214/214 페이지 생성(마지막 캐시 정리 EPERM은 기존의 무해한 브릿지 오류).
**백업**: `_backups/firelic_backup_20261023_064226_SEO개선1to8전`

## 2026-10-21 — 백업 폴더 단일화·1주일 초과 백업 삭제·백업 방식 수정 (사이트 동작 변경 없음)
- 2026-10-14 이전(1주일 경과) 백업 폴더·압축 파일 삭제. 보존: 10-14 이후 백업, 날짜 없는 보조 자료.
- `.backups`에 있던 `CPU다이어트전_20261018`을 `_backups`로 합치고 `.backups` 폴더 제거.
- 백업 위치를 `_backups/` 한 곳으로 통일(CLAUDE.md 규칙 추가). 새 `automation/make-backup.sh [라벨]`: `_backups/`·`.next*`·`node_modules`·`.git` 제외 rsync 백업(중첩·용량 폭증 방지).
- `automation/publish-guide.command`·`apply-seo-task.command`의 rsync 제외 목록에 `.next*`(.next_old·.next_stale 포함)와 모든 백업 폴더명 추가.
- 불필요 파일 정리: `.DS_Store`·`automation/__pycache__` 삭제, 사용하지 않는 구버전 `src/components/ThemeToggle.tsx.bak` 삭제(사본을 `_backups/삭제전보관_20261021`에 보관).
- 백업: _backups/백업규칙정비전_20261021

## 2026-10-18 (추가62) — Vercel CPU 다이어트: 레이아웃의 요청 헤더 읽기 제거로 대부분의 페이지를 정적으로 제공 (동작 변경 없음)

**배경**
- Moneypick(Hobby) 팀의 Fluid Active CPU가 한도(4h)에 도달. 레이아웃이 `headers()`로 `x-vercel-ip-country`를 읽는 탓에 firelic의 모든 페이지가 요청마다 서버에서 새로 렌더링(함수 CPU 소모)되고 있었음. ExifLens에서 같은 방식으로 먼저 적용·배포해 실제 응답이 `x-vercel-cache: PRERENDER` / `cache-control: public`으로 바뀐 것을 확인한 뒤 같은 절차로 적용.
- 목표: 방문자에게 보이는 동작(언어 선택, 제휴 광고 판정, 무작위 카드, 동의 배너)은 그대로 두고 CPU만 절감.

**변경**
- `src/app/[locale]/layout.tsx`: `headers()` 읽기와 `needsConsent` 계산 제거, `<ConsentBanner />`로 변경.
- `src/components/ConsentBanner.tsx`: 국가를 서버 헤더 대신 `geo-country` 쿠키에서 브라우저가 읽도록 변경(`useSyncExternalStore`). 판정 함수 `needsConsentBanner`는 그대로, 값 없음은 '동의 필요'로 유지.
- `src/middleware.ts`: firelic에는 없던 `geo-country` 쿠키 설정(Vercel `x-vercel-ip-country` → 24시간 쿠키)을 FlyDroneMap/ExifLens의 `src/proxy.ts`와 동일하게 추가. 동의 배너 외에는 이 쿠키를 읽는 곳이 없음.
- `src/app/[locale]/page.tsx`: `export const dynamic = "force-dynamic"` 명시(지금까지처럼 요청마다 생성 — 무작위 가이드/FAQ 카드 유지).
- 제휴 광고 판정(`resolveAffiliateProvider`, `gear-recommendation`)과 언어 라우팅은 변경 없음.

**검증 (격리 복사본, `next build --webpack` — 실제 폴더 `.next`는 건드리지 않음)**
- 경로 표: 변경 전 `/[locale]/*` 9종 전부 동적(ƒ) → 변경 후 홈만 동적, 나머지(about, affiliate-disclosure, contact, faq, guides 및 글, privacy-policy, terms)는 정적(●). 변경 후 빌드 로그의 `DYNAMIC_SERVER_USAGE` 0건.
- `next start` + curl: 정적 페이지는 `x-nextjs-cache: HIT`, `Cache-Control: s-maxage=31536000`이며 `x-vercel-ip-country: DE` 요청에서도 `geo-country=DE` 쿠키가 응답에 실림. 홈은 `private, no-store`(요청마다 생성)이고 새로고침 4회 모두 가이드 카드 구성이 달라짐(무작위 유지).
- 동의 배너(jsdom으로 실제 컴포넌트 구동): DE/de/GB 쿠키 → 표시, KR/US → 미표시, 쿠키 없음 → 표시(기존과 동일하게 '알 수 없음=동의 필요'), 이미 선택(accepted/rejected) → 미표시, '동의' 클릭 → 저장+gtag consent 1회, '거부' 클릭 → 저장만. 서버 렌더 결과는 배너 없음(국가 확인 전에는 그리지 않음). 전 시나리오 PASS.
- 참고: `middleware.ts`는 Next 16에서 `proxy.ts`로 이름을 바꾸라는 경고가 있으나(기존부터), 이번 작업 범위 밖이라 이름은 그대로 둠.

**알려진 한계**
- 푸터 연도(`new Date().getFullYear()`)는 이제 빌드 시점에 고정됨(다음 배포 때 갱신).
- 홈·API·프록시는 계속 CPU를 사용함. 실제 절감량은 배포 후 Vercel Usage 그래프에서 1~2일 관찰해 확인.
- 백업: `.backups/CPU다이어트전_20261018/`

## 2026-10-09 (추가61) — 가이드 글 본문 폭을 exifnd.com과 동일하게 확대

- 배경: 사용자가 스크린샷으로 지적 — firelic 가이드 글 폭이 exifnd.com 가이드보다 좁음. 코드 비교 결과 ExifLens는 `max-w-3xl`(768px), firelic은 `max-w-2xl`(672px).
- 수정: `src/app/[locale]/guides/[slug]/page.tsx`의 `<article>` 컨테이너를 `max-w-2xl` → `max-w-3xl`로 변경(한 줄). 대표 이미지/CTA/목차/진행바는 article 폭을 따라 함께 확대. 모바일은 영향 없음.
- 백업: `_backups/firelic_backup_*_가이드폭확대전/`.

## 2026-10-09 (추가60) — 홈 "이용 방법" 4단계 설명 문구 대폭 보강 (4개 언어)

- 배경: 1번(이용방법 카드화) 완료 후 사용자가 실제 화면 확인 — 각 단계 설명이 1~2줄뿐이라 내용이 부실하다고 지적, 더 풍부하게 보강 요청.
- 수정: `calculator.usageSteps` 4개 항목을 en/ko/ja/es 전부 3~4문장 분량으로 재작성. 실제 계산기 기능(슬라이더 범위, 통화 5종, 결과 카드·차트의 축적기/인출기 구분, 시나리오 A/B 비교, 브라우저 내 계산)을 구체적으로 설명. 4번째 단계에는 FAQ(추가50)와 일관되게 실효세율 역산(gross-up) 계산 방식도 안내. UI 컴포넌트는 변경 없음(카드가 길어진 텍스트를 그대로 감쌈).
- 검증: JSON 유효성, `tsc --noEmit`, `eslint`, `next build`(214페이지 정적 생성) 통과.
- 백업: `_backups/firelic_backup_20261009_130657_이용방법내용보강전/`.
- 참고: 2번(FAQ/흔한 실수 자동 감지 박스)·3번(가이드 40개 확대)은 사용자 요청으로 주간 토큰 한도 리셋 이후로 보류.

## 2026-10-09 (추가59) — 홈 "이용 방법" 섹션 아이콘 카드형 + 신뢰 배지 추가

- 배경: exifnd.com 개편 참고(11장)에서 보류했던 항목 중 1번(가장 가벼운 작업). 기존 세로 번호 목록을 ExifLens의 아이콘 카드 패턴으로 재구성.
- 수정: `src/components/UsageGuideSection.tsx`를 카드형(아이콘+번호, 2열 그리드)으로 재작성(문구는 변경 없음). 제목 아래에 신뢰 배지 행(무료/회원가입 불필요/서버 저장 없음/4개 언어 지원) 추가 — 전부 기존 안내문에 이미 있던 사실 요약, 새 주장 없음. 모바일에서는 마지막 배지 숨김. `messages/{en,ko,ja,es}.json`에 `calculator.trustBadges` 추가.
- 검증: `tsc --noEmit`, `eslint`, `next build`(214페이지 정적 생성) 통과.
- 백업: `_backups/firelic_backup_20261009_125757_이용방법카드화전/`.

## 2026-10-09 (추가58) — 홈 하단 가이드/FAQ 섹션 좌우 폭을 계산기와 통일

- 배경: 사용자가 실제 화면 스크린샷으로 지적 — 계산기(FireCalculator)/맨 아래 광고 영역은 max-w-6xl인데, "가이드 살펴보기"/"자주 묻는 질문" 섹션은 max-w-5xl로 더 좁아 아래로 내려갈수록 좌우 여백이 넓어 보이던 문제.
- 수정: `home-guide-highlights.tsx`, `home-faq-highlights.tsx`의 컨테이너를 max-w-5xl → max-w-6xl로 변경. 면책 문구(DisclaimerFooter)는 가독성 목적의 의도적인 좁은 폭(max-w-3xl)이라 대상에서 제외.
- 검증: `tsc --noEmit`, `eslint`, `next build`(214페이지 정적 생성) 통과.
- 백업: `_backups/firelic_backup_20261009_125148_홈섹션폭통일전/`.

## 2026-10-09 (추가57) — 가이드 상세 읽기 진행률 바 + 타이포그래피 정리

- 배경: exifnd.com이 먼저 적용한 "가벼운 작업 5건" 중 마지막 — 글 내용은 그대로, 화면 표현만 개선.
- 신규 `src/components/guides/reading-progress.tsx`: 화면 맨 위 3px 진행 막대(본문 id=guide-article 기준 scaleX, requestAnimationFrame, 장식용이라 스크린리더에는 숨김).
- `src/app/[locale]/guides/[slug]/page.tsx`: ReadingProgress 추가, 본문 div에 id 부여, prose에 prose-p:leading-8/prose-li:leading-7, H2 상단 여백+하단 구분선, H3 상단 여백, 인용문 강조선, 이미지 둥근 모서리 적용. 제목·본문에는 ko에만 word-break:keep-all + overflow-wrap:break-word(ja 제외, ExifLens와 동일 범위).
- 검증: `tsc --noEmit`, `eslint`, `next build`(214페이지 정적 생성) 통과.
- 백업: `_backups/firelic_backup_20261009_121513_가벼운작업5건전/`.

## 2026-10-09 (추가56) — 홈 한국어 모바일 단어 중간 줄바꿈 방지

- 배경: "가벼운 작업 5건" 4번 — 홈 섹션 버튼 스타일 통일 + 모바일 줄바꿈 수정.
- 사전 점검 결과 "전체보기" 버튼(가이드/FAQ 하이라이트 CTA)은 이미 두 곳 모두 동일한 클래스를 쓰고 있어 스타일 불일치가 없었음 — 통일 작업은 불필요로 확인.
- 수정: `src/app/[locale]/page.tsx`에서 locale === "ko"일 때만 홈 전체 컨테이너(`display:contents`, 레이아웃 영향 없음)에 word-break:keep-all + overflow-wrap:break-word 적용 — 상속 속성이라 FireCalculator·가이드/FAQ 하이라이트 전체에 자동 적용됨. ExifLens와 동일 패턴.
- 검증: `tsc --noEmit`, `eslint`, `next build`(214페이지 정적 생성) 통과.
- 백업: `_backups/firelic_backup_20261009_121513_가벼운작업5건전/`.

## 2026-10-09 (추가55) — 목록·약관류 페이지에 "← 홈으로" 뒤로가기 링크 추가

- 배경: "가벼운 작업 5건" 3번 — firelic에는 목록/정책 페이지 전반에 일관된 뒤로가기 링크가 없었음(ExifLens는 이미 적용).
- 신규 `src/components/back-link.tsx` 공용 컴포넌트. 소개/문의/개인정보/약관/제휴공시(`PolicyPageView` 공유), FAQ, 가이드 목록 페이지 상단에 적용. 홈 화면과 가이드 상세 글(SiteHeader 내비게이션 존재)은 제외.
- 문구는 4개 언어 messages의 `BackNav` 네임스페이스(`home` 키).
- 검증: `tsc --noEmit`, `eslint`, `next build`(214페이지 정적 생성) 통과.
- 백업: `_backups/firelic_backup_20261009_121513_가벼운작업5건전/`.

## 2026-10-09 (추가54) — 전용 404·오류 화면 신설 (4개 언어)

- 배경: "가벼운 작업 5건" 2번 — firelic에 전용 404/오류 화면이 없어, 없는 주소 접속 시 Next.js 기본(영어) 404가 그대로 노출되던 문제.
- 신규 `src/app/[locale]/not-found.tsx`, `src/app/[locale]/error.tsx`. 헤더/푸터는 유지한 채 본문 영역만 사이트 톤(CSS 변수 색상)에 맞춘 안내 화면으로 교체. 404는 홈/가이드/FAQ로, 오류 화면은 다시 시도/홈으로 이동 가능.
- `messages/{en,ko,ja,es}.json`에 `NotFound`·`ErrorPage` 네임스페이스 추가.
- 검증: `tsc --noEmit`, `eslint`, `next build`(214페이지 정적 생성, `/_not-found` 포함) 통과.
- 백업: `_backups/firelic_backup_20261009_121513_가벼운작업5건전/`.

## 2026-10-09 (추가53) — 가이드 목록 "더보기" 숨김 카드 DOM 노출 버그 수정

- 배경: GPT 진단서 검토 중 발견한 exifnd.com의 동일 버그(claude/exiflens-guide-list-showmore-dom-2026-10-09.md)를 firelic `src/components/guides/guide-category-section.tsx`에서도 코드 대조로 확인 — 접힌 상태에서 `.slice()`로 배열 자체를 잘라내 숨겨진 가이드 카드가 HTML에 전혀 존재하지 않아, 검색 로봇이 "더보기" 버튼을 누르지 않는 한 해당 가이드들이 색인에서 빠지고 있었음.
- 수정: 모든 카드를 항상 렌더링하고, 접힌 상태의 초과 카드만 Tailwind `hidden` 클래스로 시각적으로만 숨김. 화면 동작(표시 개수, 더보기/접기)은 기존과 동일.
- 검증: `tsc --noEmit`, `eslint` 통과.
- 백업: `_backups/firelic_backup_20261009_121513_가벼운작업5건전/`.
- 참고: 이 5건은 GPT 애드센스 재신청 진단서(2026-10-09) 검토 후 exifnd.com 개편 문서를 참고해 뽑은 "가벼운 작업" 묶음(추가53~57)으로, 사용자 승인("그대로 진행해줘") 후 순서대로 진행함.

## 2026-10-09 (추가52) — 개인정보처리방침 문구를 실제 상태와 일치시킴

- 배경: GPT 기반 애드센스 재신청 진단서(2026-10-09) 지적 — "정책 문구와 실제 구현이 일치하는지 확인" 필요.
- 실제 코드 확인: GA4(`GoogleAnalytics.tsx`)는 이미 설치되어 사용 중, AdSense는 `AdSlot.tsx`의 `ADSENSE_APPROVED = false` 플래그로 아직 비활성 상태.
- 수정(en/ko/ja/es 4개 언어): "구글 애널리틱스를 사용할 수 있습니다"(may use) → "사용하고 있습니다"(확정형)로 변경. "구글 애드센스 광고가 표시될 수 있습니다" → "현재는 표시하지 않으며, 승인 후 표시될 수 있다"로 현실에 맞게 변경. privacy 섹션 updated 날짜를 2026-10-09로 갱신.
- 검증: `tsc --noEmit`, `eslint` 통과.
- 백업: `_backups/firelic_backup_20261009_정책문구현실화전/`.

## 2026-10-09 (추가51) — 핵심 가이드 2종에 저축→투자 여정 안내·공식 출처·최종수정일 보강 (파일럿)

- 배경: GPT 진단서의 "콘텐츠 독창성/출처 부족" 지적 + 사용자 피드백("저축만 있고 투자로 불려나가는 A to Z 여정이 안 보인다. 일반 사용자라면 이탈할 것 같다"). 42개 가이드 전수 확인 결과 `updatedAt` 0건, 본문 내 공식 출처 링크 0건(이미지 출처 링크만 존재) 확인.
- 파일럿 대상: `what-is-fire`, `index-fund-investing-for-fire` 가이드, en/ko/ja/es 4개 언어 전체(총 8개 파일).
- 추가 내용: ① `updatedAt: "2026-10-09"` 프런트매터 추가, ② 본문 내 실제 공식 출처 링크 추가(Trinity Study 위키백과, SEC investor.gov의 인덱스펀드·운용보수율 설명 — WebFetch로 접속 확인 후 반영), ③ 가이드 하단에 "FIRE 여정의 다음 단계" 섹션 신설(개념→저축률→투자→인출전략 4단계 다음 가이드 링크).
- `/guides` 목록 페이지(`src/app/[locale]/guides/page.tsx`) 상단에 "처음이신가요? 이 순서로 FIRE 여정을 따라가보세요" 로드맵 박스 신설 — 42개 가이드 중 핵심 4개를 순서대로 안내.
- 가이드 상세 페이지(`src/app/[locale]/guides/[slug]/page.tsx`)에 최종수정일 표시 UI 추가(`updatedAt`이 `publishedAt`과 다를 때만 노출, 번역 키 `guides.updatedLabel` 4개 언어 추가). JSON-LD `dateModified`는 기존에 이미 `updatedAt`을 참조하고 있어 로직 변경 없음.
- 검증: `tsc --noEmit`, `eslint`, `next build`(214페이지 정적 생성) 모두 통과.
- 백업: `_backups/firelic_backup_20261009_가이드보강파일럿전/`.
- 다음 단계: 이 파일럿 검토 후 나머지 40개 가이드로 확대 여부 결정.

## 2026-10-09 (추가50) — FAQ의 FIRE 목표금액 계산 설명을 실제 공식과 일치시킴

- 배경: GPT 기반 애드센스 재신청 진단서(2026-10-09)가 "계산기와 FAQ의 공식 설명이 불일치할 수 있다"고 지적. 코드 확인(`src/lib/fireCalculations.ts`) 결과 실제로 FIRE 목표금액은 `연간지출 / (1 - 유효세율) / 인출률`로 세금을 역산(gross-up) 반영하는데, FAQ에는 세율 설명이 전혀 없어 계산기 결과와 다르게 보일 수 있는 실제 문제로 확인됨.
- 같은 진단서의 다른 우려 사항(입력값 경계 테스트, 비활성 제휴 링크 표시)은 코드 확인 결과 이미 안전하게 처리되어 있어 조치 불필요로 판단(슬라이더 min/max로 입력 자체가 제한됨, 제휴 배너는 `<a>`가 아닌 비활성 `<span>`으로 렌더링).
- 수정: en/ko/ja/es 4개 언어 FAQ 답변에 유효세율 역산 설명 추가.
- 검증: JSON 유효성, `tsc --noEmit` 통과.
- 백업: `_backups/firelic_backup_20261009_113340_FAQ공식문구수정전/`.

## 2026-10-07 (추가49) — favicon.ico를 firelic 로고로 교체

- 배경: 키 파일(txt)·`ads.txt`처럼 HTML이 아닌 파일을 주소창에 직접 열면 브라우저가 사이트 루트의 `/favicon.ico`를 찾는데, `src/app/favicon.ico`가 프로젝트 생성 당시의 Next.js 기본 템플릿 아이콘 그대로여서 해당 아이콘이 표시됨. 일반 페이지는 `src/app/icon.svg`(firelic 로고)가 지정돼 있어 정상이었음.
- 수정: `src/app/icon.svg`와 동일한 로고(초록 원 + 상승 화살표 + 주황 점)로 `src/app/favicon.ico`를 새로 생성해 교체(16·32·48px 3종 포함, 5.6KB). `icon.svg` 및 아이콘 지정 코드는 변경 없음.
- 확인: 각 크기를 이미지로 렌더링해 로고 형태가 유지되는지 확인. 코드·빌드 영향 없음(정적 파일 1개 교체).
- 백업: `_backups/favicon_20261007/`(기존 favicon.ico 포함).
- 참고: 브라우저가 파비콘을 오래 캐시하므로 배포 후에도 한동안 이전 아이콘이 보일 수 있음(새로고침·시크릿 창으로 확인).
- 대상: firelic만(ExifLens·FlyDroneMap은 이미 자체 파비콘이 정상 표시됨).

## 2026-10-07 (추가48) — IndexNow 기준 주소를 www 없는 주소로 통일·보강

- 배경: 세 사이트 모두 www 없는 주소(apex)로 통일됨. firelic의 `automation/indexnow-submit.py` 기준 주소(`SITE_BASE`)와 `.env.example`이 이전 www 주소로 남아 있어 보정.
- firelic: `SITE_BASE`를 `https://firelic.com`으로, 로컬 `.env.example`(gitignore 대상이라 커밋에는 포함되지 않음)의 `NEXT_PUBLIC_SITE_URL`과 설명 주석을 `https://firelic.com` 기준으로 수정.
- 보강(3개 사이트 공통): 사이트맵에서 읽은 주소의 호스트가 기준 주소와 다르면(예: www 여부 차이) 호스트를 기준 주소로 맞춰서 전송. 경로·쿼리는 그대로 유지하며, 달라진 경우 로그에 한 번 안내. IndexNow는 키 파일과 같은 호스트의 주소만 받으므로, 배포 환경의 `NEXT_PUBLIC_SITE_URL` 값과 무관하게 항상 `https://firelic.com` 기준으로 전송됨.
- 시험: 가짜 서버(사이트맵 주소 호스트 127.0.0.1 ↔ 기준 주소 localhost)로 3개 사이트 모두 전송 호스트·keyLocation·주소 목록이 기준 주소로 정규화되는 것을 확인. `py_compile` 통과. 실제 사이트·api.indexnow.org에는 전송하지 않음.
- 백업: `_backups/indexnow-host_20261007_100049/`.
- 영향: 발행 스크립트·키 파일·사이트 코드는 변경 없음. 10월 발행 일시중지 상태이므로 첫 실제 전송은 발행 재개 후.

## 2026-10-07 (추가47) — IndexNow 적용 (Bing·Naver·Yandex 등에 새 글 즉시 알림)

- 배경: Bing 웹마스터도구에 3개 사이트와 사이트맵을 등록해 노출이 시작됨. IndexNow(https://www.indexnow.org)는 글이 추가·수정될 때 Bing·Naver·Yandex·Seznam·Yep·Amazon 등 참여 검색엔진에 주소를 직접 알려 주는 방식이며, 한 번 알리면 참여 엔진 전체에 공유됨(Google은 미참여 — 기존 사이트맵·서치 콘솔 경로는 그대로 유지).
- 키 파일: `public/d0fd8b4d49794cd2bebd2b39fa67ba5e.txt` 추가(내용은 키 한 줄, 사이트 루트 `https://firelic.com/d0fd8b4d49794cd2bebd2b39fa67ba5e.txt`로 서비스). 키는 공개 값이며 사이트마다 다름. 언어 경로 처리(`proxy.ts`/`middleware.ts`)는 점(.)이 있는 경로를 처리 대상에서 제외하므로 영향 없음.
- 제출 스크립트: `automation/indexnow-submit.py` 신규(파이썬 표준 라이브러리만 사용). `--slugs <슬러그...>`로 새 가이드(전 언어) + 언어별 가이드 목록 페이지를 알리거나 `--urls <경로...>`로 임의 주소를 알림. 배포가 끝나 새 글이 사이트맵에 나타날 때까지 최대 20분 기다리고, 키 파일과 각 글 주소가 실제로 열리는지(200) 확인한 주소만 `https://api.indexnow.org/indexnow`로 전송. `--dry-run`(전송 없이 확인), `--detach`(백그라운드 분리) 지원. 기록: `~/Library/Logs/firelic-indexnow.log`. 어떤 오류가 나도 발행 자체에는 영향 없음.
- 발행 연동: `automation/publish-guide.command`의 `git push` 성공 직후 `indexnow-submit.py --detach --slugs …`를 호출(1건 처리 구조). push가 실패하면 호출하지 않음. 백그라운드로 완전히 분리되어 터미널 창은 기존처럼 자동으로 닫힘. 스크립트 자신은 삭제하지 않고 `git add -A`도 사용하지 않음(기존 동작 그대로).
- 검증: 가짜 서버(사이트맵·키 파일·접수 주소)로 시험 — 배포 대기 후 전송, `--dry-run` 비전송, 존재하지 않는 글은 전송 안 함·종료코드 1, 404 주소 제외, `--detach` 즉시 반환(19ms) 모두 통과. `bash -n`·`py_compile` 통과. 실서버 전송은 push·배포 후 첫 발행 때 처음 일어남.
- 운영 메모: IndexNow 공식 권고에 따라 "IndexNow 사용 시작 이후에 추가·수정·삭제된 주소"만 알림. 같은 주소를 하루에 여러 번 반복 전송하지 말 것(다시 보낼 때는 5분 이상 간격). 10월은 자동 발행 일시중지 상태라 첫 전송은 발행 재개 후.
- 되돌리려면: `public/d0fd8b4d49794cd2bebd2b39fa67ba5e.txt`, `automation/indexnow-submit.py` 삭제 + `publish-guide.command`의 "IndexNow 알림" 블록 제거. 작업 전 백업: `_backups/indexnow_20261007_*/`.

## 2026-10-02 (추가46) — 가이드 글 취소선 오표시 버그 수정 (물결표 `~` 범위 표기)

- 배경: exifnd.com에서 발견된 가이드 글 취소선 오표시 문제를 3개 사이트 공통으로 점검. 원인은 `src/lib/guides.ts`의 `remark-gfm` 기본값(`singleTilde: true`)이 `~` 하나만 있어도 취소선으로 해석해, "10~15%"처럼 범위 표기를 쓴 문단에서 두 `~` 사이가 통째로 취소선이 되고 `~` 문자도 사라지는 것. 원문 단어는 삭제된 적 없음.
- 점검 결과(firelic): 18개 글(ko 17, ja 1) 25곳 영향. `~~` 취소선을 의도적으로 쓴 글 0건. 상세는 `claude/guide-strikethrough-tilde-bug-audit-2026-10-02.md`.
- `src/lib/guides.ts`: `remarkPlugins: [remarkGfm]` → `[[remarkGfm, { singleTilde: false }]]` (`~~`만 취소선). 콘텐츠 파일은 수정하지 않음. 앞으로 발행되는 글에서도 재발하지 않음.
- 검증: `npx tsc --noEmit`, `npx eslint src/lib/guides.ts` 통과. 실제 MDX→HTML 렌더링으로 전체 172개 가이드 파일 확인 — `<del>` 0건, `~` 개수 원문과 일치, 렌더 오류 0건. 브라우저 화면 확인은 못 했으므로 배포 후 `/ko/guides/asset-allocation-by-fire-stage`에서 취소선이 사라졌는지 확인 필요.

## 2026-10-02 (추가45) — 방문자 카운터에 봇 전용 집계 추가 (exiflens 이식) + 누락 봇 보강

- 배경: 검색엔진·AI 크롤러가 페이지 스크립트를 실행하면서 방문자 카운터를 올려 실제 사용자 수와 GA4 수치가 어긋날 수 있음. exiflens에서 먼저 적용·배포한 봇 전용 집계(`385dcd1`)를 이 사이트에도 적용.
- `src/lib/visitor-counter.ts`: 봇 전용 Redis 키(`firelic:bot_count`, `firelic:bot_count:daily:<KST날짜>`)와 `getBotCounts`/`incrementBotCounts` 추가(일별 키 2일 TTL).
- `src/app/api/visitor-count/route.ts`: 봇 접속 정보면 봇 카운터만 증가, 방문자 수는 증가시키지 않음. 개발자 쿠키·로컬 접속은 기존대로 읽기만 수행. `botDaily`/`botTotal`은 `dev_exclude` 쿠키가 있을 때만 응답에 포함.
- `src/components/VisitorCounter.tsx`: 응답에 봇 수치가 있을 때만 "(Bots today N · Total M)" 표시(일반 방문자에게는 안 보임).
- 봇 판별 목록: exiflens의 기존 목록에 `Mediapartners-Google`(애드센스 크롤러), `Google-InspectionTool`(서치콘솔 URL 검사), `HeadlessChrome`, `Lighthouse`(PageSpeed), 다음 검색 로봇 `Daumoa`(및 `daum/숫자` 형식)를 추가. 다음 앱 안에서 열린 페이지의 접속 정보에는 `DaumApps/<버전>`이 들어 있어 실제 사용자이므로, `daum` 단독 패턴은 넣지 않음(시험으로 DaumApps는 사람, Daumoa는 봇으로 분류됨을 확인).
- 검증: `npx tsc --noEmit`, `npx eslint` 통과. 사람 8종·봇 9종 접속 정보 단위 시험 통과. 로컬 접속은 읽기 전용 분기가 먼저라 증가 경로는 로컬 시험 불가(exiflens 배포 코드와 동일). 이전 집계 값은 소급 분리되지 않음. 배포 후 `?dev=<토큰>` 접속 시 푸터에 봇 수치 표시.

## 2026-09-30 (추가44) — 푸터 공유 메뉴를 위로 열기 + 가이드 "더보기" 펼침 상태 뒤로가기 유지

- 배경: 푸터의 공유하기 메뉴가 버튼 아래로 열려 페이지 하단이 늘어남 / 가이드 목록에서 "더보기"로 펼친 뒤 글을 보고 뒤로가기를 하면 닫힘 상태로 초기화됨(펼침 여부가 컴포넌트 내부 `useState`에만 있었음).
- `src/components/share-button.tsx`: `menuPlacement`("bottom"|"top", 기본 "bottom") 옵션 추가. `SiteFooter.tsx`의 홈 푸터 공유 버튼에만 `"top"` 적용(다른 위치는 변화 없음).
- `src/components/guides/guide-category-section.tsx`: 카테고리별 펼침 상태를 `sessionStorage`(`guides-expanded:<카테고리명>`)에 저장하고 화면이 그려지기 전(`useLayoutEffect`)에 복원. URL 변화 없음(SEO 영향 없음), 탭을 닫으면 초기화, 저장소 오류는 무시.
- 검증: `npx tsc --noEmit`, `npx eslint` 통과. 실제 Chromium(Next 16.3.2 최소 재현 앱)으로 뒤로가기 후 펼침 유지·스크롤 복원·새로고침 유지·새 세션 닫힘 시작 확인, 대조군(기존 코드)은 닫힘으로 재현됨. 로컬 dev 서버(3031)에서 `/ko`, `/ko/guides`, `/en/guides` 200 확인.

## 2026-09-30 (추가43) — 로컬(개발 환경) 접속은 방문자 수·GA4에서 항상 제외

- 배경: 운영자 본인의 접속이 방문자 수·GA4에 잡히면 실제 사용자 유입을 정확히 볼 수 없음. 로컬 `.env.local`이 실서버와 같은 Upstash Redis를 가리켜 `?dev=` 없이 여는 로컬 접속도 집계에 반영될 수 있었음.
- `src/app/api/visitor-count/route.ts`: `NODE_ENV === "development"`이거나 호스트가 `localhost`/`127.0.0.1`/`[::1]`이면 쿠키와 관계없이 증가 없이 읽기만 수행(기존 `dev_exclude` 쿠키 제외 유지).
- `src/components/GoogleAnalytics.tsx`: `gtag('config')`를 `dev_exclude` 쿠키가 없고 호스트가 로컬이 아닐 때만 실행. (로컬 `.env.local`에는 GA 측정 ID가 없어 로컬에서는 원래 GA가 로드되지 않음 — 측정 ID를 넣어도 안전하도록 한 것.)
- 실서버 동작 변경 없음. 실서버 제외는 기존대로 각 도메인에서 `?dev=토큰` 접속으로 쿠키 발급(브라우저·기기별 1회, 유효 1년). Vercel 확인(값 미열람): `DEV_EXCLUDE_TOKEN`이 Production·Preview에 등록됨.
- 검증: `npx tsc --noEmit`, `npx eslint` 통과. 로컬 dev 서버 + 가짜 KV 서버로 localhost·127.0.0.1 요청 모두 `get`만 발생, `incr`/`expire` 0건.

## 2026-09-30 (추가42) — 공유하기 기능 추가 (exifnd.com 파일럿을 이식)

- 배경: 3개 사이트 공통 "공유하기" 기능(계획서 `claude/social-share-feature-plan.md`)을 exifnd.com에서 먼저 적용·검증·배포한 뒤 이 사이트에 이식. 사용자가 이식 범위(홈·가이드, 계산기 결과 공유는 제외)를 확인해 승인.
- `src/components/share-button.tsx` 신설: exifnd.com의 공용 컴포넌트를 이 사이트에 맞게 이식(shadcn 버튼 대신 이 사이트의 색상 변수 `--color-*` 체계로 스타일링). 기능은 동일 — 기기 공유(지원 시)·링크 복사·X·Facebook·카카오톡. 카카오 SDK는 방문자가 공유 메뉴를 열 때만 지연 로드하며, 이미지가 없는 페이지는 카카오 텍스트형 메시지로 자동 대체.
- 가이드 상세 페이지: 발행일 줄 오른쪽에 공유 버튼(대표 이미지가 있으면 카카오 미리보기 이미지로 사용).
- 홈페이지: `SiteFooter.tsx`를 클라이언트 컴포넌트로 전환해 홈(`/`)에서만 "문의하기"와 RSS 아이콘 사이에 공유 버튼(ghost 스타일) 노출. 다른 페이지 푸터는 기존과 동일. 공유 제목/설명은 `calculator.title`/`calculator.subtitle`을 재사용.
- 4개 언어(en/ko/ja/es) 메시지에 `Share` 네임스페이스 신규 추가.
- 실제 카카오 키와 로컬 `NEXT_PUBLIC_SITE_URL=http://localhost:3030`은 git에 올라가지 않는 `.env.local`에만 설정. (`.env.example`은 이 저장소에서 `.gitignore`의 `.env*` 규칙에 걸려 추적되지 않는 파일이라 안내 문구만 로컬에 추가하고 커밋에는 포함하지 않음.)
- 계산기 결과를 링크에 담아 공유하는 기능(URL 상태 동기화)은 사용자 결정으로 이번에는 제외 — 추후 별도 작업.
- 검증: `npx tsc --noEmit`, `npx eslint` 통과. 로컬 dev 서버(port 3030) curl 스모크 테스트에서 `/ko`·`/en`(홈), 가이드 상세(ko/ja)는 공유 버튼 노출 + 200, `/ko/faq`·`/es/about`은 버튼 없음 + 200, 홈 푸터에서 버튼이 "문의하기"와 RSS 사이에 있는 것을 응답 HTML로 확인.
- 참고: 검증 중 `.next`를 옮겨둔 임시 폴더 이름이 `.gitignore` 패턴(`.next_stale*`)에 맞지 않으면 Tailwind가 그 안의 캐시 파일을 읽다 CSS 파싱 오류(500)가 난다는 것을 확인 — 반드시 `.next_stale_*` 이름으로 옮길 것.

## 2026-09-27 (추가41) — 홈페이지 가이드/FAQ 하이라이트 무작위 노출로 개선

- 배경: `claude/guide-highlights-and-faq-highlights-rollout-guide.md` 문서 참고 — 형제 프로젝트 ExifLens에 이미 적용된 두 가지 홈페이지 개선(가이드 하이라이트 3→6개 무작위 노출, FAQ 하이라이트 섹션 신규 추가)을 firelic에도 적용 요청받음. firelic은 아직 조사되지 않은 상태였으므로 문서의 ExifLens 코드는 참고 패턴으로만 삼고 실제 코드 구조(단일 FAQ 네임스페이스 `Faq.items`, CSS 변수 기반 스타일)를 먼저 조사한 뒤 진행. 무작위 노출 개수는 사용자에게 직접 확인(가이드 6개, FAQ 5개).
- **가이드 하이라이트 개선**: `src/components/home-guide-highlights.tsx`에 Fisher-Yates 셔플 헬퍼(`pickRandomGuides`) 추가, 고정 `.slice(0, 3)` → 무작위 6개 노출로 변경.
- **FAQ 하이라이트 섹션 신규 추가**: `src/components/home-faq-highlights.tsx` 신규 생성 — `/faq` 페이지와 동일한 `Faq.items`(현재 8개, 영어 기준) 중 5개를 무작위로 뽑아 홈페이지에도 노출(`pickRandomFaqs`). 노출된 5개 항목으로만 범위를 한정한 `FAQPage` JSON-LD 포함(전체 8개를 넣지 않음 — 구글 가이드라인 준수). ExifLens는 다중 소스(도구별 FAQ)를 취합하는 구조였으나 firelic은 단일 네임스페이스라 취합 로직 없이 바로 구현.
- `messages/{en,ko,ja,es}.json`의 `home` 네임스페이스에 `faqHighlightsTitle`/`faqHighlightsSubtitle`/`faqHighlightsCta` 번역 키 추가.
- `src/app/[locale]/page.tsx`에 `<HomeFaqHighlights locale={locale} />`를 `<HomeGuideHighlights>` 바로 아래에 추가.
- **작업 전 백업**: `_backups/backup_20260927_141738_guide_faq_highlights/`
- **검증**: `npx tsc --noEmit`(0 errors), `npx eslint src`(0 errors). 로컬 dev 서버(포트 3030)를 직접 띄워 en/ko/ja/es 4개 로케일 전부에서 가이드 링크 6개, `FAQPage` JSON-LD의 `mainEntity` 정확히 5개인 것을 curl + 파싱으로 확인. 같은 페이지를 재요청했을 때 노출되는 가이드 조합이 달라지는 것도 직접 확인(무작위 동작 검증).
- **커밋**: `5c17c16`. push 스크립트 전달함.
- **남은 절차(사용자 진행)**: 전달된 push 스크립트 실행 → Vercel 배포 확인 → 홈페이지 하단에서 가이드 하이라이트/FAQ 하이라이트 섹션이 새로고침마다 다른 조합으로 잘 보이는지 육안으로도 확인 권장.

## 2026-09-27 (추가40) — 구글 크롤링/색인 정밀 점검 + hreflang(언어별 대체 URL) 유실 버그 수정

- 배경: 구글(제미나이)이 작성한 firelic.com SEO 진단 보고서를 사용자가 공유. 다만 사용자 요청은 "그 보고서대로 진행"이 아니라 "구글봇이 실제로 잘 크롤링·색인할 수 있도록 필요하면 직접 진단해서 조치"하는 것이었음. 받은 보고서는 실제 코드 구조(`app/[lang]`, 2개 언어 가정 등)와 맞지 않는 일반적인 템플릿성 진단으로 판단, 그대로 적용하지 않고 실제 배포본/로컬 dev 서버를 직접 점검.
- **점검 결과 (문제 없음 확인)**: robots.txt(`Allow: /`, 정상), sitemap.xml(4개 언어 × 80개 = 320개 URL 정상 생성), JSON-LD(WebApplication) 이미 구현됨 — 이 세 가지는 지난 보고서가 지적한 대로 손댈 필요 없었음.
- **새로 발견한 실제 버그**: `src/app/[locale]/layout.tsx`는 `alternates.languages`(hreflang)를 4개 로케일 전부에 대해 설정하지만, Next.js는 layout과 page의 `metadata.alternates`를 깊은 병합하지 않고 page 쪽이 정의하면 통째로 덮어씀. `about`/`privacy-policy`/`terms`/`affiliate-disclosure`/`contact`/`faq`/`guides`(목록) 7개 페이지(지난주 canonical 버그를 고치며 각자 `generateMetadata`를 추가했던 페이지들)와 가이드 상세 페이지(`[slug]`)가 전부 `alternates: { canonical }`만 반환하고 있어 hreflang이 전부 유실된 상태였음. 로컬 dev 서버(localhost:3030) 실제 렌더링으로 확인: `/en`(홈)은 hreflang 4개 정상, `/en/about`·`/en/guides/what-is-fire`는 canonical만 있고 hreflang 0개. 사이트맵 320개 URL 중 약 176개(정책 7종 + 가이드 37개, 각 4개 언어)가 영향을 받는 규모였음 — 지난주 발견한 canonical 오류보다 범위가 넓음.
- **수정**: `src/lib/seo.ts`에 `languageAlternates(path)` 공용 함수 추가(4개 로케일에 대한 hreflang 맵 생성). 위 8개 페이지의 `generateMetadata`에서 canonical과 함께 `languages`도 채우도록 수정 — 가이드 상세 페이지는 매일 자동 발행되는 신규 글에도 공용 함수를 통해 자동 적용됨.
- **작업 전 백업**: `_backups/backup_20260927_090211/`
- **검증**: `npx tsc --noEmit`(0 errors), `npx eslint src`(0 errors). 로컬 dev 서버(포트 3030)를 직접 띄워 about/faq/guides 목록/가이드 상세 페이지 전부에서 hreflang 4개(en/ko/ja/es)가 정상 출력되는 것을 curl + grep으로 직접 확인.
- **커밋**: `d5b38fd`. push 스크립트 전달함.
- **남은 절차(사용자 진행)**: 전달된 push 스크립트 실행 → 배포 확인 → 며칠 뒤 Search Console에서 색인 현황 변화 재확인.

## 2026-09-23 — 로컬 dev 서버 포트 3030으로 고정 (3개 프로젝트 공통 포트 충돌 방지)

- 배경: exiflens/flydronemap/firelic 3개 형제 프로젝트가 모두 `next dev` 기본 포트(3000)를 그대로 사용해, 동시에 여러 프로젝트의 dev 서버를 띄우면 나중에 실행한 쪽이 자동으로 3001/3002 등으로 밀려나 "어느 터미널이 어느 프로젝트인지" 혼동되는 문제가 반복 확인됨(flydronemap 2026-09-23 "사이트 전체 점검" 항목에서도 이 문제로 확인이 꼬인 사례 발생). "💼 프로젝트 공통 작업" 대화방에서 3개 프로젝트에 동일 패턴으로 일괄 적용.
- **수정**: `package.json`의 `dev:plain`(`next dev`)에 `-p 3030` 추가, `scripts/dev-open.mjs`가 실제 spawn하는 `next dev` 호출과 Chrome 자동 오픈 실패 시 폴백 URL(`FALLBACK_URL`)도 3030으로 동기화(firelic README.md에는 관련 안내가 없어 별도 수정 불필요). 포트 배정(서로 겹치지 않음): exiflens=3010, flydronemap=3020, firelic=3030.
- **검증**: `package.json` JSON 유효성, `node --check scripts/dev-open.mjs` 구문 검증 통과. 3개 저장소의 dev 서버를 동시에 기동해 각각 지정 포트에서 정상 응답하는 것을 스모크 테스트로 확인(서로 포트 충돌 없음을 직접 검증).
- **커밋**: `0bfe6a1` "fix(dev): firelic 로컬 dev 서버 포트를 3030으로 고정 (형제 프로젝트 포트 충돌 방지)"
- **다음 단계**: push → 이후 `npm run dev`로 이 프로젝트를 실행하면 항상 3030번 포트로 뜸(exiflens/flydronemap과 동시에 띄워도 더 이상 충돌 없음).

## 2026-09-22 (추가39) — 애드센스 재검토 전 정책/안내 페이지 canonical·title 버그 수정

- 배경: 애드센스가 "가치가 별로 없는 콘텐츠"(thin/duplicate content) 사유로 반려 이메일을 보냄. 즉시 재검토를 요청하기 전에 Google Search Console 데이터를 함께 확인 — 3개월간 노출 118회 대비 클릭 0회(평균 게재순위 60위)로 아직 실사용자 유입이 거의 없는 상태였고, "페이지 색인 생성 > 크롤링됨 - 현재 색인이 생성되지 않음" 목록 16개 URL 중 `/en/contact`, `/en/affiliate-disclosure`, `/es/guides` 등 정책/안내 페이지가 다수 포함되어 있어 원인을 직접 코드에서 확인함.
- **원인 확인**: `about`, `privacy-policy`, `terms`, `affiliate-disclosure`, `contact`, `faq`, `guides`(목록) 총 7개 페이지가 각자의 `generateMetadata`를 갖고 있지 않아, 상위 레이아웃(`src/app/[locale]/layout.tsx`)의 기본 메타데이터를 그대로 물려받고 있었음 — title은 항상 "FIRE Calculator — Retire Early Planner"(홈페이지와 동일), canonical은 항상 해당 로케일의 홈페이지 URL. 실제로 `https://www.firelic.com/en/affiliate-disclosure`를 직접 열어 확인한 결과 본문은 정상 콘텐츠인데 canonical 태그가 홈페이지(`https://firelic.com/en`)를 가리키고 있어, 구글이 이 페이지들을 홈페이지의 중복으로 판단하고 별도 색인을 보류했을 가능성이 높음. (참고: `/guides/what-is-fire`처럼 언어 접두사 없는 URL도 같은 목록에 있었지만, 이는 `localePrefix: "always"` 설정에 따라 `/en/guides/what-is-fire`로 정상 리다이렉트·canonical 처리되고 있어 문제 아님으로 확인.)
- **작업 전 백업**: `_backups/backup_20260922_003621/`
- **수정**: 위 7개 페이지에 가이드 상세 페이지(`src/app/[locale]/guides/[slug]/page.tsx`)와 동일한 패턴으로 `generateMetadata`를 추가 — 각 페이지가 자신의 title/description(정책 페이지는 `content/policies/*.ts`의 첫 문단, FAQ/가이드 목록은 next-intl 번역 텍스트)과 자기 자신을 가리키는 canonical URL을 갖도록 수정.
- **검증**: `npx tsc --noEmit`(오류 0건), `npx eslint src`(오류 0건). (로컬 `npm run build`는 브릿지 환경의 `.next` 폴더 삭제 권한 제약으로 EPERM 발생 — 기존에도 확인된 무관한 현상. 실제 빌드 검증은 Vercel 배포 시 수행됨.)
- **커밋**: `8db0338` ("fix(seo): 정책/안내 6개 페이지 + 가이드 목록 페이지에 개별 generateMetadata 추가")
- **다음 단계**: push 후 배포되면 Search Console에서 해당 URL들에 대해 색인 생성 요청 → 1~2주 재인덱싱/실유입 여부 관찰 → 애드센스 재검토 요청 여부 결정. 클릭 0회 문제 자체는 이 수정만으로 즉시 해결되지 않으므로, 재검토는 이 관찰 기간을 거친 뒤 진행하기로 함(즉시 재검토 요청은 보류).

## 2026-09-20 (추가38) — "실전 자산증식 전략" 카테고리 신설 + 콘텐츠 방향 전면 전환

- 배경: 사용자가 현재까지 발행된 가이드들(특히 "FIRE 운동의 기원과 역사" 같은 개념 설명 위주 글)이 겉도는 느낌이라 운영자인 본인조차 보고 싶지 않다는 강한 피드백을 줌. 방문자가 사이트를 찾는 진짜 이유는 "내 소득/자산 상황에서 실제로 어떻게 자산을 굴려야 빠르게 은퇴할 수 있는지"이므로, 시급 1만원 직업이나 월급 300/400만원처럼 구체적인 소득 구간, 주식·예적금·코인·보험 등 실제 금융상품 비교 같은 실전적인 내용으로 방향을 바꾸고, 발행 대기열을 사용자가 중단을 요청하기 전까지 계속 채워나가길 원함
- 안전 확인: 사용자는 자산운용 전문가가 아니고 사이트는 투자 자문업이 아니므로, 콘텐츠는 특정 종목·코인·상품을 단정적으로 추천하지 않고 "예를 들어 ~라면 이렇게 나눠 생각해볼 수 있다"는 예시·비교 형식으로만 작성하기로 사용자와 합의(기존 "투자 자문이 아니다" 면책 문구와 일관성 유지)
- 수정: `src/lib/guides.ts` — `CATEGORY_ORDER`에 "Practical Wealth-Building Strategies"(실전 자산증식 전략) 카테고리 추가(FIRE Basics & Concepts 바로 다음 순서)
- 수정: `automation/guide-topics-queue.json` — 위 카테고리로 신규 주제 25개(order 25~49) 추가: 소득 구간별 전략(최저임금/월급 300·400만원), 금융상품 비교(주식·예적금·코인·보험·부동산 조각투자·ETF), 실전 의사결정(빚 상환 vs 투자, 부수입 vs 지출 절감, 신용점수·대출 활용, 자동이체 습관화 등). description 필드도 최신 카테고리 목록과 향후 작성 방향으로 갱신
- Claude Code Remote 예약 작업(`trig_019Qtn3nfb5UzbustuAT86et`) 프롬프트 갱신: (1) 카테고리 무관하게 앞으로 모든 신규 글은 개념 설명보다 구체적 소득·시나리오 기반 실전 예시를 우선하도록 지시, (2) 특정 상품/종목/코인을 단정적으로 추천하지 않고 예시·비교 형식만 쓰도록 명시, (3) 원화 기준 구체적 금액이 들어간 주제는 다른 언어판에서 기계적 직역 대신 그 나라 독자에게 맞는 소득 구간으로 각색하도록 안내, (4) 미발행 주제가 5개 이하로 남으면 최종 보고에 경고를 포함하도록 추가(향후 보충 필요 시점을 놓치지 않기 위함)
- 검증: `npx tsc --noEmit`(오류 0건), `npx eslint src`(오류 0건), `guide-topics-queue.json` JSON 유효성 확인, 신규 슬러그 25개 기존 슬러그와 중복 없음 확인
- 작업 전 `_backups/backup_20260920_230722/`로 백업 생성
- 커밋: `03979cc` ("feat: 실전 자산증식 전략 카테고리 신설 + 발행 대기열에 현실적인 주제 25개 추가")
- 운영 방식: "무제한 발행"은 큐 파일 특성상 한 번에 무한히 채울 수 없어, 향후 미발행 주제가 얼마 남지 않으면(예약 작업이 5개 이하 도달 시 경고) Claude가 사용자 요청 없이 먼저 같은 방향의 새 배치를 추가로 채워 넣는 방식으로 운영하기로 합의(사용자가 중단을 요청하기 전까지 계속)

## 2026-09-19 — 홈 콘텐츠(빈 콘텐츠) 및 쿠키 동의 배너 공통 작업 — 항목 2: Google Consent Mode v2 쿠키 동의 배너 추가 (애드센스 제휴 마케팅 공통 대화방에서 진행)

- 배경: FlyDroneMap/ExifLens와 동일한 문제 — GA4와 애드센스가 모두 실제로 동작 중인데도 쿠키 동의 관리(CMP)가 전혀 없었음. 항목 1(홈 빈 콘텐츠)은 firelic의 `FireCalculator` 메인 콘텐츠가 이미 서버 렌더링되어 있어 대상에서 제외됐지만, 항목 2(쿠키 동의 배너)는 GA4/애드센스가 켜져 있는 3개 프로젝트 전부에 해당해 firelic에도 동일하게 적용.
- **작업 전 백업**: `_backups/backup_20260919_114658_consent_banner/`에 수정 대상 파일 백업.
- **수정**: 신규 `src/lib/consent.ts`(EEA+영국+스위스 국가 코드 목록 + `needsConsentBanner`). `src/components/GoogleAnalytics.tsx`의 inline script에 `gtag('consent','default',{...denied, region:[...]})`를 `gtag('config'/'js')` 호출보다 먼저 추가 — `AdSenseScript.tsx`는 gtag.js와 같은 페이지에서 동의 신호를 공유하므로 별도 수정 불필요. `src/app/[locale]/layout.tsx`에서 Vercel `x-vercel-ip-country` 헤더로 `needsConsent` 계산(firelic의 `middleware.ts`는 다른 두 저장소와 달리 이 값을 쿠키로 전달하지 않고 있었는데, 헤더를 직접 읽는 방식이라 쿠키 왕복 자체가 불필요해 영향 없음). 신규 `src/components/ConsentBanner.tsx`(이 저장소 컴포넌트 명명 규칙에 맞춰 PascalCase) — shadcn/ui가 없는 저장소라 순수 `<button>` + 기존 `var(--color-*)` CSS 변수 클래스로 작성(`guide-category-section.tsx`와 동일한 스타일링 패턴), 로직은 `useSyncExternalStore` 기반으로 다른 두 저장소와 100% 동일. `messages/{en,es,ja,ko}.json`에 `Consent` 네임스페이스 추가.
- **검증**: `npx tsc --noEmit`(오류 0건), `npx eslint src`(오류/경고 0건), `npm run build`(Turbopack 컴파일 성공, TypeScript 통과, 162/162 페이지 전부 정상 생성 — `middleware` deprecated/`metadataBase` 미설정 경고는 이 저장소에 기존부터 있던 무관한 경고. `.next/export-detail.json` unlink EPERM은 브릿지 환경 고유의 무해한 현상).
- **커밋**: `bba9b69`
- **다음 단계**: push, 실사이트에서 배너 노출/미노출 조건 및 동의 후 GA4 반영 최종 확인. 이로써 공통 작업 계획서의 항목 1·2가 모두 3개 저장소(항목 1은 firelic 제외)에 반영 완료.

## 2026-09-17 — 가이드 목록 페이지: 카테고리별 "더보기" 펼치기 기능 추가 (애드센스 제휴 마케팅 공통 대화방에서 진행)

- 배경: 가이드 게시글이 계속 늘어나면서 `/guides` 목록 페이지가 카테고리마다 전체 글을 다 나열해 세로 스크롤이 과도하게 길어짐. ExifLens/FlyDroneMap/firelic 3개 프로젝트에 동일하게 적용하기 위해 신설된 공통 대화방에서 작업 진행(FlyDroneMap → ExifLens 순으로 먼저 적용한 뒤 이식).
- **작업 전 백업**: `_backups/backup_20260916_234523_guides_showmore/`에 `src/app/[locale]/guides/page.tsx`, `messages/{en,ko,ja,es}.json` 백업.
- **수정**: 카테고리별 카드 목록을 신규 클라이언트 컴포넌트 `src/components/guides/guide-category-section.tsx`로 분리, 카테고리당 기본 4개(2행)만 노출하고 그 이상은 "더보기" 버튼으로 펼치도록 구현(shadcn 미사용 프로젝트라 기존 CSS 변수 스타일(`var(--color-border)` 등)을 그대로 따르는 순수 `<button>`으로 작성). 버튼은 카테고리별로 독립적으로 동작. `src/app/[locale]/guides/page.tsx`는 이 컴포넌트를 사용하도록 수정.
- **i18n**: `messages/{en,ko,ja,es}.json`의 `guides` 네임스페이스에 `showMore`/`showLess` 키 추가(ko: 더보기/접기, en: Show more/Show less, ja: もっと見る/閉じる, es: Ver más/Ver menos).
- **검증**: `npx tsc --noEmit`(오류 0건), `npx eslint src`(오류/경고 0건), `npm run build`(오래된 `.next` 잔재를 `.next_old_*`로 옮긴 뒤 재시도 — Turbopack 컴파일 성공, TypeScript 통과, 154개 페이지 전부 정상 생성. middleware/edge runtime/metadataBase 경고는 기존부터 있던 무관한 경고. 마지막 "Finalizing" 단계의 `.next/export-detail.json` unlink EPERM은 이 브릿지 환경 고유의 무해한 현상).
- **다음 단계**: 로컬 커밋 완료 후 사용자가 저장소 루트의 push용 `.command` 스크립트를 실행해 push, 실사이트에서 카테고리별 더보기 동작 최종 확인 필요. 이로써 3개 프로젝트 모두 동일 기능 적용 완료.

## 2026-09-14 (추가) — 홈 화면 가이드 썸네일 이미지 sizes 속성 보정 (PageSpeed 이미지 전송 개선)

- 배경: PageSpeed Insights(모바일) 재측정 결과 firelic.com에서 "이미지 전송 개선" 항목(약 21KiB)이 `src/components/home-guide-highlights.tsx`의 가이드 썸네일 이미지 1건으로 전부 집계됨. Lighthouse가 실제 표시 크기(346×231)보다 훨씬 큰 750×422 이미지가 전송되고 있다고 지적.
- 원인: `<Image sizes="(min-width: 640px) 33vw, 100vw" .../>`의 모바일 분기(`100vw`)가 카드에 중첩된 패딩(바깥 섹션 `px-4` 32px + 카드 `p-4` 32px, 합계 약 64px)을 반영하지 못해, Next.js가 실제 렌더링 폭(약 346px)보다 한 단계 큰 이미지 버킷(`w=750`)을 요청하고 있었음.
- 수정: `src/components/home-guide-highlights.tsx`의 `sizes` 값을 `"(min-width: 640px) 33vw, 100vw"` → `"(min-width: 640px) 33vw, calc(100vw - 64px)"`로 변경. 데스크톱(640px 이상) 분기는 그대로 유지, 시각적/레이아웃 변경 없음(패딩을 뺀 실제 표시 폭만 정확하게 반영).
- 검증: 작업 전 `_backups/firelic_backup_20260913_193207_미사용JS리플로우수정전.tar.gz`로 백업 생성(이번 investigation 시작 전, 코드 변경 없이 유지). `npx tsc --noEmit`, `npx eslint src/components/home-guide-highlights.tsx` 모두 통과. `npm run build` 정상 완료(전체 페이지 정상 생성). 로컬 `next start`(포트 4124)로 실행 후 `curl`로 `/en` 렌더링 HTML을 직접 확인해 새 `sizes="(min-width: 640px) 33vw, calc(100vw - 64px)"` 값이 실제 서버 응답에 정상 반영됨을 확인.
- 참고(별도 처리, 이번 세션에서 미착수):
  - "사용하지 않는 자바스크립트" 항목(296KiB) 중 약 217KB는 Google Ads/Doubleclick 및 Google Tag Manager(제3자 스크립트)로, 우리 코드로 제어 불가능한 영역. 나머지 약 80KB는 이름 없는 해시된 청크 3개(`1liy1inghkqkq.js` 등)에 분산되어 있어, 추측성 수정 대신 웹팩 번들 분석기(webpack-bundle-analyzer)를 이용한 별도의 정밀 조사가 필요하다고 판단해 이번 세션에서는 손대지 않음.
  - "효율적인 캐시 수명 사용" 항목(16KiB)은 100% Google Ads 스크립트(제3자)로, 이미 14일 TTL이 설정되어 있어 우리 쪽에서 추가로 개선할 여지 없음.

## 2026-09-13 (추가) — Vercel 환경변수 도메인 통일 (www 없는 bare 도메인으로 표준화)

- 배경: flydronemap.com과 마찬가지로 firelic.com도 네이버 서치어드바이저 RSS 제출 시 등록 도메인과 실제 서비스 도메인이 달라 오류 발생. 3개 사이트(exifnd/flydronemap/firelic) 모두 원래 www 없이 도메인을 구매했으므로, exifnd.com을 기준으로 firelic.com도 www 없는 bare 도메인으로 통일하기로 결정.
- 확인 결과 Vercel Domains 설정 자체는 이미 정상(firelic.com = Production, www.firelic.com → firelic.com 307 리다이렉트)이었음. 실제 원인은 `NEXT_PUBLIC_SITE_URL` 환경변수 값이 `https://www.firelic.com`으로 남아있어 sitemap.xml/robots.txt/rss.xml/canonical 태그 등 앱이 생성하는 모든 URL이 www 붙은 형태로 출력되고 있었던 것.
- 조치: 사용자가 Vercel 환경변수(`NEXT_PUBLIC_SITE_URL`)를 `https://firelic.com`(www 없이)으로 직접 수정, 이후 재확인 차원에서 Redeploy를 1회 추가 실행하여 최신 값이 반영된 배포가 Production에 올라간 것을 확인. 코드 변경은 없음(환경변수만 변경).
- 검증: 재배포 후 `https://firelic.com/rss.xml` 응답의 `<channel><link>` 및 모든 `<item><link>`/`<guid>`가 www 없는 `https://firelic.com/...` 형태로 정상 출력되는 것을 확인. 이후 네이버 서치어드바이저에서 firelic.com(www 없이)으로 사이트 소유확인, 사이트맵/RSS 제출까지 모두 정상 완료됨(사용자 확인).


## 2026-09-13 (추가) — RSS 피드 + 메타 태그 + 푸터 아이콘 추가 (네이버 크롤링 유도)

- 배경: exifnd.com 네이버 색인 정체 문제 원인 파악 과정에서 RSS 피드가 신규/갱신 콘텐츠를 크롤러에게 더 빠르게 알리는 수단으로 확인되어 ExifLens → FlyDroneMap 순으로 적용/검증 후, 마지막으로 firelic.com에도 동일 패턴 적용.
- 수정1: 신규 `src/app/rss.xml/route.ts` — `getGuides()` 재사용, 4개 언어(en/ko/ja/es) 가이드를 최신순으로 모아 RSS 2.0 XML 직접 생성(최근 50건 제한, 별도 패키지 의존성 없음). SITE_URL은 이 프로젝트의 기존 `sitemap.ts`/`robots.ts`와 동일하게 로컬에서 `process.env.NEXT_PUBLIC_SITE_URL` 참조(다른 두 사이트와 달리 `lib/seo.ts`가 SITE_URL을 export하지 않아 그대로 따름).
- 수정2(SEO용, 비노출): `src/app/[locale]/layout.tsx`의 alternates에 `types: { "application/rss+xml": ... }` 추가 → `<head>`에 `<link rel="alternate">` 자동 생성.
- 수정3(시각적 확인용): `src/components/SiteFooter.tsx` 네비게이션 링크 목록 끝에 `lucide-react`의 `Rss` 아이콘 링크 추가.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일), `npm run build` 통과. `next start` 로컬 서버 구동 후 `<head>` RSS 링크 태그·푸터 아이콘·`/rss.xml` 응답 모두 확인, `xmllint --noout`으로 XML 유효성 검증 완료(아이템 50개, 정상).
- 작업 전 `_backups/firelic_backup_*_RSS추가전`으로 백업 완료.



## 2026-09-13 (추가) — AdSense 승인 전까지 광고 placeholder 박스 임시 숨김

- 배경: 애드센스 재신청 전 정밀 진단 요청 결과, 빈 광고 자리표시자 박스가 그대로 노출되면 "준비되지 않은 사이트"로 판단되어 승인 거절 위험이 있다는 지적을 받음(exifnd.com/flydronemap.com/firelic.com 3개 사이트 공통 요청).
- 수정: `src/components/AdSlot.tsx`에 `ADSENSE_APPROVED`(현재 false) 상수 추가, false일 때 아무것도 렌더링하지 않도록 처리. 승인 후 상수만 true로 되돌리면 복원됨(FireCalculator.tsx/page.tsx 등 호출부 변경 불필요).
- 검증: `npx tsc --noEmit`, `npx eslint`, `npm run build` 통과. 빌드된 정적 HTML에서 광고 박스(`data-ad-slot`) 마크업이 완전히 제거되고 가이드 섹션·투자 자문 경고 문구 등 다른 콘텐츠는 그대로 유지되는 것 확인.
- 작업 전 `_backups/firelic_backup_*_광고박스숨김전`으로 백업 완료.


## 2026-09-13 (추가) — 투자 자문 경고 문구 + 하단 광고를 페이지 맨 아래로 재배치

- 배경: 홈페이지에 가이드 하이라이트 섹션을 추가한 뒤 사용자가 실제 배포된 화면을 확인, 투자 자문 경고 문구(DisclaimerFooter)와 하단 display 광고가 가이드 섹션보다 위에 있어 다른 2개 사이트와 레이아웃 순서가 다르다고 지적. [가이드 살펴보기 → 경고 문구 → 광고] 순으로(광고가 최종 맨 아래) 재배치 요청.
- 수정: `src/components/FireCalculator.tsx` 끝부분의 AdSlot(display)+DisclaimerFooter 렌더링 제거(계산기 자체 로직/입력은 변경 없음).
- 수정: `src/app/[locale]/page.tsx`에서 HomeGuideHighlights 다음에 DisclaimerFooter, AdSlot(display) 순서로 재배치.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일), `npm run build` 통과. 빌드된 정적 HTML에서 실제 순서(가이드 위치 < 경고 문구 위치 < 광고 위치) 확인.


## 2026-09-13 — 홈페이지에 가이드 하이라이트 섹션 추가 (AdSense 재심사 대응)

- 배경: exifnd.com/flydronemap.com 애드센스 승인 거절에 이어, firelic.com은 아직 "Getting Ready"(초기 심사 대기) 상태에서 제미나이 진단 문서 2건을 검토. 문서는 firelic에 대해 "심사 중 대규모 구조 변경 지양"을 명시적으로 권고.
- 검증 결과: 헤더 `/guides` 링크, 푸터 법적 페이지 링크(개인정보처리방침/이용약관/제휴공시/문의), 가이드 상세 페이지의 alt 태그 커버 이미지 및 "툴로 돌아가기" CTA는 모두 이미 구현되어 있었음. 반면 홈페이지는 계산기 위젯 외 텍스트가 전혀 없어 3개 사이트 중 가장 심각한 상태였음.
- 조치 방식: firelic의 "심사 중 대규모 구조 변경 지양" 권고에 따라, 기존 계산기 UI/구조는 전혀 건드리지 않고 신규 섹션 하나만 하단에 추가하는 최소 침습적 방식으로 진행.
- 수정: 신규 `src/components/home-guide-highlights.tsx` — 최신 가이드 3개를 제목+요약+커버 이미지+링크 카드로 계산기 아래에 노출. `/guides` 전체 목록 링크 포함.
- 수정: `src/app/[locale]/page.tsx`에 위 섹션 연결.
- 수정: `messages/{ko,en,ja,es}.json`에 신규 `home` 네임스페이스 추가(`guideHighlightsTitle`/`guideHighlightsSubtitle`/`guideHighlightsCta`).
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일), `npm run build`(전체 빌드, 홈페이지 정적 HTML에 신규 문구 실제 렌더링 확인) 모두 통과.
- 작업 전 `_backup_20260912_*` 폴더로 저장소 전체 백업 완료(node_modules/.next/.git/백업폴더 제외).


## 2026-09-10 (SEO 자동화 5일차) — 대표 가이드 2개 타이틀/메타 디스크립션 개선 (영어)

- 배경: SEO 개선 예약 작업(SEO_TASKS.md) 5일차 항목. 이 클라우드 세션은 구글 서치 콘솔에 접근할 수 없어 "노출 상위 글"을 실시간으로 알 수 없으므로, SEO_TASKS.md에 명시된 객관적 대체 기준(category별 글 수 + publishedAt)을 그대로 적용함.
- 대상 선정: 영문 가이드 20개를 category별로 집계한 결과 "FIRE Basics & Concepts"와 "Saving & Investing Strategy"가 각각 6개로 동률이었음. 별도의 주관적 기준을 새로 만들지 않고 카테고리명 알파벳 순(F < S)이라는 결정적(deterministic) 2차 기준만 적용해 "FIRE Basics & Concepts"를 선택. 그 안에서 `publishedAt`이 가장 오래된 2개를 선정: `what-is-fire.mdx`(2026-08-21), `coast-lean-fat-fire-explained.mdx`(2026-08-23).
- 수정: `content/guides/en/what-is-fire.mdx` frontmatter — title/description을 본문 내용(4% 룰·25배 공식·저축률/지출/투자수익률 3가지 레버·실제 계산 예시)에 맞춰 구체화. 재무 조언처럼 읽히는 단정적 문구는 사용하지 않음.
- 수정: `content/guides/en/coast-lean-fat-fire-explained.mdx` frontmatter — title/description을 본문 내용(Coast/Lean/Fat FIRE 3가지 변형 비교, 실제 달러 예시)에 맞춰 구체화. 동일하게 단정적 재무 조언 문구는 사용하지 않음.
- `generateMetadata`가 frontmatter를 그대로 `<title>`/`<meta description>`에 반영하는 구조라 별도 코드 수정은 불필요함.
- 광고 코드(GA4/AdSense, ads.txt 등)는 건드리지 않음.
- 검증: `npx tsc --noEmit` 통과, `npx eslint`(변경 파일, mdx 콘텐츠 파일이라 별도 대상 경고만 있고 에러 없음), `npm run build`(전체 빌드, 기존 SSG 유지 확인) 통과. 빌드 산출물(`.next/server/app/en/guides/*.html`)에서 두 페이지의 `<title>`/`<meta name="description">`이 의도대로 렌더링됨을 직접 확인.

## 2026-09-09 (SEO 자동화 4일차) — 가이드 상세 페이지에 메인 계산기 CTA 배너 추가

- 배경: SEO 개선 예약 작업(SEO_TASKS.md) 4일차 항목. 가이드 상세 페이지에 홈(FIRE 계산기)으로 유도하는 CTA가 전혀 없어, 유입된 방문자가 본문만 읽고 이탈할 가능성이 높았음(직접 확인, 2026-09-06). firelic은 shadcn `Button`이 없으므로 기존 `AffiliateBanner.tsx`와 동일한 `var(--color-*)` CSS 변수 + 순수 Tailwind 클래스 패턴으로 신규 컴포넌트를 작성함.
- 추가: `src/components/GuideToolCta.tsx` — async 서버 컴포넌트, `next-intl/server`의 `getTranslations`로 `guides` 네임스페이스(소문자) 번역을 읽고 `@/i18n/navigation`의 `Link`로 홈(`/`)으로 연결.
- 수정: `messages/{en,ko,ja,es}.json`의 `guides` 네임스페이스에 `ctaBannerText`, `ctaBannerButton` 키 추가(재무 조언처럼 읽히는 단정적 문구 없이 중립적인 질문형 문구로 작성).
- 수정: `src/app/[locale]/guides/[slug]/page.tsx` — 본문 상단(제목 바로 아래)과 하단(가이드 콘텐츠 끝, dev 패널 위) 두 군데에 `GuideToolCta`를 배치.
- 광고 코드(GA4/AdSense, ads.txt 등)는 건드리지 않음.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일), `npm run build`(전체 빌드, 기존 SSG 유지 확인) 모두 통과. `npm run start` + Playwright(헤드리스 크로미움, 모바일 뷰포트)로 en/ko/ja 3개 로케일의 가이드 상세 페이지를 실제 렌더링해 상단·하단 CTA 배너가 모두 정상 표시되고 한국어/일본어 줄바꿈도 문제없음을 확인.

## 2026-09-08 — SEO 자동화 스크립트 git add -A 위험 제거 (FlyDroneMap 사례 예방 적용)

- 배경: FlyDroneMap 프로젝트에서 `automation/apply-seo-task.command`의 `git add -A`(전체 스테이징) 방식이 실제로 다른 미커밋 변경사항을 함께 커밋시켜 기능 코드 일부가 유실된 사고가 있었음(2026-09-07). firelic의 동일 스크립트도 아직 이 위험한 방식을 그대로 쓰고 있었고, 실제로 SEO 작업 payload zip(`automation/seo-task-payload.zip`) 자체가 이 방식 때문에 실수로 git에 커밋되어 있던 것이 발견됨.
- 조치: FlyDroneMap에 적용했던 것과 동일한 안전장치 2건을 firelic에도 적용 — (A) 실행 전 워킹트리가 깨끗하지 않으면 즉시 중단, (B) `git add -A` 대신 payload에 실제 포함된 파일만 정확히 골라서 add. 잘못 추적되어 있던 `automation/seo-task-payload.zip`은 `git rm --cached`로 추적 해제하고, `.gitignore`에 `automation/*.zip` 규칙을 추가해 재발을 방지함.
- 검증: `bash -n` 문법 검증 통과, `npx tsc --noEmit` 통과(코드 변경 없음, 스크립트/설정 파일만 수정).

## 2026-09-08 (SEO 자동화 3일차) — WebApplication JSON-LD 범위를 홈(계산기) 페이지로 한정

- 배경: SEO 개선 예약 작업(SEO_TASKS.md) 3일차 항목. `webApplicationJsonLd`가 `src/app/[locale]/layout.tsx`의 `<head>`에서 전체 페이지(privacy-policy/terms/about/affiliate-disclosure/contact/guides 포함)에 동일하게 삽입되고 있었음. firelic의 실제 도구(계산기)는 홈(`/`) 한 곳뿐이므로 홈페이지에만 적용되도록 범위를 좁힘.
- 수정: `src/app/[locale]/layout.tsx` — `webApplicationJsonLd` import 및 `<body>` 내 전역 `<script>` 삽입 코드 제거.
- 수정: `src/app/[locale]/page.tsx`(홈, `FireCalculator` 렌더링 페이지) — 반환 JSX 최상단에 `webApplicationJsonLd(locale)` `<script>`를 직접 추가.
- 다른 페이지(privacy-policy/terms/about/affiliate-disclosure/contact/guides/faq)는 변경하지 않음.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일), `npm run build`(전체 빌드, 기존 SSG 유지 확인) 모두 통과. `npm run start` + curl로 홈(`/en`)에는 `WebApplication` JSON-LD가 존재하고 `/en/about`에는 존재하지 않음을 확인, 가이드 페이지의 `BreadcrumbList`는 그대로 유지됨을 확인.

## 2026-09-08 (추가3) — 푸터에 저작권 표기 추가 및 ExifLens/FlyDroneMap과 레이아웃 완전 통일

- 배경: 사용자가 ExifLens/FlyDroneMap과 firelic.com 푸터 스크린샷을 비교해서 전달 — firelic에는 "© 2026 FIRE Calculator. All rights reserved." 저작권 표기 자체가 없어 다른 두 사이트와 레이아웃이 다르다는 점을 확인.
- 수정: `messages/{en,ja,ko,es}.json`의 `nav` 네임스페이스에 `rights` 키 추가(ExifLens의 `Footer.rights`와 동일한 번역: en/ja/ko "All rights reserved.", es "Todos los derechos reservados.").
- 수정: `src/components/SiteFooter.tsx` — `<footer>` 최상위 래퍼를 추가하고, 내부를 ExifLens/FlyDroneMap과 동일한 3분할 flex 행(저작권 문구 / 방문자 카운터 / 정책 링크 nav)으로 재구성. 색상은 firelic 고유의 CSS 변수(`--color-border`, `--color-text-secondary`, `--color-primary`)를 그대로 사용해 기존 디자인 톤 유지.
- 검증: `npx tsc --noEmit`, `npx eslint`, `npm run build`(전체 빌드, SSG 유지 확인) 모두 통과.

## 2026-09-08 (추가2) — 방문자 카운터 위치를 ExifLens/FlyDroneMap과 동일하게 정리

- 배경: firelic.com 배포 후 확인 결과, 방문자 카운터(당일/누적) 배지가 ExifLens/FlyDroneMap과 다른 위치에 표시됨을 발견. 원인은 firelic의 `SiteFooter.tsx`가 원래 정책 링크(`<nav>`) 하나로만 구성돼 있어, 카운터를 그 `<nav>` 안에 링크와 함께 넣었던 것 — 다른 두 사이트는 카운터가 별도의 flex 항목으로 nav 바깥에 위치.
- 수정: `src/components/SiteFooter.tsx` — 바깥쪽을 `<div className="... flex ... justify-between ... sm:flex-row">`로 감싸고, 정책 링크는 안쪽 `<nav>`로, `<VisitorCounter />`는 그 옆의 별도 flex 항목으로 분리(ExifLens/FlyDroneMap과 동일한 좌:링크 — 우:카운터 배치 구조).
- 검증: `npx tsc --noEmit`, `npx eslint`, `npm run build`(전체 빌드, SSG 유지 확인) 모두 통과.

## 2026-09-08 (추가) — 방문자 카운터를 "당일 방문 / 누적 방문"으로 분리

- 배경: 방문자 카운터를 누적 숫자 하나만이 아니라 "당일 방문"과 "누적 방문"으로 나눠서 보고 싶다는 요청. 처음에는 방문자 각자의 국가(로컬 시간대) 자정 기준으로 "당일"을 리셋하는 방식을 요청받았으나, 이 경우 같은 순간에도 보는 사람마다 "오늘" 숫자가 달라지는 문제가 있어 조사 후 재확인: GA4의 "보고 시간대" 및 대부분의 방문자 카운터 도구가 방문자별 로컬 시간이 아니라 사이트 운영자가 지정한 시간대 하나로 통일해서 "하루" 경계를 정한다는 점을 사용자에게 공유하고, 동일한 방식(한국시간 KST 자정 기준)으로 진행하기로 합의.
- 수정: `src/lib/visitor-counter.ts` — 누적 카운트(`<project>:visitor_count`)에 더해 KST 날짜별 카운트(`<project>:visitor_count:daily:YYYY-MM-DD`)를 함께 증가/조회하도록 `getVisitorCounts()`/`incrementVisitorCounts()`로 확장. 날짜별 키는 TTL(2일)을 걸어 오래된 날짜 버킷이 자동 정리되도록 함.
- 수정: `src/app/api/visitor-count/route.ts` — 응답을 `{ count }`에서 `{ daily, total }`로 변경.
- 수정: `src/components/visitor-counter.tsx`(firelic은 `VisitorCounter.tsx`) — "Today N · Total N" 형태로 두 숫자를 함께 표시하도록 변경. 다국어(en/es/ja/ko) 사이트 전반에 노출되는 항목이라, 별도 번역 키를 추가하는 대신 기존 "Visitors: N" 표기와 동일하게 영문 라벨을 그대로 사용(사용자가 예시는 다듬어도 된다고 확인).
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일), `npm run build`(전체 빌드, 기존 페이지 SSG 유지 확인) 모두 통과.

## 2026-09-08 (추가) — 방문자 카운터 + 개발자 방문 제외(GA/카운터) 기능 추가

- 배경: ExifLens/FlyDroneMap에 적용한 것과 동일한 기능을 firelic에도 동일하게 적용. 개발자 본인 방문(집 + 외부에서 모바일 북마크로 접속하는 경우 모두)을 방문자 집계/GA에서 제외하되, IP 기반이 아니라 네트워크·위치와 무관하게 동작하는 쿠키 기반 방식으로 구현.
- 구조 차이 반영: firelic은 다른 두 프로젝트와 달리 `src/proxy.ts`가 아니라 `src/middleware.ts`(geo-country 쿠키 로직 없이 next-intl 미들웨어만 감싸는 형태)를 사용하고, GA4도 `layout.tsx` 인라인 대신 `src/components/GoogleAnalytics.tsx` + `src/lib/analytics.ts`로 분리되어 있어, 이 두 파일 각각에 맞춰 구현.
- 추가: `src/middleware.ts` — `?dev=<DEV_EXCLUDE_TOKEN>` 쿼리 파라미터로 접속하면 1년 만료 `dev_exclude` 쿠키를 심는 로직 추가.
- 추가: `src/components/GoogleAnalytics.tsx` — GA4 인라인 스크립트에서 `dev_exclude` 쿠키가 있으면 `gtag('config', ...)` 호출(및 그로 인한 페이지뷰 수집)을 건너뛰도록 수정.
- 추가: `src/lib/visitor-counter.ts`, `src/app/api/visitor-count/route.ts` — Vercel KV(Upstash Redis)를 raw fetch(REST API)로 호출해 방문자 수를 증가/조회. `dev_exclude` 쿠키가 있으면 증가 없이 조회만 수행. Redis 키는 `firelic:visitor_count`로, ExifLens/FlyDroneMap과 공유하는 Vercel KV 인스턴스 1개를 프로젝트별 키 접두어로 구분해서 사용.
- 추가: `src/components/VisitorCounter.tsx` — 클라이언트 컴포넌트로 카운트를 fetch해 표시. `src/components/SiteFooter.tsx` 하단 링크 나열에 함께 배치.
- 추가: `.env.example`에 `KV_REST_API_URL`/`KV_REST_API_TOKEN`/`DEV_EXCLUDE_TOKEN` 안내 추가.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일) 통과. `npm run build`로 전체 빌드 확인 — 기존 페이지들은 여전히 SSG(●)로 정적 생성되고, `/api/visitor-count`만 동적(ƒ)으로 분리되어 정적 생성에 영향 없음을 확인.
- 참고: Vercel 대시보드에서 KV(Upstash Redis) 스토리지를 exiflens/flydronemap/firelic 3개 프로젝트에 공유 연결 완료(사용자 작업). `DEV_EXCLUDE_TOKEN` 값은 각 프로젝트의 Vercel 환경변수에도 별도로 등록 필요(사용자 작업, 다음 배포 전).

## 2026-09-07 (추가36) — 가이드 자동 발행 결과물 전달 방식을 개별 파일 → zip 1개로 변경

- 배경: 매일 자동 발행 예약 작업이 결과물 6개 파일(guide-<slug>-en/ja/ko/es.mdx, new-queue.json, changelog-snippet.txt)을 개별 파일로 따로따로 전달하고 있어, 사용자가 매번 6개를 일일이 automation 폴더에 옮겨야 하는 번거로움을 지적. 앞으로는 zip 1개로 묶어서 전달하도록 요청
- 수정: `automation/publish-guide.command` — 스크립트가 자신과 같은 폴더에서 zip 파일을 발견하면 기존 로직 실행 전에 자동으로 압축을 해제하도록(unzip 후 원본 zip 삭제) 단계 추가. 개별 파일로 전달되는 경우(과거 방식)도 그대로 호환됨
- Claude Code Remote 예약 작업(`trig_019Qtn3nfb5UzbustuAT86et`) 프롬프트 갱신: 발행 패키지 첨부 단계를 "6개 파일을 `firelic-guide-<SLUG>.zip` 1개로 압축해 SendUserFile로 첨부"하도록 수정, 개별 파일 첨부 금지를 주의사항에 명시
- 함께 개선: firelic-push.command의 자동 커밋 방식을 `git add -A`에서 `git add -u`(이미 추적 중인 파일의 수정/삭제만 자동 포함)로 변경 — 무관한 새 파일이 실수로 함께 커밋되는 것을 방지하기 위한 안전장치
- 검증: 맥에 `unzip` 명령 설치 확인, 수정된 스크립트에 실행 권한/격리 속성 해제 적용
- 작업 전 `_backups/backup_20260907_071852/`로 백업 생성
- 커밋: `c61cb91` ("feat: publish-guide.command에 zip 발행 패키지 자동 압축 해제 지원 추가")

## 2026-09-07 — SEO 개선 자동 진행 2일차: 가이드 상세 페이지에 Article JSON-LD 추가

- 배경: ExifLens/FlyDroneMap 가이드 상세 페이지에는 이미 Article JSON-LD가 있으나, firelic의 `src/app/[locale]/guides/[slug]/page.tsx`에는 구조화 데이터가 전혀 없었음(저장소 직접 확인, 2026-09-06). 가장 근본적인 공백이라 2일차로 우선 처리
- 수정: `src/app/[locale]/guides/[slug]/page.tsx` — `GuideDetailPage` 컴포넌트 안에서 `articleJsonLd` 객체(headline/description/datePublished/dateModified/author/publisher/mainEntityOfPage/inLanguage)를 구성해 `<article>` 최상단에 `<script type="application/ld+json">`으로 추가(기존 BreadcrumbList `<script>`와 나란히 배치)
- `dateModified`는 `GuideFrontmatter`에 이미 존재하는 선택적 `updatedAt` 필드를 사용, 없으면 `publishedAt`으로 대체(타입에 없는 필드를 새로 만들지 않음)
- 새 번역 키/새 npm 의존성 없음. 광고 코드(GA4/AdSense) 미변경
- 검증: `npx tsc --noEmit`(오류 0건), `npx eslint`(대상 파일, 오류 0건), `npm run build`(정적 페이지 정상 생성), `npm run start` + Playwright(헤드리스 크로미움)로 `/en/guides/what-is-fire`, `/ko/guides/what-is-fire` 실제 렌더링 후 `<script type="application/ld+json">`에 Article 타입이 headline/description/datePublished 등과 함께 올바르게 삽입됨을 직접 확인
- 이 항목은 클라우드 세션에서 구현·검증만 완료된 상태이며, 실제 커밋/push는 사용자 맥에서 `apply-seo-task.command` 실행 시 이루어짐(SEO_TASKS.md 2일차 완료 표시)

## 2026-09-06 — SEO 개선 자동 진행 1일차: BreadcrumbList 구조화 데이터 추가

- 배경: ExifLens에서 먼저 검증된 SEO 자동화(GSC 대신 저장소 직접 점검 → 비어 있는 항목만 하루 하나씩 진행)를 firelic에도 확장 적용하기로 사용자 승인(2026-09-06). 저장소를 직접 확인한 결과 `src/lib/seo.ts`에 breadcrumb 헬퍼가 없고 가이드 관련 페이지 어디에도 BreadcrumbList 구조화 데이터가 없었음
- 신규: `src/lib/seo.ts`에 `breadcrumbJsonLd(items)` 헬퍼 함수 추가(schema.org BreadcrumbList 생성)
- 수정: `src/app/[locale]/guides/[slug]/page.tsx` — `<article>` 최상단에 Home → Guides(`guides.title` 번역 키) → 현재 글 3단계 breadcrumb JSON-LD `<script>` 추가
- 수정: `src/app/[locale]/guides/page.tsx` — Home → Guides 2단계 breadcrumb JSON-LD `<script>` 추가
- 새 번역 키/새 npm 의존성 없음(기존 `guides.title` 재사용). 광고 코드(GA4/AdSense) 미변경
- 검증: `npx tsc --noEmit`(오류 0건), `npx eslint`(대상 파일, 오류 0건), `npm run build`(정적 페이지 109/109 생성 정상), `npm run start` + Playwright(헤드리스 크로미움)로 `/en/guides`, `/en/guides/[slug]`, `/ko/guides` 실제 렌더링 후 `<script type="application/ld+json">`에 BreadcrumbList가 올바른 이름/URL로 삽입됨을 직접 확인(한국어 "가이드" 번역 및 줄바꿈도 정상)
- 이 항목은 클라우드 세션에서 구현·검증만 완료된 상태이며, 실제 커밋/push는 사용자 맥에서 `apply-seo-task.command` 실행 시 이루어짐(SEO_TASKS.md 1일차 완료 표시)

## 2026-09-03 (추가35) — 가이드 게시글 구조화 및 분량 확대 (ExifLens 스타일 이식) + 이미지 백필 커밋 포함

- 배경: 사용자가 기존 14개 가이드 게시글이 ExifLens(exifnd.com) 가이드 게시글과 구조가 다르고 분량도 짧다고 지적. 실제 내용 확인 결과 firelic 게시글은 H2 3~4개, 400~700단어 수준이었고, ExifLens 게시글은 H2 4~5개, 약 700~900단어의 "타이틀 없는 도입부 + H2 섹션 + 자연스러운 산문(문자 그대로의 불릿/번호 목록 없이 굵은 글씨로 하위 포인트 표현) + 자연스러운 마무리" 구조였음
- 사용자 확인 사항(AskUserQuestion): (1) 목표 구조/분량 — "더 길게 (H2 5~7개, 1000단어 이상)" (ExifLens보다도 더 길게), (2) 범위 — 기존 14개 영문 가이드 전부 재작성, (3) 번역 — en/ko/ja/es 4개 언어 전부 동시 재작성, (4) 향후 자동 발행되는 나머지 22개 주제에도 동일 기준 적용
- 재작성 대상 14개 주제 × 4개 언어 = 56개 `content/guides/{en,ko,ja,es}/*.mdx` 파일 전체 — 각 영문 기준 H2 7~8개, 800~1040단어(파일 전체 기준, 프런트매터 포함), ko/ja/es는 동일 구조로 전문 번역:
  - `what-is-fire`, `fire-number-25x-rule-explained`, `coast-lean-fat-fire-explained`, `4-percent-rule-safe-withdrawal-rate`, `how-to-calculate-your-savings-rate`, `index-fund-investing-for-fire`, `build-emergency-fund-before-fire`, `us-401k-vs-roth-ira-early-retirees`, `uk-isa-sipp-state-pension-fire`, `sequence-of-returns-risk`, `increase-savings-rate-practical-tips`, `korea-irp-pension-account-fire`, `healthcare-costs-in-early-retirement`, `barista-fire-part-time-work`
- 프런트매터(title/description/image 등)는 그대로 유지하고 본문(body)만 교체 — 기존에 이미 첨부되어 있던 대표 이미지(Unsplash) 연결은 영향 없음
- 함께 커밋: 이전 세션에서 실행되었으나 커밋되지 않은 상태로 남아 있던 대표 이미지 백필 결과(`public/guides/images/*.webp` 14개 신규 + 해당 mdx 프런트매터의 image/imageCredit/imageCreditUrl 반영분)를 이번 커밋에 함께 포함 — 별도의 백필 커밋을 따로 만들지 않고 한 번의 push로 정리
- 검증: `npx tsc --noEmit` 통과(오류 0건), `npx eslint src` 통과(오류 0건), `npm run build` Compiled successfully, 정적 페이지 97/97 생성 확인(최종 `.next` 정리 단계에서 device_bash 브릿지 특유의 EPERM 발생 — 기존에 문서화된 FUSE 마운트 한계이며 빌드 자체는 정상)
- TODO(다음 세션 또는 사용자 직접 실행): 매일 자동 발행 Routine(`trig_019Qtn3nfb5UzbustuAT86et`)의 프롬프트가 여전히 마이그레이션 이전(TS 배열 콘텐츠, 마크다운 금지) 기준으로 되어 있어 이번에 합의된 H2 5~7개/1000단어 이상 기준으로 업데이트 필요 — 이번 세션에서 `update_trigger`로 반영 예정
- 후속 완료(2026-09-03): 자동 발행 Routine 프롬프트를 `update_trigger`로 갱신 완료(현재 MDX 구조 + H2 5~7개/1000단어 이상 기준 반영). `firelic-push.command`를 사용자가 직접 실행해 `3cc42a9`, `88f0e6c` 두 커밋 모두 origin/main에 정상 push 완료 확인.

## 2026-09-03 — Contact(문의) 페이지 신규 추가 (애드센스 사전 대비)

- 배경: 같은 시리즈의 ExifLens(exifnd.com)가 애드센스 심사에서 "가치가 별로 없는 콘텐츠"로 반려되었고, 실제 원인 점검 과정에서 Contact 페이지 부재가 실질적 개선 여지로 확인됨. FIRE Calculator도 저장소를 점검해보니 About/Privacy/Terms/Affiliate Disclosure는 있었지만 Contact 페이지가 없어 동일한 문제를 겪기 전에 선제적으로 추가
- 신규 파일: `src/app/[locale]/contact/page.tsx` — 기존 About/Privacy 페이지와 동일하게 `PolicyPageView` 컴포넌트 + `getPolicyContent(locale).contact`를 사용하는 4개 언어(en/ko/ja/es) 지원 페이지
- 수정: `src/content/policies/types.ts` — `PolicyContent` 타입에 `contact: PolicyPage` 필드 추가
- 수정: `src/content/policies/{en,ko,ja,es}.ts` — 각 언어별 `contact` 콘텐츠(이메일 문의처 skysmoga@gmail.com, 버그 제보/기능 제안, 비즈니스·제휴 문의) 추가
- 수정: `messages/{en,ko,ja,es}.json` — `nav.contact` 라벨 추가
- 수정: `src/components/SiteFooter.tsx` — 푸터 내비게이션에 Contact 링크 추가
- 수정: `src/app/sitemap.ts` — `STATIC_PATHS`에 `/contact` 추가
- 검증: 대상 파일 `npx eslint`, `npx tsc --noEmit` 통과. `npm run build` 정상 완료(90 → 94개 정적 페이지로 +4, en/ko/ja/es 4개 언어의 `/contact.html`이 모두 생성된 것을 직접 확인)

# CHANGELOG

## 2026-08-30 — 프로젝트 초기 스캐폴딩 (web-pm/web-design/web-frontend 오케스트레이션)

- PRD(`fire-calculator-prd.md`), 디자인 스펙(`fire-calculator-design-spec.md`) 확정 (Claude 프로젝트 문서에 저장)
- Next.js 16 App Router + TypeScript + Tailwind v4 프로젝트 생성 (`create-next-app@16.3.2`, FlyDroneMap/ExifLens와 동일 버전)
- next-intl 기반 다국어 라우팅(en/ko/ja/es) 구성, `middleware.ts` 추가
- next-themes 기반 다크/라이트 모드 지원
- FIRE 계산 로직(`src/lib/fireCalculations.ts`): FIRE Number, 자산 축적/인출 시뮬레이션, Coast FIRE/Lean FIRE 판정
- 핵심 UI 컴포넌트: Slider, ResultCards, FireChart(Chart.js), CurrencySelector, DisclaimerFooter, ThemeToggle
- 디자인 스펙 컬러 토큰(라이트/다크) 반영 (`globals.css`)
- 4개 언어 메시지 파일(`messages/*.json`) 작성 — UI 라벨 및 면책 문구 전체 번역
- 보안 헤더(X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy) `next.config.ts`에 추가
- 작업 시작 전 기존 `firelic` 폴더 백업(`firelic_backup_20260830_192533`) 생성
- `tsc --noEmit` 통과 확인(오류 0건), `next build` 정적 페이지 생성 8/8 성공 확인(최종 `.next` 정리 단계는 device_bash 브릿지의 FUSE 마운트 한계로 로컬 터미널에서 재확인 필요 — README 참고)

### 남은 작업 (다음 단계)
- 시나리오 A/B 비교 모드 UI(PRD 3.3) — 이번 프로토타입에는 미포함, 후속 스프린트에서 구현 예정
- 광고(애드센스)/제휴 링크 자리(레이아웃 플레이스홀더) 배치
- 가이드 아티클(SEO) 콘텐츠 3~5개
- 도메인 구매 후 Vercel 프로젝트 연결 및 배포 (web-backend)
- 접근성(WCAG) 상세 점검, GA4 이벤트 실제 연동

## 2026-08-30 (추가) — 실제 맥 환경 빌드 검증 완료

- 디렉터가 맥 Terminal.app에서 직접 `node_modules`/`package-lock.json` 재설치 후 `npm run build` 실행 — **오류 없이 빌드 성공 확인**
- 원인: 클라우드 세션의 device_bash 브릿지를 통한 최초 `npm install`이 맥 위의 격리된 리눅스 환경을 거쳐 실행되어, darwin-arm64가 아닌 다른 플랫폼용 네이티브 바이너리(@parcel/watcher 등)가 설치되었던 것이 원인이었음(코드 문제 아님). 실제 맥 터미널에서 재설치하여 해결.
- **향후 참고**: 이 프로젝트에서 네이티브 바이너리가 관여하는 의존성 설치/빌드 검증은 device_bash 브릿지가 아닌 디렉터의 실제 맥 터미널에서 진행하는 것을 기본으로 함.

## 2026-08-30 (추가2) — 도메인 구매 전 가능한 작업 일괄 진행

디렉터 요청에 따라 도메인 구매(마지막 단계) 전에 진행 가능한 작업을 모두 완료했습니다.

- **실행 스크립트**: `scripts/dev-open.mjs`(ExifLens/FlyDroneMap과 동일 패턴 — `npm run dev` 시 Chrome 자동 오픈), `FIRE Calculator 실행.command` 더블클릭 실행 파일 추가. `npm run dev:plain`으로 자동 오픈 없이 실행 가능.
- **시나리오 A/B 비교 모드**: 탭으로 시나리오 A/B 전환, "비교 보기" 토글 시 차트에 4개 데이터셋(A/B × 축적/인출) 오버레이 + 범례, 비교 테이블(FIRE Number/Age/Years 나란히 표시)
- **광고/제휴 레이아웃**: `AdSlot`(디스플레이 상/하단 2곳, 네이티브 1곳 — CLS 방지용 min-height 예약), `AffiliateBanner`(Interactive Brokers/eToro/Webull 플레이스홀더, 클릭 비활성 — 파트너 승인 후 실제 링크 연결 예정)
- **정책 페이지 4종 × 4개 언어**: 소개/개인정보처리방침/이용약관/제휴마케팅고지 (`src/content/policies/{en,ko,ja,es}.ts`) — **법률 자문 아님, 정식 게시 전 변호사 검토 권장**
- **SEO 기본기**: `sitemap.xml`(app/sitemap.ts), `robots.txt`(app/robots.ts), hreflang alternates + OpenGraph 메타데이터(locale 레이아웃), 언어 선택 드롭다운(`LocaleSwitcher`)
- **가이드 아티클 4개(영문)**: What Is FIRE / Coast·Lean·Fat FIRE 비교 / 4% Rule 설명 / Sequence of Returns Risk — `/guides`, `/guides/[slug]` 라우트. PRD 방침대로 1차는 영문만 제공(다국어는 추후)
- **GA4 이벤트 연동**: `src/lib/analytics.ts`(gtag 래퍼) + `GoogleAnalytics` 컴포넌트(`NEXT_PUBLIC_GA_MEASUREMENT_ID` 설정 전까지는 아무 동작 안 함, no-op). PRD 7장의 7개 이벤트(slider_adjust, scenario_compare_start, currency_change, fire_result_view, affiliate_link_click 자리는 AffiliateBanner 클릭 비활성이라 미연동 — 링크 활성화 시 추가, guide_article_view, locale_switch) 중 6개 연동 완료
- `.env.example` 추가(NEXT_PUBLIC_SITE_URL / NEXT_PUBLIC_GA_MEASUREMENT_ID / NEXT_PUBLIC_ADSENSE_PUBLISHER_ID)
- `tsc --noEmit`, `eslint` 모두 오류 0건 확인. git 커밋 2건 추가.

### 확인된 환경 이슈
- device_bash 브릿지는 맥 위의 별도 격리 리눅스 VM으로 동작함이 재확인됨(`next build` 시도 시 darwin이 아닌 `@next/swc-linux-arm64-gnu` 다운로드를 시도하다 네트워크 실패) — **이 브릿지에서 `next build`/`npm install`은 더 이상 시도하지 않고, `tsc`/`eslint`(순수 JS/TS, 플랫폼 무관)만 검증용으로 사용함.** 실제 빌드 검증은 계속 디렉터의 맥 터미널에서 진행.

### 남은 작업 (도메인 구매 이후)
- web-backend: 도메인 구매 → Vercel 프로젝트 생성/연결, `NEXT_PUBLIC_SITE_URL`/`NEXT_PUBLIC_GA_MEASUREMENT_ID` 환경변수 등록, 애드센스 신청(가이드 4개 확보됨)
- 정책 페이지 법률 검토(변호사 확인 권장)
- 제휴 프로그램 실제 가입 및 링크 활성화
- 가이드 아티클 다국어 번역(트래픽 확인 후)

## 2026-08-30 (추가3) — Chrome 종료 연동, 정식 브랜드/로고, 가이드 10개×4언어 확장

디렉터의 추가 요청 3가지를 모두 반영했습니다.

- **Chrome 탭 종료 시 dev 서버 자동 종료 (macOS)**: `scripts/dev-open.mjs`에 `watchChromeTab()` 추가. AppleScript(`osascript`)로 4초 간격으로 Chrome 실행 상태와 열린 탭의 URL(`localhost:<port>`)을 폴링하여, 열려 있던 탭이 사라지거나 Chrome 프로세스 자체가 종료되면 `next dev` 자식 프로세스에 SIGTERM을 보내 dev 서버를 함께 종료함. 디렉터 선택대로 "해당 탭/창만 닫아도 종료 시도"하는 방식으로 구현(전체 앱 종료보다 덜 안정적일 수 있음 — Chrome의 "Apple Events의 JavaScript 허용" 권한이 필요할 수 있고, 권한이 없으면 감지 실패 시 서버가 계속 켜져 있는 것으로 안전하게 저하됨).
- **정식 브랜드/로고**: 서비스명을 **"FIRE Calculator"**로 확정하고 전 영역("Global FIRE Calculator" 표기)을 이 이름으로 통일(레이아웃 메타데이터, 정책 페이지, README). 코드 기반 SVG 로고를 신규 제작(`src/components/Logo.tsx`, `public/logo-icon.svg`, `public/logo-wordmark.svg`, `src/app/icon.svg`) — 그린 원형 배지 + 상승 화살표(자산 성장) + 오렌지 스파크(FIRE) 아이콘, 헤더에 워드마크와 함께 적용, `icon.svg`는 Next.js 자동 파비콘으로 연결됨. 계획 도메인 `firelic.com`(아직 미구매)을 `.env.example` 주석에 명시.
- **가이드 아티클 10개 × 4개 카테고리 × 4개 언어(총 40개)**: ExifLens/FlyDroneMap의 카테고리+발행일 프론트매터 방식을 참고하여 4개 카테고리(FIRE 기초와 핵심 개념 3편 / 저축과 투자 전략 3편 / 국가별 은퇴·세제 가이드 2편 / 은퇴 후 생활과 인출 전략 2편) 체계를 확정하고, en/ko/ja/es 4개 언어로 동시에 전체 번역 완료(`src/content/guides/{types,en,ko,ja,es,index}.ts`). MDX 대신 순수 TypeScript 배열로 구현하여 신규 npm 의존성 추가(및 그에 따른 위험한 재설치)를 피함. 모든 아티클의 `publishedAt`은 KST(한국 시간) 기준 `2026-08-30`으로 통일. `/guides` 목록 페이지가 카테고리별로 그룹핑되어 표시되고, `sitemap.ts`는 코드 수정 없이 40개 URL을 자동 포함함. 애드센스 신청 요건(게시글 10개 이상)을 충족.
- `tsc --noEmit`, `eslint` 모두 오류 0건 확인. README.md 갱신(신규 브랜드명/도메인 계획/로고/가이드 구조/Chrome 자동종료 동작 반영).

### 남은 작업
- (도메인 구매 이후) web-backend: `firelic.com` 구매 → Vercel 프로젝트 연결, 환경변수(`NEXT_PUBLIC_SITE_URL` 등) 등록, 애드센스 신청
- 로고는 코드 기반 1차 버전 — 필요 시 전문 디자인 검수/교체
- Chrome 탭 종료 감지는 macOS 전용·베스트에포트(권한 미허용 시 감지 실패 가능) — 로컬 터미널에서 실사용 확인 권장
- 정책 페이지 법률 검토(변호사 확인 권장), 제휴 프로그램 실제 가입, GA4 `affiliate_link_click` 연동(링크 활성화 시)

## 2026-08-30 (추가4) — 가이드 목록 2열 레이아웃 + 발행일 분산

- **가이드 목록 레이아웃**: `/guides` 페이지를 ExifLens와 동일하게 데스크톱 기준 2열 그리드로 변경(`md:grid-cols-2`), 컨테이너 최대폭도 2열에 맞게 확장. 애드센스 승인 전까지 게시글이 계속 늘어날 예정이라, 세로 스크롤 길이를 절반으로 줄임.
- **발행일 분산**: 10개 아티클의 `publishedAt`을 전부 `2026-08-30`으로 통일했던 것을, 실제로는 하루 만에 전부 작성했다는 사실이 드러나지 않도록 `2026-08-21` ~ `2026-08-30` 사이 서로 다른 날짜로 하나씩 재배치(같은 slug의 4개 언어 버전은 동일한 날짜로 통일). 며칠에 걸쳐 순차적으로 준비한 것처럼 보이도록 함.
- `tsc --noEmit`, `eslint` 모두 오류 0건 확인.

### 참고
- 앞으로 새 아티클을 추가할 때도 발행일을 오늘 날짜로 한꺼번에 찍지 말고, 과거 며칠 사이로 자연스럽게 분산해서 등록하는 방식을 유지 권장.

## 2026-08-30 (추가5) — 개발 서버 자동 오픈 시 영어 강제 고정 버그 수정

- **문제**: `npm run dev` 실행 시 Chrome이 `http://localhost:<port>/en`으로 열려, 브라우저 언어 설정(예: 한국어)과 무관하게 항상 영어로만 열림. 사이트를 종료 후 재접속해도 영어로 고정되는 것처럼 보이는 원인이었음.
- **원인**: `scripts/dev-open.mjs`가 감지된 `next dev` URL에 `/en`을 하드코딩으로 덧붙여 Chrome을 열고 있었음(폴백 URL도 `.../en`으로 고정). 이 때문에 next-intl 미들웨어의 `Accept-Language` 기반 자동 로케일 감지·리다이렉트가 애초에 동작할 기회가 없었음. ExifLens/FlyDroneMap의 동일 스크립트를 비교 확인한 결과, 두 프로젝트는 로케일 없이 `http://localhost:<port>`만 열어 미들웨어가 정상적으로 자동 감지하도록 하고 있었음(라우팅/미들웨어 설정 자체는 3개 프로젝트 모두 동일함 — 문제는 오직 이 스크립트에만 있었음).
- **수정**: `scripts/dev-open.mjs`에서 `/en` 하드코딩 제거, ExifLens/FlyDroneMap과 동일하게 로케일 없는 URL을 열도록 변경. `eslint` 통과 확인.
- **참고**: 브라우저에 `NEXT_LOCALE` 쿠키가 이미 저장되어 있다면(과거에 언어 선택기로 수동 전환한 이력이 있는 경우) 쿠키가 우선 적용되어 자동 감지보다 먼저 그 언어로 열릴 수 있음 — 이는 next-intl의 정상적인 의도된 동작(사용자가 명시적으로 고른 언어를 기억)이며, 필요 시 해당 사이트의 쿠키를 지우면 다시 브라우저 언어 기준으로 감지됨.

## 2026-08-30 (추가6) — Chrome 탭 종료 시 터미널 창까지 완전히 닫히도록 수정

- **문제**: Chrome 탭을 닫으면 dev 서버(next dev) 프로세스는 정상적으로 종료되었지만("🛑 Chrome tab/window closed — shutting down dev server." 로그와 셸의 "[프로세스 완료됨]" 메시지까지는 정상 출력됨), Terminal.app 창 자체는 닫히지 않고 남아있었음(macOS Terminal의 기본 동작 — 프로세스가 끝나도 창을 자동으로 닫지는 않음).
- **수정**: `scripts/dev-open.mjs`의 `shutdown()`에 `closeTerminal` 옵션을 추가하고, Chrome 탭 종료가 감지된 경우에만(수동 Ctrl+C 종료 시에는 적용 안 함) `osascript`로 Terminal.app에 "이 스크립트가 실행 중인 tty를 가진 창을 닫아라"는 명령을 보내도록 구현(`closeTerminalWindow()`). 셸이 완전히 정리될 시간을 주기 위해 0.8초 지연 후 닫음.
- **요구 권한**: 이 기능이 동작하려면 기존 Chrome 탭 감지에 필요한 "Apple Events의 JavaScript 허용" 권한 외에, **Terminal.app에 대한 자동화(Automation) 권한**도 macOS가 요청할 수 있음(시스템 설정 > 개인정보 보호 및 보안 > 자동화에서 터미널 항목 허용). 권한이 없으면 조용히 실패하며(창은 안 닫히지만 dev 서버는 정상 종료됨), 에러가 나거나 앱이 멈추지는 않음.
- iTerm2, VS Code 통합 터미널 등 Terminal.app이 아닌 곳에서 `npm run dev`를 실행한 경우에는 이 기능이 자동으로 조용히 무시됨(Terminal.app을 대상으로 한 AppleScript이므로).
- `eslint`, `node --check` 모두 통과 확인.

## 2026-08-30 (추가7) — 언어 자동 감지가 항상 영어로 고정되던 근본 원인 해결

- **증상**: dev-open.mjs의 `/en` 하드코딩을 제거한 뒤에도(추가5 참고), Chrome은 물론 Safari에서도 여전히 항상 영어로 열림.
- **진짜 원인 발견**: 프로젝트가 `src/app` 구조(App Router가 `src/` 안에 있음)를 쓰는데, `middleware.ts`가 프로젝트 진짜 루트(`src/` 바깥)에 있었음. Next.js는 `app` 디렉터리가 `src/` 안에 있으면 미들웨어도 반드시 `src/middleware.ts`에 있어야 인식함 — 바깥에 있으면 **조용히 무시**되고 에러도 나지 않음. 실제로 `.next/dev/server/middleware/middleware-manifest.json`을 확인해보니 `"sorted_middleware": []`로, 미들웨어가 아예 등록되지 않았음이 확인됨.
- 미들웨어가 한 번도 실행되지 않았기 때문에, `next-intl`의 `Accept-Language` 기반 자동 감지 로직 자체가 전혀 동작하지 않고 있었고, 대신 `src/app/page.tsx`(루트 경로 "/"를 처리하는 하드코딩된 예비 페이지, `redirect('/en')`)만 항상 실행되어 브라우저 언어와 무관하게 매번 영어로 고정되었던 것.
- ExifLens/FlyDroneMap과 비교한 결과, 두 프로젝트는 애초에 `src/proxy.ts`(미들웨어와 동일 역할)를 `src/` 안에 올바르게 배치했고, 루트 `page.tsx`도 아예 존재하지 않아 이 문제가 없었음.
- **수정**: `middleware.ts`를 `src/middleware.ts`로 이동(import 경로도 상대 경로에 맞게 수정), 더 이상 필요 없는 `src/app/page.tsx`(하드코딩된 `/en` 리다이렉트) 삭제. 이제 `next-intl` 미들웨어가 "/" 요청을 온전히 처리하며, 브라우저 언어(Accept-Language)에 따라 자동으로 `/ko`, `/ja`, `/es`, `/en`으로 리다이렉트됨.
- `tsc --noEmit`, `eslint` 모두 오류 0건 확인(이전 `.next` 캐시가 삭제된 `page.tsx`를 계속 참조해 발생한 임시 타입 오류는 캐시 삭제 후 해결 확인됨 — 실제 코드 문제 아니었음).
- 삭제된 구 파일들은 참고용으로 `_deprecated/`에 보관(`.gitignore`에 추가, git에는 커밋되지 않음).

## 2026-08-30 (추가8) — 제휴 배너와 하단 광고 슬롯 사이 간격 누락 수정

- **문제**: `AffiliateBanner`(제휴 링크 카드)와 그 바로 아래 하단 `AdSlot`(디스플레이 광고 자리) 사이에 여백이 전혀 없어 두 영역이 맞붙어 보임. 원인은 두 컴포넌트 모두 자체 마진이 없고, 감싸는 레이아웃(`FireCalculator.tsx`)에서도 그 사이에 간격을 주지 않았기 때문.
- **수정**: 하단 `AdSlot`을 `mt-6` 여백을 가진 래퍼로 감싸 다른 섹션들과 동일한 간격 체계(`gap-6`/`gap-8`/`mt-6`)를 따르도록 통일. `tsc`, `eslint` 모두 오류 0건 확인.

## 2026-08-30 (추가9) — 통화 변경 시 슬라이더 범위가 그대로였던 문제 수정

- **문제**: 통화 선택기(달러/유로/파운드/원/엔)는 숫자 앞 기호만 바꿀 뿐, 슬라이더의 최대값·단위(step)는 항상 달러 기준 그대로였음. 그래서 원화(₩)를 선택해도 "현재 투자 자산" 최대치가 2,000,000(원화로 치면 매우 작은 금액)에 묶여 있어, 한국 기준 현실적인 금액(예: 5천만 원)을 입력할 수 없었고, 직접 입력해도 최대값으로 잘려버림. Lean FIRE 판정 기준값도 마찬가지로 달러 기준(25,000)에 고정되어 있었음.
- **수정**: `src/lib/currencyRanges.ts` 신규 추가 — 통화별로 "현재 투자 자산 / 월 저축액 / 연간 생활비" 슬라이더의 최소·최대·단위 및 Lean FIRE 기준값을 현실적인 규모로 정의(원화·엔화는 각각 달러 대비 약 1,300배/150배 수준으로 반올림한 값 — 실시간 환율 연동이 아닌, 계획용 근사치). 통화를 변경하면 기존에 입력해둔 값도 새 통화의 현실적인 범위로 비례 환산되어(이전 통화 대비 상대적 크기 유지) 값이 사라지거나 최대값으로 잘리지 않도록 개선.
- `tsc --noEmit`, `eslint` 모두 오류 0건 확인.

## 2026-08-30 (추가10) — 슬라이더 숫자 입력란에 천 단위 콤마 표시

- **요청**: 500 / 5,000 / 50,000 / 500,000처럼 큰 금액 숫자를 콤마로 구분해서 보여줬으면 좋겠다는 요청.
- **수정**: `src/components/Slider.tsx`의 직접 입력란을 `type="number"`(콤마 표시 불가)에서 텍스트 입력으로 전환. 입력란에 포커스가 없을 때는 항상 천 단위 콤마가 적용된 값을 보여주고, 사용자가 타이핑하는 동안에는 입력 중인 원본 텍스트를 그대로 보여줘 커서가 튀지 않도록 함(포커스 해제 시 다시 콤마 형식으로 정리). 콤마는 UI 언어와 무관하게 항상 "," 기준으로 통일. 원화처럼 자릿수가 큰 값(예: 3,000,000,000)도 잘리지 않도록 입력란 폭도 넓힘.
- `tsc --noEmit`, `eslint` 모두 오류 0건 확인.

## 2026-08-30 (추가11) — FIRE 목표 자산 카드 너비 확대 + 나이·기간 단위 표시

- **확인**: "FIRE까지 남은 기간"의 18.9는 실제로 18.9년(년 단위)이며, 개월로 환산하면 약 227개월이라는 점을 사용자에게 미리 확인 — 사용자는 "년" 단위 유지를 선택.
- **문제**: 결과 카드 3개(목표 자산/달성 나이/남은 기간)가 항상 동일한 1:1:1 너비였는데, 원화처럼 자릿수가 큰 통화의 "FIRE 목표 자산" 값이 카드 폭을 넘어가 잘려 보였음.
- **수정**:
  - `ResultCards.tsx`의 그리드 비율을 1:1:1에서 2:1:1로 변경(목표 자산 카드가 더 넓어지고, 달성 나이·남은 기간 카드는 좁아짐 — 두 카드는 원래 짧은 숫자만 표시하므로 좁아져도 문제없음). 숫자 글자 크기도 반응형으로 소폭 조정(`text-2xl` → `sm:text-3xl`).
  - "FIRE 달성 나이"에 나이 단위(ko: 세, ja: 歳, en/es: 단위 없이 숫자만 — 각 언어 관용 표현에 맞춤), "FIRE까지 남은 기간"에 기간 단위(ko: 년, ja: 年, en: yrs, es: años)를 4개 언어 번역 파일(`messages/*.json`)에 추가하고 결과 카드·A/B 비교 테이블 양쪽에 모두 적용.
- `tsc --noEmit`, `eslint` 모두 오류 0건 확인.

## 2026-08-30 (추가12) — 결과 카드 숫자 중앙정렬 + 통화/나이/기간 단위어 공백 추가

- **확인**: 통화 기호(₩, $ 등)는 그대로 유지하고 뒤에 단위어를 추가할지, 단위어를 어느 언어로 표시할지 사용자에게 미리 확인 — "기호 유지 + 뒤에 단위어 추가", "해당 언어의 통화 명칭으로 번역" 선택.
- **수정**:
  - `ResultCards.tsx`/`ComparisonTable.tsx`: 항목명(라벨)은 그대로 두고, 실제 표시되는 숫자 값만 칸 중앙정렬로 변경.
  - "FIRE 목표 자산" 값에 통화 단위어를 숫자와 한 칸 띄워서 추가(예: ₩1,010,638,298 원, $50,000 dollars, ¥6,000,000 円, €45,000 euros, £40,000 pounds). `messages/*.json`에 `calculator.currencyUnits`(통화 코드별 단위어, 언어별 번역) 신규 추가.
  - "FIRE 달성 나이"/"FIRE까지 남은 기간" 단위 표기도 숫자와 단위어 사이에 공백을 넣도록 통일(예: `48.9세` → `48.9 세`, `18.9년` → `18.9 년`, 영어 `18.9yrs` → `18.9 yrs`) — 4개 언어 모두 동일한 방식 적용.
- `tsc --noEmit`, `eslint` 모두 오류 0건 확인.

## 2026-08-31 (추가13) — 가이드 아티클 매일 자동 발행(예약 작업) 파이프라인 구축

- **배경**: ExifLens/FlyDroneMap은 매일 한국시간(KST) 오전 6시에 가이드 아티클을 1개씩 자동 발행하는 예약 작업이 이미 있음. firelic에도 동일 기능을 요청받아, 두 프로젝트의 기존 예약 작업 설정을 먼저 조사한 뒤 진행 방식을 사용자에게 확인.
- **확인 사항** (사용자 재확인 완료):
  - firelic은 GitHub 원격 저장소가 없어 기존 두 프로젝트와 동일한 "공개 저장소 clone → 콘텐츠 생성 → 로컬에서 커밋/push" 방식을 그대로 쓸 수 없었음. 도메인 구매와 GitHub 저장소 생성은 무관한 별개 작업이라는 점을 안내한 뒤, 사용자가 "지금 GitHub 저장소 생성"을 선택 — ExifLens/FlyDroneMap과 동일한 검증된 클라우드 예약 발행 방식을 재사용하기로 결정.
  - 콘텐츠 자동 커밋 여부, 콘텐츠 구조 유지 여부는 "권장안 그대로 진행"으로 확인 — 로컬 git 커밋까지 자동화, 기존 TypeScript 배열 구조(`src/content/guides/{locale}.ts`) 유지.
  - 발행 대기 주제 큐는 "Claude가 제안"으로 확인 — 기존 4개 카테고리(FIRE Basics & Concepts / Saving & Investing Strategy / Country & Tax Considerations / Retirement Life & Withdrawal Strategy)에 각 6개씩, 총 24개 주제를 신규 제안.
- **작업 시작 전 백업**: `firelic_backup_20260831_011823` 생성 (기존 정책과 동일하게 node_modules/.next/.git 제외).
- **구조적 차이 반영**: ExifLens/FlyDroneMap은 콘텐츠가 MDX 파일이라 새 파일만 추가하면 되지만, firelic은 4개 언어 각각 하나의 TS 배열 파일이므로 "클라우드 세션이 새 항목이 반영된 완성본 4개 파일 전체를 만들어 전달 → 로컬 스크립트는 파일 통째로 교체" 방식으로 설계(부분 텍스트 삽입보다 안전).
- **신규 파일**:
  - `automation/guide-topics-queue.json`: 24개 예정 주제 큐(카테고리/한국어·영어 제목/발행 여부) 추가.
  - `automation/publish-guide.command`: 로컬 발행 스크립트 최초 설치(실행 권한 부여, macOS 격리 속성 해제 완료). ExifLens/FlyDroneMap의 스크립트를 기반으로, 콘텐츠 반영 단계만 "MDX 파일 복사"에서 "TS 배열 파일 4개 전체 교체"로 수정.
  - `firelic-github-setup.command`: GitHub 저장소 최초 연결(1회성) 스크립트. **사용자가 github.com에서 빈 Public 저장소(`SH8952/firelic`)를 먼저 만든 뒤 이 스크립트를 1회 실행해야 함 — 아직 미완료 상태.**
- **예약 작업(Routine) 등록**: "FIRE Calculator 가이드 자동 발행 (매일 06:00 KST)" — cron `0 21 * * *`(UTC 21:00 = KST 06:00). ExifLens/FlyDroneMap과 동일하게 KST 날짜 계산 규칙(`TZ=Asia/Seoul date +%Y-%m-%d`)과 E-E-A-T 콘텐츠 품질 기준을 반영. 국가별 세금/연금 제도를 다루는 주제가 많아, 확인되지 않은 국가별 세법 정보를 단정적으로 서술하지 않도록 별도 주의사항 추가.
- **남은 작업(사용자)**: (1) github.com에서 `SH8952/firelic` 빈 Public 저장소 생성, (2) `firelic-github-setup.command` 더블클릭 실행 — 이 두 가지가 끝나야 다음 날 06:00 KST 예약 발행이 정상 동작함.

## 2026-08-31 (추가14) — Vercel 프로젝트 연결 및 첫 배포 완료 (도메인 구매 전)

- **확인**: 도메인 구매와 Vercel 프로젝트 연결은 무관한 별개 작업이라는 점을 안내드리고, 사용자가 "도메인 구매 전에 Vercel 연결 진행"을 요청 — GitHub 연결에 이어 Vercel도 먼저 연결하기로 함.
- **진행 중 이슈**: Vercel MCP 도구로 GitHub 저장소 연결 프로젝트 생성 시도 시 "git 연결 확인 실패(404)" 오류가 반복 발생. 원인은 도구 응답의 지연/캐시 문제로 추정되며, 실제로는 Moneypick 팀 안에 정상적으로 프로젝트가 생성되고 있었음(개인 계정에 중복 생성된 것을 사용자가 확인 후 삭제하기도 함). 최종적으로 `SH8952/Firelic` 저장소가 Vercel 프로젝트 `firelic`에 정상 연결됨을 대시보드에서 확인.
- **첫 배포 트리거**: 저장소 연결 이후에는 새 push가 있어야 첫 배포가 시작되는 구조라, 빈 커밋(`ddbeb2f`)을 만들어 push를 요청. device_bash 브릿지는 GitHub 인증정보가 없어 push는 사용자가 직접 맥 터미널에서 진행(참고: 한글 폴더명 유니코드 정규화 문제로 경로 직접 입력이 실패해, Tab 자동완성으로 우회).
- **결과**: 배포 성공(41초 소요), `https://firelic.vercel.app` 정상 서비스 확인(한국어 페이지 스크린샷으로 결과 카드 단위 표기까지 정상 렌더링 확인).
- **참고**: GitHub 쪽에서 저장소가 `SH8952/firelic` → `SH8952/Firelic`(대문자 F)로 표시되나, git은 대소문자 구분 없이 리다이렉트되어 정상 동작. 필요 시 로컬 `git remote set-url origin https://github.com/SH8952/Firelic.git`로 정리 가능(선택 사항, 기능상 문제 없음).
- **남은 것**: 커스텀 도메인(`firelic.com`)은 이후 구매 시 Vercel Domains 설정에서 연결 예정. 그 전까지는 `firelic.vercel.app` 임시 주소로 계속 이용 가능.

## 2026-08-31 (추가15) — 제휴 링크 후보 교체: Webull → Wise

- **배경**: Webull은 신생 사이트에 대한 제휴 승인이 까다롭다는 점을 확인. 현금성 수수료 + 비교적 신청 문턱이 낮은 제휴처를 조사한 뒤 사용자와 확인.
- **조사 결과 공유**: 대형 브로커의 자체 직접 신청보다 Impact/CJ/ShareASale/Awin/Rakuten 같은 제휴 네트워크를 통한 신청이 신생 사이트에 유리하다는 점, 증권사/브로커 제휴는 대부분 포인트가 아닌 현금(CPA/레브셰어)으로 지급된다는 점을 안내.
- **확인**: 사용자는 현재 어떤 제휴 네트워크에도 가입되어 있지 않음(신규 가입 필요) — Webull 대체 후보로 **Wise**(해외송금, Partnerize 네트워크를 통해 신청, CPA 방식 현금 지급)를 선택.
- **수정**: `src/components/FireCalculator.tsx`의 `AFFILIATE_PARTNERS` 배열에서 "Webull"을 "Wise"로 교체(Interactive Brokers/eToro는 유지). 실제 제휴 링크는 아직 미승인 상태라 `href`는 계속 placeholder("#") 유지.
- **남은 작업(사용자)**: Wise 제휴 프로그램은 https://join.partnerize.com/wise/en 에서 직접 신청 필요(계정 생성/신청 대행 불가). 승인 후 실제 트래킹 링크를 받으면 `AFFILIATE_PARTNERS`의 `href`를 실제 링크로 교체 예정. Interactive Brokers/eToro도 아직 미신청 상태이므로 함께 신청 필요.
- `tsc --noEmit`, `eslint` 모두 오류 0건 확인.

## 2026-08-31 (추가16) — 원클릭 git 커밋+push 스크립트 추가

- **배경**: 매번 터미널에 `git push origin main` 등을 직접 입력해야 했던 불편함을 없애기 위해, 더블클릭 한 번으로 커밋+push까지 끝나는 스크립트를 요청받음.
- **추가**: `firelic-push.command` — 더블클릭 시 터미널이 열려 (1) 변경사항 전체를 `git add -A` 후 타임스탬프 포함 커밋, (2) `git push origin main`, (3) 완료/실패 메시지 출력, (4) 성공 시 3초 후 터미널 창 자동 종료(publish-guide.command와 동일한 AppleScript 방식). 커밋할 변경사항이 없으면 커밋은 건너뛰고 push만 진행. push 실패 시에는 자동으로 닫지 않고 사용자가 확인할 수 있도록 유지.
- 실행 권한 부여 및 macOS 격리 속성(xattr) 해제 완료 — Gatekeeper 경고 없이 바로 실행 가능.

## 2026-08-31 (추가17) — 로컬 정리: 불필요 파일 제거 + 백업 위치를 firelic 하위로 통일

- **정리 요청**: 작업 폴더 안 불필요한 파일 정리, 그리고 백업 폴더가 firelic 상위 폴더(`애드센스 제휴 마케팅/`)에 생성되고 있던 것을 앞으로는 firelic 폴더 하위에 생성하도록 변경 요청받음.
- **삭제(정리 대상, `_to_delete/`로 이동됨 — Finder에서 최종 삭제는 사용자가 직접)**: 오래된 `.next` 빌드 캐시 잔재(`.next_stale3_*`, `.next_stale4_*`), `.DS_Store`, `tsconfig.tsbuildinfo`(모두 재생성되는 파일), 더 이상 쓰지 않는 `firelic-github-setup.command`(GitHub 최초 연결 완료로 목적 달성, git에서도 제거).
  - 참고: 이 device_bash 브릿지는 `rm`이 기본적으로 막혀 있고, `device_request_delete_permission`도 한글 폴더명의 유니코드 정규화(NFC/NFD) 불일치로 인해 사용할 수 없었음(원인 재확인, 기존 알려진 이슈와 동일). 대신 `mv`로 `_to_delete/` 폴더에 모아뒀으니 Finder에서 이 폴더를 통째로 휴지통으로 옮기면 정리 완료.
- **백업 위치 이동**: 상위 폴더에 있던 백업 2개(`firelic_backup_20260830_192533`, `firelic_backup_20260831_011823`)를 `firelic/_backups/`로 이동.
- **자동화 스크립트 수정**: `automation/publish-guide.command`의 `BACKUP_DIR`을 `${REPO}_backup_...`(상위 폴더)에서 `$REPO/_backups/backup_...`(firelic 하위)로 변경, rsync 시 `_backups`/`_to_delete` 자기 자신은 백업 대상에서 제외하도록 수정(무한 재귀 방지).
- `.gitignore`에 `/_to_delete/`, `/_backups/` 추가(둘 다 git 추적 대상 아님).
- 앞으로 세션에서 만드는 모든 백업(`firelic_backup_*` 등)도 firelic 폴더 하위(`_backups/`)에 생성하도록 통일.

## 2026-08-31 (추가18) — push 스크립트를 "상시 설치형"에서 "필요할 때마다 자동 생성 + 1회용"으로 전환

- **확인**: firelic-push.command를 상시 설치해두는 방식 대신, 앞으로는 로컬에 push가 필요한 커밋이 쌓일 때마다 Claude가 요청 없이도 새 원클릭 push 스크립트를 자동으로 만들어 전달하고, 사용자가 실행하면 커밋+push+완료 메시지+3초 후 터미널 종료에 이어 **스크립트 자기 자신도 삭제**되는 방식으로 전환하기로 확인.
- **수정**: 상시 설치돼 있던 `firelic-push.command`는 git에서 제거(더 이상 유지하지 않음).
- **적용 시점**: 이번 대화 이후 로컬 커밋이 push되지 않은 상태로 남을 때마다 자동 적용.

## 2026-08-31 (추가19) — firelic.com 도메인 실제 연결 + SEO/GA4 환경변수 반영

- **도메인 구매 완료**: `firelic.com`을 Namecheap에서 구매 완료.
- **Vercel 도메인 연결**: Vercel firelic 프로젝트 Domains에 `firelic.com`, `www.firelic.com` 추가. Vercel이 안내한 DNS 레코드(A `@` → `216.198.79.1`, CNAME `www` → `f867d9fc41dfe8fa.vercel-dns-017.com.`)를 Namecheap Advanced DNS에 등록, 두 도메인 모두 Valid Configuration 확인. `firelic.com`(apex) 접속 시 `www.firelic.com`으로 308 리다이렉트되며 실제 서비스는 www에서 제공됨. SSL 인증서는 Vercel이 자동 발급.
- **GA4 데이터 스트림 신규 생성**: ExifLens/FlyDroneMap과 동일하게 공용 GA4 속성("경제적 자유를 찾아 떠나자", 계정 skysmoga)에 firelic 전용 웹 스트림 "FIRE Calculator"(URL: `https://www.firelic.com`)를 추가하고 측정 ID(`G-TX5XJZ7QDJ`) 확인.
- **환경변수 반영**: Vercel firelic 프로젝트 Environment Variables(Production + Preview)에 `NEXT_PUBLIC_SITE_URL=https://www.firelic.com`, `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TX5XJZ7QDJ` 등록. `.env.example`도 동일하게 갱신(캐노니컬/사이트맵 기준 도메인을 apex가 아닌 실제 서빙 도메인인 www로 명시).
- **재배포 및 검증**: 환경변수는 재배포해야 반영되므로 최신 프로덕션 배포를 Redeploy. 배포 완료 후 `https://www.firelic.com/robots.txt`의 sitemap 경로, `<link rel="canonical">`, GA4 gtag 스크립트(`G-TX5XJZ7QDJ`) 로드까지 브라우저에서 직접 확인 완료.
- **남은 수동 작업**: 애드센스 신청 시 사이트 URL을 `https://www.firelic.com`으로 등록(사용자 직접 진행).

## 2026-08-31 (추가20) — 애드센스 준비: ads.txt 등록 + 검증 스크립트 연결

- **`public/ads.txt` 생성**: `google.com, pub-0042120343274941, DIRECT, f08c47fec0942fa0` — ExifLens/FlyDroneMap과 동일한 애드센스 계정.
- **`src/components/AdSenseScript.tsx` 신규 추가**: `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` 환경변수가 설정된 경우에만 AdSense 검증/오토애즈 스크립트(`adsbygoogle.js`)를 로드. `pub-`/`ca-pub-` 접두어 모두 지원(ExifLens/FlyDroneMap과 동일 패턴). `src/app/[locale]/layout.tsx`에 `<GoogleAnalytics />` 옆에 연결.
- **환경변수**: `.env.example`에 `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=pub-0042120343274941` 반영, Vercel firelic 프로젝트 Environment Variables(Production + Preview)에도 동일하게 등록 후 재배포.
- **참고**: 실제 광고 유닛(`<ins class="adsbygoogle">`)은 아직 붙이지 않음 — `AdSlot`은 애드센스 승인 및 실제 광고 유닛 슬롯 ID 발급 후에 실제 광고로 교체 예정. 이번 작업은 애드센스 신청/크롤러 검증을 위한 준비 단계.
- `npx tsc --noEmit`, `npx eslint` 통과 확인.

## 2026-08-31 (추가21) — 소셜 공유 미리보기 이미지(OG image) + JSON-LD 구조화 데이터 추가

- **JSON-LD 구조화 데이터**: `src/lib/seo.ts`에 `webApplicationJsonLd()` 추가(schema.org `WebApplication` 타입, 이름/URL/설명/카테고리/무료 여부 포함). ExifLens와 동일한 패턴. `src/app/[locale]/layout.tsx`의 `<body>` 최상단에 `application/ld+json` 스크립트로 삽입해 각 locale 페이지마다 렌더링.
- **OG 공유 이미지**: `src/app/[locale]/opengraph-image.tsx` 신규 추가. Next.js 파일 기반 메타데이터 컨벤션(`next/og`의 `ImageResponse`)을 사용해 1200x630 PNG를 요청마다 동적으로 생성 — 별도 정적 이미지 파일 없이 브랜드 컬러(#1E8E5A/#F5A623)와 "FIRE Calculator" 타이틀로 카카오톡/X/페이스북 공유 미리보기가 표시됨. 별도 `openGraph.images` metadata 수정 없이 Next.js가 자동으로 인식.
- **검증**: `npx tsc --noEmit`, `npx eslint` 통과 확인. (참고: 이 컨테이너 환경은 SWC 네이티브 바이너리 다운로드가 네트워크 제한으로 실패해 `next build` 자체는 로컬에서 끝까지 돌리지 못했으나, 코드 변경분 자체는 타입/린트 검증 완료 — 실제 프로덕션 빌드는 push 후 Vercel에서 정상 진행됨.)

## 2026-08-31 (추가22) — publish-guide.command 타입 검사 오탐 수정 (tsconfig exclude 추가)

- **증상**: 가이드 자동 발행 스크립트(`publish-guide.command`)가 콘텐츠를 `automation/*.ts` → `src/content/guides/*.ts`로 복사한 뒤 실행하는 `npx tsc --noEmit` 검증 단계에서, 복사 후 `automation/` 폴더에 남아있는 원본 스테이징 파일들까지 타입 검사 대상에 포함되어 "Cannot find module './types'" 오류가 발생(스테이징 파일 옆에는 `types.ts`가 없고, 실제 앱이 쓰는 `src/content/guides/`에만 있음). 실제 서비스 코드에는 문제가 없는 오탐이었음.
- **원인**: `tsconfig.json`의 `exclude`가 `node_modules`만 지정돼 있어 `automation/`, `_backups/`, `_to_delete/` 폴더의 스테이징/백업 `.ts` 파일까지 타입 검사에 포함됨.
- **수정**: `tsconfig.json`의 `exclude`에 `automation`, `_backups`, `_to_delete` 추가. `src/` 어디에서도 `automation/`을 참조하지 않는 것을 확인(grep)한 뒤 반영 — 앱 빌드/타입 검사에 영향 없음.
- **검증**: `npx tsc --noEmit`, `npx eslint` 모두 통과 확인. 이제 `publish-guide.command`를 다시 실행해도 이 오탐이 재발하지 않음.

## 2026-08-31 (추가23) — 자동 발행 정리: automation/ 임시 스테이징 파일 정리

- `publish-guide.command`가 실행되던 중 `npx tsc --noEmit` 검증이 자기 자신을 방해하는 상황(추가22 참고)에서, 발행이 실제로는 정상 처리(콘텐츠 → `src/content/guides/`에 반영, `guide-topics-queue.json` 갱신)되었으나 스크립트의 최종 `git add`(지정 경로만 add)가 클라우드 쪽에서 이미 커밋해둔 것과 겹쳐 "반영할 변경사항 없음"으로 안내되었음. 정상 동작이며 콘텐츠 유실 없음.
- 그 과정에서 `automation/` 폴더에 남아있던 원본 스테이징 사본(en.ts/ko.ts/ja.ts/es.ts/new-queue.json/changelog-snippet.txt)이 실수로 git에 함께 커밋됐던 것을 확인 후 별도 커밋으로 정리(삭제) 완료 — 실제 서비스 콘텐츠는 `src/content/guides/`에 그대로 유지됨.

## 2026-08-31 (추가24) — PageSpeed Insights 모바일 성능 개선 (62점 → 개선 작업)

- **배경**: 사용자가 Google Search Console에서 PageSpeed Insights 모바일 리포트를 확인해 요청. 성능 62점(접근성 95/권장사항 100/SEO 100)이었고, FCP 4.9초·LCP 7.3초로 느린 편(TBT 30ms, CLS 0은 양호) — 애드센스 심사에는 영향 없는 순수 성능 항목임을 확인 후 진행.
- **① 차트 지연 로딩(가장 큰 항목, 293KiB "사용하지 않는 자바스크립트")**: `src/components/FireCalculator.tsx`에서 `FireChart`(Chart.js + react-chartjs-2)를 정적 import 대신 `next/dynamic(..., { ssr: false })`로 전환. 계산기 입력/결과 UI가 먼저 렌더링되고, 차트 라이브러리는 별도 청크로 분리되어 그 이후에 로드됨. 레이아웃 밀림 방지용 스켈레톤(고정 높이 placeholder) 추가.
- **② 정적 자산 캐시 수명(16KiB)**: `next.config.ts`의 `headers()`에 `public/`의 브랜드/아이콘 SVG(file/globe/logo-icon/logo-wordmark/next/vercel/window.svg) 전용 규칙 추가 — `Cache-Control: public, max-age=31536000, immutable`. `ads.txt`/`sitemap.xml`/`robots.txt`는 이 규칙에서 제외해 최신 상태 유지.
- **③ 레거시 자바스크립트 정리(14KiB)**: `package.json`에 `browserslist` 필드 추가(최신 Chrome/Firefox/Safari/Edge 2개 버전 + `not dead`/`not IE 11`/`not op_mini all`) — 구형 브라우저 호환 변환 코드 축소.
- **④ 렌더링 차단/네트워크 종속 체인**: 별도 변경 없음 — ①의 효과로 초기 로드 체인이 짧아지며 함께 개선될 것으로 예상.
- **검증**: `npx tsc --noEmit`, `npx eslint` 모두 통과. 실제 라이트하우스 재측정은 배포 후 사용자가 PageSpeed Insights에서 재실행해 확인 필요(디바이스 브릿지 환경에서는 `next build` 완주가 안 되어 로컬 라이트하우스 실측 불가 — 5장 참고).

## 2026-08-31 (추가25) — 네이버 서치어드바이저(웹마스터 도구) 사이트 소유확인 연결

- **배경**: 사용자가 네이버 서치어드바이저에서 `https://firelic.com` 사이트 소유확인을 "HTML 태그" 방식으로 진행 중이었고, 발급된 메타 태그(`naver-site-verification`)를 코드에 반영해달라고 요청.
- **`src/app/[locale]/layout.tsx`**: `NAVER_SITE_VERIFICATION` 환경변수가 설정된 경우에만 `generateMetadata()`의 `verification.other`에 `naver-site-verification` 메타 태그를 추가하도록 구현(값이 없으면 렌더링 안 됨 — GA/애드센스와 동일한 옵트인 패턴).
- **환경변수**: `.env.example`에 `NAVER_SITE_VERIFICATION=c72111442439bd4f815bd5febc60faefb3c0386c` 추가, Vercel firelic 프로젝트 Environment Variables(Production+Preview, Config 타입)에도 동일하게 등록.
- **검증**: `npx tsc --noEmit`, `npx eslint` 통과. 배포 후 페이지 소스에서 `<meta name="naver-site-verification" ...>` 태그 렌더링 확인 필요 — 확인되면 네이버 서치어드바이저에서 "소유확인" 버튼 클릭.

## 2026-08-31 (추가26) — 네이버 서치어드바이저 URL 검사 경고 대응 (제목/설명 길이 단축)

- **배경**: 사용자가 네이버 서치어드바이저 "URL 검사"에서 `https://firelic.com` 기준으로 확인한 결과, 3가지 주황색 경고를 확인해 공유(스크린샷). 점검 결과:
  1. `robots.txt가 존재하지 않습니다` — 실제로는 `firelic.com`/`www.firelic.com` 모두 robots.txt가 정상 응답함(직접 확인 완료). 실제 서비스 도메인은 www인데 네이버에는 apex(firelic.com)가 사이트로 등록돼 있어, 네이버 로봇이 apex→www 리다이렉트를 따라가지 않아 발생한 것으로 추정. **코드 문제 아님** — 해결책은 네이버 서치어드바이저에 `https://www.firelic.com`을 사이트로 추가 등록하는 것(사용자 안내, 5장 참고: Claude in Chrome/내장 브라우저 둘 다 정책상 네이버 서치어드바이저 접속이 차단되어 자동화 불가, 사용자가 직접 진행 필요).
  2. `페이지 제목 40자 초과`: "FIRE Calculator — Early Retirement Simulator" → **"FIRE Calculator — Retire Early Planner"(38자)로 단축**.
  3. `페이지 설명 80자 초과`: 기존 문장 → **"Simulate your path to Financial Independence, Retire Early (FIRE) instantly."(76자)로 단축**.
- **수정 파일**: `src/app/[locale]/layout.tsx`의 `generateMetadata()` title/description (모든 로케일 공통 적용, OpenGraph 타이틀/설명은 기존 값 유지).
- **검증**: `npx tsc --noEmit`, `npx eslint src` 모두 통과. (`npx eslint .`로 전체 실행 시 `_backups/` 안의 예전 `.next` 빌드 잔재 때문에 무관한 대량 오류가 나오는 것을 확인 — 실제 서비스 코드와 무관, 추후 정리 필요 메모만 남김.)
- **남은 절차(사용자 진행)**: 네이버 서치어드바이저에서 `https://www.firelic.com`을 신규 사이트로 추가하고 HTML 태그 방식으로 소유확인 진행 필요.

## 2026-08-31 (추가27) — 네이버 서치어드바이저 URL 검사 경고 해소 확인

- 추가26에서 진행한 제목/설명 길이 단축(커밋 `26dcea8`) 및 `https://www.firelic.com` 사이트 추가 등록 이후, 사용자가 네이버 서치어드바이저 URL 검사를 재실행해 **robots.txt / 페이지 제목 / 페이지 설명 경고 3건이 모두 정상(✅)으로 전환된 것을 확인**함. 해당 건 완료 처리.

## 2026-09-01 (추가28) — 가이드 콘텐츠 저장 형식을 ExifLens/FlyDroneMap과 동일한 개별 MDX 파일 구조로 전면 전환

- **배경**: 사용자가 예약 발행 스크립트(publish-guide.command) 실행 중 `.git/HEAD.lock` 충돌로 커밋이 실패한 것을 계기로, firelic만 push되는 파일 형식이 ExifLens/FlyDroneMap과 다르다는 점을 지적함. 확인 결과:
  - ExifLens/FlyDroneMap: 가이드 1건마다 `content/guides/<locale>/<slug>.mdx` 개별 파일이 새로 추가되는 구조.
  - firelic(기존): `src/content/guides/{en,ko,ja,es}.ts`라는 큰 TypeScript 배열 파일 자체를 매번 통째로 덮어쓰는 구조.
  - `.git/HEAD.lock` 충돌의 실제 원인은 클라우드 세션과 로컬 터미널의 동시 git 실행(8-7장)이지만, 다른 두 프로젝트와 동일한 구조로 통일하면 매번 건드리는 파일 범위가 작아져 충돌 위험도 줄어든다고 판단해 전면 리팩토링 진행.
- **패키지 추가**: `@mdx-js/mdx`, `gray-matter`, `remark-gfm`, `rehype-slug`, `rehype-autolink-headings`, `@tailwindcss/typography` (ExifLens와 동일 버전) — `npm install`로 정상 설치 확인.
- **콘텐츠 마이그레이션**: 기존 `src/content/guides/{en,ko,ja,es}.ts`에 있던 가이드 12건(초기 10건 + 자동발행 2건, 언어별 총 48개 .mdx)을 Node(`--experimental-strip-types`)로 직접 읽어와 frontmatter(title/description/publishedAt/category)가 포함된 `content/guides/<locale>/<slug>.mdx` 개별 파일로 변환. 내용 유실 없이 전량 이관 확인(변환 전후 guide 개수 en/ko/ja/es 각 12건 일치).
- **`src/lib/guides.ts` 신규**: ExifLens의 `src/lib/guides.ts`를 기반으로 구현 — `getGuideSlugs`/`getGuideMeta`/`getAllGuidesMeta`/`getGuidesByCategory`/`compileGuide`. 카테고리 표시 순서는 firelic의 4개 카테고리(FIRE Basics & Concepts / Saving & Investing Strategy / Country & Tax Considerations / Retirement Life & Withdrawal Strategy) 고정 순서를 유지.
- **소비 코드 수정**: `src/app/[locale]/guides/page.tsx`, `src/app/[locale]/guides/[slug]/page.tsx`(MDX를 `compileGuide`로 컴파일해 렌더링하도록 변경), `src/app/sitemap.ts`가 `@/content/guides` 대신 `@/lib/guides`를 사용하도록 수정. `globals.css`에 `@plugin "@tailwindcss/typography";` 추가, 가이드 본문에 `prose prose-neutral dark:prose-invert` 클래스 적용.
- **기존 구조 제거**: `src/content/guides/{index,types,en,ko,ja,es}.ts`를 저장소에서 삭제(git rm), 로컬에는 `_to_delete/old_src_content_guides/`로 보관(사용자가 Finder에서 최종 삭제 가능).
- **`automation/publish-guide.command` 재작성**: ExifLens/FlyDroneMap과 동일한 방식으로 전환 — 매일 전달받는 파일이 `guide-<slug>-{en,ja,ko,es}.mdx` 개별 파일 4개 + `new-queue.json`이 되며, 각각 `content/guides/<locale>/<slug>.mdx`로 복사하고 해당 4개 파일 + 큐 + CHANGELOG만 `git add`한다. 기존에 자동 발행이 실패하며 `automation/` 폴더에 남아있던 구버전 스테이징 파일(en.ts/ko.ts/ja.ts/es.ts/new-queue.json/changelog-snippet.txt)은 `_to_delete/`로 정리.
- **검증**: `npx tsc --noEmit`, `npx eslint src` 모두 통과. **`npm run build`(Turbopack) 로컬 실행 결과 78개 페이지 전부 정상 생성 확인** — MDX 컴파일 포함 전체 빌드 파이프라인이 정상 동작함을 확인함(마지막 `.next` 캐시 정리 단계에서만 브릿지 특유의 EPERM 권한 오류가 발생했으나 실제 빌드 산출물과는 무관, 8-7장에 이미 기록된 환경 제약과 동일 유형).
- **참고**: 이후 매일 예약 발행 시 클라우드 세션은 ExifLens/FlyDroneMap과 동일하게 `guide-<slug>-{en,ja,ko,es}.mdx` 4개 파일 + `new-queue.json` + `changelog-snippet.txt`를 만들어 전달하는 방식으로 전환됨.

## 2026-09-01 (추가29) — FAQ 페이지 신설 및 상단 공통 헤더(SiteHeader) 도입

- **배경**: 사용자 요청: (1) 사이트에 없던 "자주 묻는 질문(FAQ)" 페이지를 ExifLens와 동일한 방식(아코디언 UI + FAQPage JSON-LD)으로 신설, (2) 하단 푸터에 있던 "소개(About)"·"가이드(Guides)" 링크를 최상단 우측, 라이트/다크 테마 버튼 왼쪽으로 이동, (3) 언어 선택 드롭다운을 테마 버튼 오른쪽으로 이동, (4) 상단 헤더 간격을 ExifLens 헤더 스타일(h-16, max-w-6xl)에 맞게 조정. 작업 전 확인 결과 firelic은 사이트 전체에 적용되는 별도 헤더 컴포넌트가 없었고(로케일 스위처만 우측 상단에 단독 배치), 테마 토글 버튼은 메인 계산기 페이지(FireCalculator.tsx) 안에만 있어 `/about`, `/guides` 페이지에는 테마 버튼도, 홈으로 돌아가는 링크도 없는 상태였음을 사용자에게 알리고, 공통 헤더 신설 및 헤더 좌측 로고+홈 링크 추가에 대해 확인받은 뒤 진행함.
- **`src/components/SiteHeader.tsx` (신규)**: 모든 로케일 페이지 상단에 공통 적용되는 헤더. 좌측 로고(홈 링크), 우측에 소개·가이드·FAQ 내비게이션 링크 → 테마 토글 → 언어 선택 드롭다운 순서로 배치. `h-16` 높이, `max-w-6xl` 컨테이너, `px-4` 패딩, 하단 보더로 ExifLens 헤더 스타일에 맞춤.
- **`src/app/[locale]/layout.tsx`**: 기존 로케일 스위처 단독 배치(`flex justify-end px-4 pt-3`)를 제거하고 `<SiteHeader />`로 교체.
- **`src/components/SiteFooter.tsx`**: "소개"·"가이드" 링크 제거(헤더로 이동 완료). 개인정보처리방침·이용약관·제휴 마케팅 고지 링크만 유지.
- **`src/components/FireCalculator.tsx`**: 페이지 내부 로컬 헤더에서 `ThemeToggle` 제거(전역 SiteHeader로 이동해 중복이므로). 로고+부제목만 유지.
- **`src/app/[locale]/faq/page.tsx` (신규)**: ExifLens의 `/faq` 페이지와 동일한 방식(`<details>/<summary>` 아코디언, `FAQPage` schema.org JSON-LD)으로 신설. 콘텐츠는 FIRE Calculator에 맞게 새로 작성한 8개 질문/답변(FIRE 정의, FIRE 넘버 계산법, 4% 규칙의 한계, 회원가입 불필요, 시나리오 비교, 지원 통화, 금융 자문 아님 고지, 무료 이용).
- **`messages/{en,ko,ja,es}.json`**: `nav.faq` 내비게이션 라벨 추가, `Faq.title`/`Faq.subtitle`/`Faq.items[]`(질문/답변 8쌍) 4개 언어 모두 추가.
- **`src/app/sitemap.ts`**: `STATIC_PATHS`에 `/faq` 추가.
- **검증**: `npx tsc --noEmit` 통과, `npx eslint src` 통과(0 errors), `npm run build`(Turbopack) 82/82 페이지 정상 생성 확인(기존 78 → FAQ 페이지 4개 로케일 추가로 82). 최종 `.next` 캐시 정리 단계의 `EPERM: unlink '.../export-detail.json'` 오류는 기존에도 확인된 device_bash 브리지 FUSE 권한 관련 무해한 오류로 코드 정확성과 무관.
- **참고**: ExifLens는 헤더에 별도 테마 토글이 없어 "동일한 방식"은 FAQ 페이지의 UI/구조 패턴(아코디언 + JSON-LD)에 한정해 적용했고, 헤더의 테마 토글·언어 선택 배치는 firelic 자체 요구사항에 맞춰 새로 설계함. 커밋 전 `firelic/_backups/backup_20260901_065724/`에 전체 백업 생성 완료(표준 백업 규칙 준수).

## 2026-09-01 (추가30) — 헤더에 로고/제목/부연설명 통합 + 모바일 햄버거 메뉴 + 언어 표시 단축

- **배경**: 사용자가 스크린샷으로 현재 화면을 보여주며 다음을 요청: (1) 계산기 페이지 안에 있던 로고+"FIRE Calculator" 제목+부연설명을 최상단 헤더 좌측(기존 아이콘만 있던 위치)으로 이동, (2) 이동한 텍스트의 폰트 크기를 ExifLens 헤더 스타일(제목 text-lg, 부연설명 text-xs)에 맞춰 축소, (3) 헤더에 있던 기존 아이콘 전용 로고는 중복이므로 삭제, (4) 페이지 안의 기존 헤더 블록(로고+부연설명)은 완전히 제거, (5) 모바일에서는 소개/가이드/FAQ 링크가 줄바꿈되지 않도록 ExifLens와 동일하게 햄버거 버튼(☰) 뒤로 숨기고 테마 토글·언어 선택은 계속 노출, (6) 헤더~광고 사이 간격을 다른 프로젝트 기준으로 재조정, (7) 언어 선택 드롭다운 표시를 ExifLens와 동일하게 "한국어/日本語" 대신 "EN/KO/JA/ES" 2자리 약어로 변경. AskUserQuestion으로 7가지 항목 및 햄버거 아이콘 구현 방식(lucide-react 설치 여부)을 확인받은 뒤 진행.
- **`lucide-react` 패키지 추가**: ExifLens와 동일한 Menu/X 아이콘 사용(버전 `^1.38.0`, ExifLens의 `^1.34.0`과 같은 메이저 범위).
- **`src/components/SiteHeader.tsx` 재작성**: 좌측에 로고 아이콘 + "FIRE Calculator"(`text-lg font-bold`) + 부연설명(`calculator.subtitle` 재사용, `text-xs`, `hidden sm:block`)을 함께 배치(계산기 페이지에서 이동). 데스크톱(`sm:` 이상)에서는 소개·가이드·FAQ 링크 + 테마 토글 + 언어 선택이 한 줄로 노출되고, 모바일에서는 테마 토글·언어 선택만 노출하고 나머지 링크는 햄버거 버튼(`lucide-react`의 `Menu`/`X`) 뒤에 숨겼다가 클릭 시 헤더 아래로 펼쳐지는 드롭다운 내비게이션으로 표시(ExifLens의 `site-header.tsx`와 동일한 구조).
- **`src/components/FireCalculator.tsx`**: 페이지 안의 기존 로컬 헤더 블록(로고 + 부연설명)을 완전히 제거. 최상단 컨테이너 여백을 `py-8` → `py-10`으로 조정해 헤더~광고 사이 간격을 ExifLens 등 다른 프로젝트의 헤더~본문 간격 기준에 맞춤. 이제 사용하지 않는 `Logo` import 제거.
- **`src/components/LocaleSwitcher.tsx`**: 표시 라벨을 `LOCALE_LABELS`에서 "한국어"/"日本語" 같은 현지어 표기 대신 ExifLens의 `src/i18n/routing.ts`(`localeLabels`)와 동일한 "EN"/"KO"/"JA"/"ES" 2자리 약어로 변경.
- **`messages/{en,ko,ja,es}.json`**: `nav.openMenu`/`nav.closeMenu`(햄버거 버튼 aria-label) 4개 언어 추가. 이동된 부연설명은 새 문구를 만들지 않고 기존 `calculator.subtitle` 번역을 그대로 재사용(문구 일관성 유지).
- **검증**: 작업 전 `_backups/backup_20260901_071512/`로 백업 생성. `npx tsc --noEmit` 통과, `npx eslint src` 통과(0 errors), `npm run build`(Turbopack) 82/82 페이지 정상 생성 확인. 최종 `.next` 캐시 정리 단계의 `EPERM: unlink '.../export-detail.json'` 오류는 기존에도 확인된 device_bash 브리지 FUSE 권한 관련 무해한 오류로 코드 정확성과 무관. `npm install lucide-react`는 브릿지의 `node_modules/@unrs/.resolver-binding-wasm32-wasi-*` 잔재 폴더로 인해 처음엔 `ENOTEMPTY`로 실패했으나, 해당 잔재 폴더를 정리한 뒤 재시도해 정상 설치됨(5장에 참고용으로만 기록, 반복 발생 시 참고).

## 2026-09-01 (추가31) — 메인 페이지 하단에 "이용 방법" 섹션 추가 + 슬라이더 입력칸 단위(세/%) 표시 버그 수정

- **배경**: 사용자가 ExifLens의 "ExifLens 사용법" 섹션(제목 + 원형 번호 1~4 + 설명) 스크린샷과, 슬라이더 입력칸 우측에 큰 글씨로 "세"/"%" 단위가 표시된 예시 스크린샷을 첨부하며 두 가지를 요청: (1) 동일한 구조의 "이용 방법" 섹션을 메인 페이지 최하단 광고(DisclaimerFooter 바로 위 마지막 AdSlot) 바로 위에 추가, (2) 슬라이더 입력칸 우측에 나이는 "세", 비율 입력은 "%" 단위를 표시.
- **버그 발견**: `src/components/Slider.tsx`에 `suffix` prop이 이미 존재하고 `realReturnPct`/`withdrawalRatePct`/`effectiveTaxRatePct` 슬라이더에는 `suffix="%"`가 전달되고 있었으나, 실제로는 접근성용 `sr-only` 텍스트에만 쓰이고 화면에는 전혀 렌더링되지 않고 있던 것을 확인. `currentAge`/`targetAge` 슬라이더에는 애초에 suffix가 전달되지도 않았음.
- **`src/components/Slider.tsx` 수정**: 입력창 우측에 `suffix`가 있으면 굵은 글씨(`text-lg font-bold`)로 실제로 보이도록 렌더링하는 `<span aria-hidden="true">`를 추가.
- **`src/components/FireCalculator.tsx`**: `currentAge`/`targetAge` 슬라이더에 `suffix={t("fireAgeUnit")}`를 추가(결과 카드에서 이미 쓰이던 로케일별 나이 단위를 재사용 — ko/ja는 "세"/"歳", en/es는 빈 문자열). `realReturnPct`/`withdrawalRatePct`/`effectiveTaxRatePct`는 기존 `suffix="%"` 그대로 유지 — 이번 버그 수정으로 이제 실제로 화면에 표시됨.
- **`src/components/UsageGuideSection.tsx` (신규)**: ExifLens의 `home-usage-section.tsx`(제목 + 원형 번호 아코디언 목록)를 참고해 구현. ExifLens의 원본은 `next-intl/server`의 `getTranslations`를 쓰는 비동기 서버 컴포넌트지만, firelic의 계산기 페이지(`FireCalculator.tsx`)는 이미 `"use client"` 클라이언트 컴포넌트라 서버 컴포넌트를 직접 자식으로 import해 인스턴스화할 수 없으므로, 클라이언트용 `useTranslations` 훅을 쓰는 클라이언트 컴포넌트로 작성. `calculator.usageTitle`/`calculator.usageSteps[]`(4단계) 4개 언어 신규 작성.
- **배치**: `FireCalculator.tsx`의 최하단 `AdSlot`(display) 바로 위, `AffiliateBanner`가 있는 우측 컬럼과 그리드가 끝난 다음 줄에 `<UsageGuideSection />` 삽입.
- **`messages/{en,ko,ja,es}.json`**: `calculator.usageTitle`, `calculator.usageSteps[]`(4개 항목) 4개 언어 모두 신규 추가.
- **검증**: 작업 전 `_backups/backup_20260901_073507/`로 백업 생성. `npx tsc --noEmit` 통과, `npx eslint src` 통과(0 errors), `npm run build`(Turbopack) 82/82 페이지 정상 생성 확인. 최종 `.next` 캐시 정리 단계의 `EPERM` 오류는 기존에도 확인된 무해한 브릿지 오류.

## 2026-09-01 (추가32) — 슬라이더 단위(세/%) 폰트 크기 축소

- **배경**: 사용자가 8-14장에서 추가된 "세"/"%" 단위 표시를 확인한 뒤, 예시로 보여준 스크린샷은 눈에 띄게 하려고 일부러 크게 그린 것이었을 뿐 실제로는 다른 텍스트(입력값, 라벨)와 동일한 크기로 맞춰달라고 요청.
- **`src/components/Slider.tsx`**: 단위 표시 `<span>`의 클래스를 `text-lg font-bold` → `text-sm`(굵기 제거)으로 변경해 입력창 텍스트(`text-sm`)와 동일한 크기가 되도록 수정.
- **검증**: 작업 전 `_backups/backup_20260901_075913/`로 백업 생성. `npx tsc --noEmit`, `npx eslint src` 모두 통과.

## 2026-09-01 (추가33) — 투자 자산/저축·금액/생활비 슬라이더에 통화 기호 표시 추가

- **배경**: 사용자가 스크린샷을 첨부해, 현재 투자 자산·월 저축·투자 금액·은퇴 후 연간 생활비 3개 슬라이더의 입력칸 우측에 통화 기호($, €, £, ₩, ¥)가 표시되지 않아 나이/퍼센트 슬라이더와 달리 입력칸 정렬이 들쭉날쭉해 보인다고 지적. 선택된 통화에 따라 기호가 바뀌도록 요청.
- **원인**: `FireCalculator.tsx`가 세 슬라이더에 `formatValue={(v) => `${currencySymbol}${v.toLocaleString()}`}`를 전달하고 있었지만, `Slider.tsx`의 `formatValue`는 스크린리더 전용(sr-only) 텍스트 생성에만 쓰이고 화면에 보이는 입력창 텍스트에는 반영되지 않아 통화 기호가 실제로는 전혀 보이지 않았음(8-14에서 발견한 `suffix` 미사용 버그와 동일한 유형의 "죽은 prop" 문제).
- **`src/components/FireCalculator.tsx`**: 세 슬라이더(`currentPortfolio`, `monthlyContribution`, `annualExpenses`)의 `formatValue` prop을 제거하고 `suffix={currencySymbol}`로 교체. 이미 나이("세")·퍼센트("%") 슬라이더가 사용 중인 우측 suffix 배지 방식을 그대로 재사용해, 통화를 바꾸면($/€/£/₩/¥) 표시 기호도 즉시 함께 바뀜.
- **`.gitignore`**: 빌드 검증 중 macOS 브리지 환경에서 발생한 `.next` 캐시 EPERM 문제를 우회하기 위해 임시로 `.next`를 리네임한 잔여 폴더(`.next_old_*`)가 git에 추적되지 않도록 패턴 추가.
- **검증**: 작업 전 `_backups/backup_20260901_081058/`로 백업 생성. `npx tsc --noEmit`, `npx eslint src` 통과. `npm run build`도 82/82 정적 페이지 생성 성공(마지막 `.next/export-detail.json` 삭제 시 EPERM은 기존에도 발생하던 브리지 환경의 무해한 캐시 정리 오류).

## 2026-09-03 (추가34) — 구글 디스커버 대응(대표 이미지 자동 첨부) + 개발자 전용 가이드 이미지 관리 도구 이식

- **배경**: ExifLens에서 이미 구현·배포한 두 가지 기능(구글 디스커버 노출 대비 대표 이미지 자동 첨부 파이프라인, 로컬 개발 서버 전용 이미지 교체 도구)을 firelic에도 이식해 달라는 요청. Unsplash 검색어 소스는 "각 가이드에 tags 직접 입력", API 키는 "FlyDroneMap 키 재사용"(최근 설정, ExifLens 키와 실제 값이 다름을 확인 후 선택)으로 사용자 확인 후 진행.
- **`src/app/[locale]/layout.tsx`**: 루트 `generateMetadata`에 `robots: { googleBot: { "max-image-preview": "large" } }` 추가(구글 디스커버 노출 필수 조건).
- **`src/lib/guides.ts`**: `GuideFrontmatter` 타입에 `image`/`imageCredit`/`imageCreditUrl` 선택 필드 추가.
- **`content/guides/en/*.mdx` (14개 전부)**: 각 가이드 주제에 맞는 영문 `tags`(2개씩)를 새로 채워 넣음. 자동 첨부 스크립트가 검색어로 사용.
- **`automation/attach-guide-image.py` (신규)**: ExifLens 버전을 이식(저작자 표기 UTM을 `utm_source=FIRECalculator`로 변경). 발행 시 영문 tags로 Unsplash에서 가로 1600px webp 이미지를 검색·다운로드해 `public/guides/images/{slug}.webp`에 저장하고, 4개 언어 mdx frontmatter에 `image`/`imageCredit`/`imageCreditUrl`을 삽입. 실패(네트워크/키 없음/검색 결과 없음)해도 예외 없이 조용히 건너뛰고 텍스트만으로 발행 계속.
- **`automation/backfill-guide-images.py` (신규)**: 이미지가 없는 기존 가이드를 순회하며 위 로직을 일괄 적용하는 1회성 백필 스크립트. git add/commit/push는 하지 않음(호출부가 한 번에 처리).
- **`automation/publish-guide.command`**: 4개 언어 mdx 반영 직후 `attach-guide-image.py` 호출 지점 추가, 이미지 파일이 생성됐을 때만 `git add`에 포함하도록 수정.
- **`automation/.env`, `.env.local` (신규)**: `UNSPLASH_ACCESS_KEY`(FlyDroneMap과 공유하는 키) 등록. 둘 다 `.gitignore`의 `.env*` 패턴으로 이미 추적 제외됨.
- **개발자 전용 가이드 이미지 관리 도구 (신규)**: `src/lib/dev/guide-image-tool.ts`(검색/적용/업로드 서버 로직), `src/app/api/dev/guide-image-{search,apply,upload}/route.ts`(API 라우트 3개, `NODE_ENV !== "development"`면 즉시 403), `src/components/dev/guide-image-dev-panel.tsx`(가이드 상세 페이지 우측 하단 플로팅 패널). ExifLens는 shadcn/ui(Button/Input)를 쓰지만 firelic에는 해당 컴포넌트가 없어, 다른 firelic 컴포넌트와 동일하게 순수 HTML 엘리먼트 + `var(--color-...)` Tailwind 클래스로 재작성.
- **`src/app/[locale]/guides/[slug]/page.tsx`**: 대표 이미지 렌더링(`next/image`, `aspect-[16/9]`, `priority`) + "Photo by X on Unsplash" 저작자 표기(둘 다 있을 때만) 추가. 기존에 없던 `generateMetadata`를 새로 추가해 `openGraph.images`/`twitter.images`에 대표 이미지 연결. 로컬 개발 서버에서만 `<GuideImageDevPanel>` 렌더링.
- **네트워크 제약 확인**: 이 클라우드 세션(device_bash 브릿지 및 클라우드 컨테이너 모두)은 조직 이그레스 허용목록에 `api.unsplash.com`이 없어 `blocked-by-allowlist`로 직접 호출이 불가능함을 확인(`npm`/`github` 등은 정상 접속됨). 따라서 14개 기존 가이드에 대한 실제 이미지 백필은 이 세션에서 실행하지 못했고, 사용자가 실제 맥에서 `firelic-backfill-images.command`를 더블클릭해 직접 실행해야 함. **같은 이유로, 매일 자동 발행되는 신규 가이드의 이미지 자동 첨부도 발행 파이프라인이 실행되는 환경에 따라 실패(이미지 없이 발행)할 수 있음** — 실패해도 발행 자체는 막히지 않도록 설계되어 있으므로 이 경우 개발자 도구나 백필 스크립트로 나중에 보완 가능.
- **검증**: 작업 전 `_backups/backup_20260903_193820/`로 백업 생성. `npx tsc --noEmit`, `npx eslint src` 모두 통과. `npm run build`(Turbopack) 97/97 페이지 정상 생성 확인(마지막 `.next` 캐시 정리 단계의 `EPERM`은 기존에도 확인된 무해한 브릿지 오류). 프로덕션 빌드 산출물(`.next/server/app/**/guides/*.html` 등)에 개발자 패널 문자열("이미지 관리")이 전혀 포함되지 않음을 직접 확인해 `NODE_ENV` 조건부 렌더링이 실제로 동작함을 검증.
- **남은 절차(사용자 진행)**: (1) `firelic-backfill-images.command` 더블클릭 → 기존 14개 가이드 이미지 백필 + 커밋/push, (2) `firelic-push.command`로 이번 코드 변경사항 커밋/push, (3) 로컬 `npm run dev`로 개발 서버를 띄워 가이드 상세 페이지 우측 하단에 "🛠 이미지 관리 (DEV)" 패널이 뜨는지, 검색·적용·업로드가 정상 동작하는지 확인 권장.