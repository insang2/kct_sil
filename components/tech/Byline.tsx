// E-E-A-T 작성자·갱신일 표기. 날짜는 lib/series/dates.ts 상수만 사용 (ja는 en 폴백)
export default function Byline({ l, date }: { l: 'ko' | 'en'; date: string }) {
  return (
    <div className="tx-byline mt-3" style={{ color: '#9AA0A6', fontSize: '.82rem' }}>
      {l === 'ko' ? `작성: 한국건설트레이딩(KCT) · 최종 업데이트: ${date}` : `By Korea Construction Trading (KCT) · Last updated: ${date}`}
    </div>
  )
}
