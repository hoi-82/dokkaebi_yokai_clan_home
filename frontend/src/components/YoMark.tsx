/** 캐릭터 이미지가 없을 때의 기본 프로필: 틀 한가운데 '妖' 글자 */
export default function YoMark({ size }: { size: number }) {
  return (
    <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#3A1A1A', color: '#F2B84B', fontFamily: "'Noto Serif KR', serif", fontWeight: 700, fontSize: `${Math.round(size * 0.46)}px`, lineHeight: 1 }}>
      妖
    </span>
  );
}
