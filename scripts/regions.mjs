// 기업마당 hashtags에는 광역 태그(충북, 강원 …)만 들어온다.
// 전국 공고는 16개 광역이 전부 붙어 나오므로 태그 개수로 전국 여부를 가른다.
// 시군은 태그에 없어서 소관기관명·공고명에서 따로 뽑는다(충북·강원만).
// 광주·전남은 2026년 통합돼 태그·기관명이 「전남광주」 하나다 — 그래서 광역이 17개가 아니라 16개.

const AREA_TAGS = [
  "서울", "부산", "대구", "인천", "전남광주", "대전", "울산", "세종",
  "경기", "강원", "충북", "충남", "전북", "경북", "경남", "제주",
];

// 태그가 이 개수 이상이면 특정 지역 사업이 아니라 전국 사업으로 본다
const NATIONWIDE_THRESHOLD = 15;

// 16개 광역 전부 (태그 → 공식 이름). 법인도구가 전국 회사 주소로 고르므로 다 모은다.
// 사이트 화면·아침 메일은 REGION_TREE에 있는 충북·강원·전국만 보여 준다(page.tsx·notify.mjs).
const OURS = {
  서울: { code: "seoul", name: "서울특별시" },
  부산: { code: "busan", name: "부산광역시" },
  대구: { code: "daegu", name: "대구광역시" },
  인천: { code: "incheon", name: "인천광역시" },
  전남광주: { code: "jeonnam-gwangju", name: "전남광주통합특별시" },
  대전: { code: "daejeon", name: "대전광역시" },
  울산: { code: "ulsan", name: "울산광역시" },
  세종: { code: "sejong", name: "세종특별자치시" },
  경기: { code: "gyeonggi", name: "경기도" },
  강원: { code: "gangwon", name: "강원특별자치도" },
  충북: { code: "chungbuk", name: "충청북도" },
  충남: { code: "chungnam", name: "충청남도" },
  전북: { code: "jeonbuk", name: "전북특별자치도" },
  경북: { code: "gyeongbuk", name: "경상북도" },
  경남: { code: "gyeongnam", name: "경상남도" },
  제주: { code: "jeju", name: "제주특별자치도" },
};

const SIGUN = [
  { code: "cheongju", name: "청주시", parent: "충청북도", keyword: "청주" },
  { code: "chungju", name: "충주시", parent: "충청북도", keyword: "충주" },
  { code: "jecheon", name: "제천시", parent: "충청북도", keyword: "제천" },
  { code: "boeun", name: "보은군", parent: "충청북도", keyword: "보은" },
  { code: "okcheon", name: "옥천군", parent: "충청북도", keyword: "옥천" },
  { code: "yeongdong", name: "영동군", parent: "충청북도", keyword: "영동" },
  { code: "jeungpyeong", name: "증평군", parent: "충청북도", keyword: "증평" },
  { code: "jincheon", name: "진천군", parent: "충청북도", keyword: "진천" },
  { code: "goesan", name: "괴산군", parent: "충청북도", keyword: "괴산" },
  { code: "eumseong", name: "음성군", parent: "충청북도", keyword: "음성" },
  { code: "danyang", name: "단양군", parent: "충청북도", keyword: "단양" },
  { code: "chuncheon", name: "춘천시", parent: "강원특별자치도", keyword: "춘천" },
  { code: "wonju", name: "원주시", parent: "강원특별자치도", keyword: "원주" },
  { code: "gangneung", name: "강릉시", parent: "강원특별자치도", keyword: "강릉" },
  { code: "donghae", name: "동해시", parent: "강원특별자치도", keyword: "동해" },
  { code: "sokcho", name: "속초시", parent: "강원특별자치도", keyword: "속초" },
  { code: "samcheok", name: "삼척시", parent: "강원특별자치도", keyword: "삼척" },
  { code: "taebaek", name: "태백시", parent: "강원특별자치도", keyword: "태백" },
  { code: "yeongwol", name: "영월군", parent: "강원특별자치도", keyword: "영월" },
  { code: "jeongseon", name: "정선군", parent: "강원특별자치도", keyword: "정선" },
  { code: "pyeongchang", name: "평창군", parent: "강원특별자치도", keyword: "평창" },
  { code: "hongcheon", name: "홍천군", parent: "강원특별자치도", keyword: "홍천" },
  { code: "hoengseong", name: "횡성군", parent: "강원특별자치도", keyword: "횡성" },
  { code: "cheorwon", name: "철원군", parent: "강원특별자치도", keyword: "철원" },
  { code: "hwacheon", name: "화천군", parent: "강원특별자치도", keyword: "화천" },
  { code: "yanggu", name: "양구군", parent: "강원특별자치도", keyword: "양구" },
  { code: "inje", name: "인제군", parent: "강원특별자치도", keyword: "인제" },
  { code: "goseong", name: "고성군", parent: "강원특별자치도", keyword: "고성" },
  { code: "yangyang", name: "양양군", parent: "강원특별자치도", keyword: "양양" },
];

export const NATIONWIDE = { code: "nationwide", name: "전국", parent: null };

// 태그가 광역 목록에 없으면 null (지금은 16개 전부 받으므로 실제로는 나오지 않는다)
export function classifyRegion(item) {
  const tags = String(item.hashtags ?? "").split(",").map((s) => s.trim());
  const areas = AREA_TAGS.filter((a) => tags.includes(a));

  if (areas.length === 0 || areas.length >= NATIONWIDE_THRESHOLD) return NATIONWIDE;

  const mine = areas.map((a) => OURS[a]).filter(Boolean);
  if (!mine.length) return null;

  const haystack = [item.jrsdInsttNm, item.excInsttNm, item.pblancNm].filter(Boolean).join(" ");
  const sigun = SIGUN.find((s) => s.parent === mine[0].name && haystack.includes(s.keyword));
  return sigun ?? mine[0];
}

// 화면에서 쓰는 지역 트리
export const REGION_TREE = [
  { code: "chungbuk", name: "충청북도", parent: null },
  ...SIGUN.filter((s) => s.parent === "충청북도").map(({ code, name, parent }) => ({ code, name, parent })),
  { code: "gangwon", name: "강원특별자치도", parent: null },
  ...SIGUN.filter((s) => s.parent === "강원특별자치도").map(({ code, name, parent }) => ({ code, name, parent })),
  NATIONWIDE,
];
