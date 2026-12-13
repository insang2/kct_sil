import type { Metadata } from 'next';
import Link from 'next/link';
import Tx from '@/components/tech/Tx';
import { bySlug } from '@/lib/products-catalog';
import { enSpecs } from '@/lib/products-catalog-en';
import { TECH_UPDATED } from '@/lib/series/hubs';

type Lang = 'ko' | 'en' | 'ja';
const BASE = 'https://kconstrade.com';
const PATH = 'products/compare/dowsil-791-vs-795';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const isEn = lang === 'en';
  const title = isEn ? 'DOWSIL 791 vs 795: Differences & Comparison | KCT' : 'DOWSIL 791 vs 795 차이 비교 | KCT';
  const description = isEn
    ? 'DOWSIL 791 (curtain wall weatherseal) vs 795 (ASTM C1184 structural glazing + ±50% weatherseal): type, use and typical properties from the TDS summaries.'
    : 'DOWSIL 791(커튼월 웨더실링)과 795(ASTM C1184 구조 글레이징 + ±50% 웨더실링)의 유형·용도·대표 물성을 TDS 요약 기준으로 비교합니다.';
  return {
    title,
    description,
    alternates: {
      canonical: `${BASE}/${lang === 'ja' ? 'ko' : lang}/${PATH}`, // ja는 한국어 본문이라 ko로 통합
      languages: { ko: `${BASE}/ko/${PATH}`, en: `${BASE}/en/${PATH}`, 'x-default': `${BASE}/ko/${PATH}` },
    },
    openGraph: { title, description, url: `${BASE}/${lang}/${PATH}`, siteName: '한국건설트레이딩 (KCT)', type: 'article',
      images: [{ url: `${BASE}/assets/img/og-image.png`, width: 1200, height: 630, alt: title }] },
  };
}

// [ko 라벨, en 라벨, 791 스펙 키, 795 스펙 키] — 두 제품 모두 카탈로그에 있는 항목만 비교
const ROWS: [string, string, string, string][] = [
  ['제품 유형', 'Type', '제품 유형', '제품 유형'],
  ['표면경화시간', 'Skin-over time', '표면경화시간', '표면경화시간'],
  ['완전경화시간', 'Full cure', '완전경화시간', '완전경화시간'],
  ['비중', 'Specific gravity', '비중', '비중'],
  ['VOC', 'VOC', 'VOC 함량', 'VOC'],
  ['경도 (Shore A)', 'Hardness (Shore A)', '경도 (Shore A)', '경도 (Shore A)'],
  ['최대 인장강도', 'Max tensile strength', '최대 인장강도', '최대 인장강도'],
  ['최대 신율', 'Max elongation', '최대 신율', '최대 신율'],
  ['움직임 허용치', 'Movement capability', '움직임 허용치', '움직임 허용치'],
];

export default async function Compare791795({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const isEn = lang === 'en';
  const t = (ko: string, en: string) => (isEn ? en : ko);
  const a = bySlug('dowsil-791')!;
  const b = bySlug('dowsil-795')!;
  const val = (specs: Record<string, string>, k: string) => {
    const v = specs[k];
    return v ? (isEn ? Object.values(enSpecs({ [k]: v }))[0] : v) : null;
  };
  const rows = ROWS.map(([ko, en, ka, kb]) => ({ label: t(ko, en), x: val(a.specs, ka), y: val(b.specs, kb) })).filter((r) => r.x && r.y);

  const updated = TECH_UPDATED;
  const crumbs = [
    [t('홈', 'Home'), `${BASE}/${lang}`],
    [t('제품정보', 'Products'), `${BASE}/${lang}/products`],
    ['DOWSIL 791 vs 795', `${BASE}/${lang}/${PATH}`],
  ];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  };
  const th = { padding: '.6rem .8rem', textAlign: 'left' as const, borderBottom: '2px solid var(--tx-line)' };
  const td = { padding: '.6rem .8rem', borderBottom: '1px solid var(--tx-line)', verticalAlign: 'top' as const };

  return (
    <Tx>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="tx-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="mb-3">
            <Link href={`/${lang}`}>{t('홈', 'Home')}</Link><span> / </span>
            <Link href={`/${lang}/products`}>{t('제품정보', 'Products')}</Link><span> / </span>
            <span style={{ color: '#EDEDED' }}>791 vs 795</span>
          </nav>
          <h1 className="fw-bold mt-3">DOWSIL™ 791 vs 795 <span className="tx-light">{t('비교', 'Comparison')}</span></h1>
          <p>{t('커튼월 웨더실링용 791과 구조 글레이징 겸용 795를 카탈로그(TDS 요약) 기준으로 비교합니다.', 'DOWSIL 791 (curtain wall weatherseal) and 795 (structural glazing + weatherseal) compared from the catalog (TDS summaries).')}</p>
          <p style={{ fontSize: '.92rem' }}>{t('작성: 한국건설트레이딩(KCT) · 최종 업데이트: ', 'By Korea Construction Trading (KCT) · Last updated: ')}{updated}</p>
        </div>
      </section>

      <div className="container pb-5">
        <section className="my-5" aria-labelledby="h-diff">
          <h2 id="h-diff" className="tx-sec-h">{t('791과 795의 차이는?', 'What is the difference between DOWSIL 791 and 795?')}</h2>
          <p>
            {isEn
              ? 'DOWSIL 791 is a one-part neutral-cure sealant for curtain wall and façade weather sealing. DOWSIL 795 is also one-part and neutral-cure, but meets the ASTM C1184 structural glazing specification and, at ±50% movement capability, doubles as a weatherseal. Choose 795 for structural joints and 791 for non-structural weather sealing; structural use needs Dow technical review.'
              : 'DOWSIL 791은 커튼월·건물 외장 웨더실링용 1액형 중성 실란트이고, 795는 ASTM C1184 구조용 글레이징 규격을 만족하면서 ±50% 움직임 허용치로 웨더실링에도 쓸 수 있는 1액형 중성 실란트입니다. 구조 접합이 필요하면 795, 비구조 외장 웨더실링이면 791이 기준이며, 구조 글레이징 적용은 Dow 기술진의 검토가 필요합니다.'}
          </p>
        </section>

        <section className="my-5" aria-labelledby="h-table">
          <h2 id="h-table" className="tx-sec-h">{t('한눈에 비교', 'Side-by-side comparison')}</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
              <thead>
                <tr><th style={th}>{t('항목', 'Item')}</th><th style={th}>DOWSIL™ 791</th><th style={th}>DOWSIL™ 795</th></tr>
              </thead>
              <tbody>
                <tr><th scope="row" style={td}>{t('주요 용도', 'Typical use')}</th>
                  <td style={td}>{(isEn ? ['Curtain wall weather sealing', 'General glazing', 'Building façade joint sealing'] : a.applications).join(' · ')}</td>
                  <td style={td}>{(isEn ? ['Factory / field curtain wall structural glazing', 'Weatherproofing seals', 'Glass-to-aluminum bonding'] : b.applications).join(' · ')}</td></tr>
                <tr><th scope="row" style={td}>{t('규격', 'Standards')}</th>
                  <td style={td}>{a.specs['적용 규격']}</td>
                  <td style={td}>{t('ASTM C1184 구조용 글레이징 실란트 규격 만족 · ASTM C719 Class 50 (±50%)', 'Meets ASTM C1184 structural glazing sealant specification · ASTM C719 Class 50 (±50%)')}</td></tr>
                {rows.map((r) => (
                  <tr key={r.label}><th scope="row" style={td}>{r.label}</th><td style={td}>{r.x}</td><td style={td}>{r.y}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ color: 'var(--tx-mute)', fontSize: '.92rem', marginTop: '.75rem' }}>
            {t('수치는 Dow TDS를 요약한 대표 특성이며 규격값이 아닙니다. 시험 조건(경과 일수 등)이 제품마다 다를 수 있으므로 기준은 원문 TDS입니다.', 'Values are typical properties summarized from Dow TDS, not specifications. Test conditions (e.g. days of cure) may differ per product; always refer to the original TDS.')}
          </p>
        </section>

        <section className="my-5" aria-labelledby="h-links">
          <h2 id="h-links" className="tx-sec-h">{t('제품·TDS·견적', 'Products, TDS and quote')}</h2>
          <ul>
            <li><Link href={`/${lang}/products/dowsil-791`}>DOWSIL™ 791 {t('제품 상세', 'product page')}</Link></li>
            <li><Link href={`/${lang}/products/dowsil-795`}>DOWSIL™ 795 {t('제품 상세', 'product page')}</Link></li>
            <li><Link href={`/${lang}/tds`}>{t('TDS 자료실에서 확인·요청', 'Browse or request TDS in the TDS center')}</Link></li>
          </ul>
          <Link href={`/${lang}/quote`} className="btn btn-dark mt-2">{t('791·795 견적 요청', 'Request a quote for 791 / 795')} →</Link>
        </section>
      </div>
    </Tx>
  );
}
