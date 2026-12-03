/* =========================================================
   토모타비 시연 화면 (화면설계서 v0.5 + 시연기획안 v1.0, 홈 여행 넘기기는 v0.7 결정 72)
   - index.html의 상단(여행 3개 넘기기)·언어 전환 코드와 함께 동작
   - 금액·예약·날씨·위치는 모두 예시 값. 실제 결제나 외부 연결 없음
   차례: 1 도우미  2 상태  3 준비 목록  4 홈  5 루트·비용  6 서포터
         7 카드·한국어 카드  8 운영 화면  9 아래 창  10 동작  11 화면 이동·시작
   ========================================================= */

// ---------- 1. 도우미 ----------
const $ = (q, el = document) => el.querySelector(q);
const L = (ja, ko) => (lang === 'ja' ? ja : ko);                 // 지금 언어의 문구 고르기
const P = (o) => (typeof o === 'string' ? o : L(o.ja, o.ko));     // {ja, ko} 자료에서 고르기
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);  // 입력한 글자를 안전하게 표시
const RATE = 9.08;                                                // 환율 예시: 1엔 = 9.08원
const num = (n) => Math.round(n).toLocaleString('en-US');
const won = (n) => `₩${num(n)}`;
const yen = (n) => `${L('約', '약 ')}¥${num(Math.round(n / RATE / 10) * 10)}`;   // 원화 → 엔화(10엔 단위)
const both = (n) => `${yen(n)}${L('（', ' (')}${won(n)}${L('）', ')')}`;          // 엔화 먼저, 원화는 괄호
const hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;     // 분 → 14:00 형식

// 선 아이콘 (일부는 Lucide 모양)
const ICONS = {
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20M6 14h2"/>',
  pin: '<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  taxi: '<path d="M10 2h4M21 8l-2 2-1.5-3.7A2 2 0 0 0 15.6 5H8.4a2 2 0 0 0-1.9 1.3L5 10 3 8M7 14h.01M17 14h.01"/><rect width="18" height="8" x="3" y="10" rx="2"/><path d="M5 18v2M19 18v2"/>',
  doc: '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.500 1.500L13 8 4.800 6.200c-.5-.1-.9.1-1.100.5l-.3.5c-.2.5-.1 1 .3 1.300L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.500 5.300c.3.4.8.5 1.300.3l.5-.2c.4-.3.6-.7.5-1.200Z"/>',
  list: '<path d="m3 7 2 2 4-4M3 17l2 2 4-4M13 6h8M13 12h8M13 18h8"/>',
  train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 14h.01M15 14h.01M8 17l-2 4M16 17l2 4"/>',
  siren: '<path d="M7 18v-6a5 5 0 1 1 10 0v6M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2zM21 12h1M18.500 4.500 18 5M2 12h1M12 2v1M4.900 4.900l.7.7M12 12v6"/>',
  lang: '<rect x="3" y="5" width="18" height="13" rx="3"/><path d="M7.500 9.500h3v4M13.500 9v5.500M13.500 11.800h2.500"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h4"/>',
  back: '<path d="m15 5-7 7 7 7"/>', undo: '<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-4"/>', next: '<path d="m9 6 6 6-6 6"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m16.500 16.500 4 4"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11Z"/>',
  rain: '<path d="M4 14.900A7 7 0 1 1 15.700 8h1.800a4.500 4.500 0 0 1 2.500 8.200M16 14v6M8 14v6M12 16v6"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.500 8 8 9 4.500-1 8-4 8-9V6Z"/><path d="m9 12 2 2 4-4"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9ZM16.500 8.500a5 5 0 0 1 0 7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  phone: '<path d="M13.8 16.600a1 1 0 0 0 1.200-.3l.4-.5a2 2 0 0 1 1.600-.8h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.600l-.5.4a1 1 0 0 0-.3 1.200 14 14 0 0 0 6.400 6.400"/>',
  down: '<path d="m6 9 6 6 6-6"/>', star: '<path d="m12 2.800 2.850 5.780 6.370.93-4.610 4.490 1.090 6.350L12 17.350l-5.700 3 1.090-6.350L2.780 9.510l6.370-.93Z"/>',
  eye: '<path d="M3 3l18 18M10 6.200A9 9 0 0 1 21 12a13 13 0 0 1-2.500 3.300M6.500 7.500A13 13 0 0 0 3 12a9 9 0 0 0 12 5"/>',
};
const ic = (n, w = 1.6) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

const star = (on = true) => `<span class="gi${on ? ' solid' : ''}">${ic('star')}</span>`;   // 글자 크기에 맞춘 별(채움/선)
const gi = (n) => `<span class="gi">${ic(n, 2)}</span>`;                                   // 글자 사이에 넣는 작은 아이콘

// ---------- 2. 상태 (새로고침해도 같은 탭에서는 유지, '처음 상태로'로 되돌림) ----------
const mineItem = (ja, ko, d = false) => ({ t: { ja, ko }, d });
const newS = () => ({
  stage: 'pre',                        // pre 여행 전 · eve 출발 전날 · arrB 도착 전(지연) · arrA 도착 후 · mid 여행 중 · ret 귀국일 · aft 귀국 후
  was: null,                           // 출발 전날로 바꾸기 전의 체크 상태
  fold: true,                          // 모두 완료한 목록을 한 줄로 접어 둘지
  trips: [
    { app: { card: true, route: true }, hide: [], mine: {
      pre: [mineItem('パスポート', '여권', true), mineItem('変換プラグ（Cタイプ）', '변환 플러그 (C타입)'), mineItem('常備薬', '상비약'), mineItem('eSIMを購入', 'eSIM 구매')],
      arr: [mineItem('eSIMをオンにする', 'eSIM 켜기'), mineItem('チェックイン時間を確認', '체크인 시간 확인')],
      ret: [mineItem('免税手続き', '면세 환급'), mineItem('おみやげの買い忘れ確認', '기념품 확인')] } },
    { app: { route: true }, hide: [], mine: { pre: [mineItem('パスポート', '여권'), mineItem('変換プラグ（Cタイプ）', '변환 플러그 (C타입)')], arr: [], ret: [] } },
    { app: {}, hide: [], mine: { pre: [], arr: [], ret: [] } },
  ],
  booking: null,                       // 서포터 예약
  find: null,                          // 서포터 찾기 조건
  copied: null,                        // 복사한 성수 루트를 넣은 날 (1~3)
  day: 2,                              // 루트·예산에서 보는 날
  midIdx: 1, retIdx: 1, retPrep: false,
  adds: [],                            // 여행 중 추가로 기록한 지출
  budget: { all: false, two: false, extra: false },
  cardGot: false, cardSaved: false,
  rates: [[18000, 11000], [20000, 12000], [24000, 15000], [30000, 18000]],   // 일본어 수준별 [고객 요금, 서포터 지급액]
});
const KEY = 'tomotabi-demo-v05';
let S = newS();
try { const saved = JSON.parse(sessionStorage.getItem(KEY)); if (saved) S = Object.assign(newS(), saved); } catch (e) { /* 저장 불가 환경은 무시 */ }
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 무시 */ } };
// 저장하지 않는 화면 상태(검색어, 고른 탭 등)
const V = { phase: 'pre', q: '', pick: false, sort: 0, sup: 0, agree: false, h6: 'addr', cat: 'fav', big: null, fav: ['f1', 'f2'], allergy: '새우', place: null, exp: 'other', busy: {} };
const before = () => S.stage === 'pre' || S.stage === 'eve';                         // 아직 출발 전인지
const ended = () => S.stage === 'aft';                                              // 여행을 마치고 돌아온 뒤인지
const phaseOf = () => (cur > 0 || before() ? 'pre' : S.stage === 'ret' || ended() ? 'ret' : 'arr');
const stageDay = () => ({ pre: 0, eve: 0, arrB: 1, arrA: 1, mid: 2, ret: 3, aft: 4 })[S.stage];      // 여행 며칠째인지 (0 = 출발 전)
const DAYS = [null, { ja: '12/5(土)', ko: '12/5(토)' }, { ja: '12/6(日)', ko: '12/6(일)' }, { ja: '12/7(月)', ko: '12/7(월)' }];

// ---------- 3. 준비 목록 (홈과 체크리스트가 같은 자료를 씀) ----------
function bookTime(b = S.booking) {                 // 예약 시간. 도착이 늦어지면 픽업 시간도 40분 늦춤
  const s = b.start + (S.stage === 'arrB' && b.task === 2 && b.day === 1 ? 40 : 0);
  return { s: hm(s), e: hm(s + b.min) };
}
const pickup = () => S.booking && S.booking.task === 2 && S.booking;
// 항목: opt 선택(개수 제외) · go 이동할 화면 · act 누르면 할 일 · auto 예약 정보로 자동 체크
function appItems(i, phase) {
  const a = S.trips[i].app, seoul = i === 0, out = [];
  const add = (id, icon, title, sub, o) => out.push({ id, icon, title, sub, done: !!a[id], ...o });
  if (phase === 'pre') {
    if (seoul) add('card', 'card', L('交通カード 予約済み', '교통카드 예약 완료'), L('空港受け取り・後から精算', '공항 수령 · 나중에 정산'), { go: 'c1', auto: 1, label: L('予約済み', '예약 완료') });
    const sub = seoul ? L('仁川空港・明洞', '인천공항·명동') : a.route && i === 2 ? P(TRIPS[2].routeDone) : TRIPS[i][lang].t2s;
    add('route', 'pin', L('1日目のルートを作成', '1일 차 루트 만들기'), sub, { go: seoul ? 'r2:1' : '', act: 'fake', auto: 1, btn: L('作成する', '만들기'), label: L('作成済み', '작성 완료') });
    if (!seoul) add('flight', 'plane', L('航空便を入力', '항공편 입력'), L('到着時間 未定', '도착 시간 미정'), { act: 'app', btn: L('入力する', '입력하기'), label: L('入力済み', '입력 완료') });
    add('entry', 'doc', L('入国手続きを確認', '입국 절차 확인'), L('K-ETA・入国申告の最新情報', 'K-ETA·입국신고 최신 안내'), { act: 'app', btn: L('確認した', '확인했어요'), label: L('確認済み', '확인 완료') });
    const b = seoul && pickup();
    add('pickup', 'taxi', L('空港お迎えを予約', '공항 픽업 예약'), b ? `${L('任意', '선택')}・${bookTime().s} ${P(SUPS[b.sup].name)}` : seoul ? L('任意・到着 14:20 に合わせて', '선택 · 도착 14:20에 맞춰') : L('任意・到着時間に合わせて', '선택 · 도착 시간에 맞춰'),
      { opt: 1, auto: 1, done: seoul ? !!b && b.st > 0 : !!a.pickup, wait: !!b && b.st === 0, go: seoul ? (b ? 's5' : 's1:pickup') : '', act: 'fake', btn: L('予約する', '예약하기'), label: b && b.st === 0 ? L('確定待ち', '확정 대기') : L('予約済み', '예약 완료') });
  } else if (phase === 'arr') {
    add('imm', 'doc', L('入国審査・荷物受取', '입국 심사·짐 찾기'), L('パスポートを準備', '여권 준비'), { act: 'app', btn: L('できた', '했어요'), label: L('完了', '완료') });
    if (seoul) add('recv', 'card', L('交通カードを受け取る', '교통카드 수령'), L('T2 1階・予約コードを見せる', 'T2 1층 · 예약 코드 보여주기'), { done: S.cardGot, go: 'c3', auto: 1, btn: L('見せる', '보여주기'), label: L('受け取り済み', '수령 완료') });
    const b = seoul && pickup();
    if (b) {
      const late = S.stage === 'arrB' && b.day === 1;
      add('meet', 'taxi', `${L('お迎え', '공항 픽업')} ${bookTime().s}${late ? L('（変更）', ' (변경)') : ''}`, `${P(SUPS[b.sup].name)}${L('さん・B出口前', ' 님 · B 출구 앞')}`,
        { done: b.st >= 3, go: 's5', auto: 1, soft: late, btn: late ? L('連絡済み', '연락됨') : L('予約を見る', '예약 보기'), label: b.st === 4 ? L('完了', '완료') : L('進行中', '진행 중') });
    }
    add('move', 'train', seoul ? L('明洞へ移動', '명동으로 이동') : L('ホテルへ移動', '숙소로 이동'), seoul ? L('空港鉄道など 約75分・約¥520', '공항철도 등 약 75분 · 약 ¥520') : L('交通は未定', '교통편 미정'), { go: seoul ? 'r2:1' : '', act: 'app', btn: L('行き方', '가는 길'), label: L('完了', '완료') });
  } else {
    add('air', 'train', L('空港までのルート', '공항 가는 길'), seoul ? L('空港鉄道 約60分・約¥520', '공항철도 약 60분 · 약 ¥520') : L('交通は未定', '교통편 미정'), { go: seoul ? 'r2:3' : '', act: 'app', btn: L('行き方', '가는 길'), label: L('確認済み', '확인 완료') });
    if (seoul) {
      add('calc', 'calc', L('精算予定額を確認', '정산 예정 금액 확인'), both(14350), { act: 'app', go: 'c1', btn: L('確認する', '확인하기'), label: L('確認済み', '확인 완료') });
      add('back', 'card', L('交通カードを返却', '교통카드 반납'), L('T2出国フロア・24時間', 'T2 출국층 · 24시간'), { act: 'app', btn: L('返却した', '반납했어요'), label: L('返却済み', '반납 완료') });
    }
  }
  return out.map((x) => ({ ...x, hidden: S.trips[i].hide.includes(x.id) }));
}
function counts(i, phase) {                        // 선택 항목과 숨긴 항목은 빼고, 내 항목은 묶어서 1개로 셈 (모두 체크해야 완료, 없으면 안 셈. 사용자 결정 2026-12-03)
  const mine = S.trips[i].mine[phase];
  const list = [...appItems(i, phase).filter((x) => !x.opt && !x.hidden).map((x) => x.done), ...(mine.length ? [mine.every((x) => x.d)] : [])];
  return { n: list.filter(Boolean).length, all: list.length };
}
const phaseName = (p) => ({ pre: L('出発前の準備', '출발 전 준비'), arr: L('入国後のステップ', '입국 후 단계'), ret: L('帰国前のチェック', '귀국 전 체크') })[p];
function checklist() {
  const ph = phaseOf(), c = counts(cur, ph), done = c.n === c.all;
  const title = ph === 'pre' ? t('prep') : phaseName(ph);
  const cnt = `${c.n}/${c.all} ${L('完了', '완료')}`;
  if (done && S.fold) {
    const msg = { pre: L('準備完了！', '준비 완료!'), arr: L('ステップ完了！', '단계 완료!'), ret: L('チェック完了！', '체크 완료!') }[ph];
    return `<section class="sec prep"><button class="prog folded" data-act="fold" aria-expanded="false"><span class="display">${ic('check', 2.4)}${msg}</span><span>${cnt} ${ic('next', 2)}</span></button></section>`;
  }
  const shown = appItems(cur, ph).filter((x) => !x.hidden), first = shown.find((x) => !x.done && !x.opt && !x.soft);   // 먼저 할 일 하나만 진한 버튼
  const rows = shown.map((x) => {
    const busy = V.busy[cur + x.id];
    const link = x.go ? `data-go="${x.go}"` : '';
    const right = x.done || x.wait
      ? (x.go ? `<button class="state" ${link}>${x.label}${ic('next', 2)}</button>` : x.done && x.act === 'app' ? `<button class="state un" data-act="uncheck:${x.id}" aria-label="${x.title}: ${x.label}${L('。押すと取り消し', '. 누르면 취소')}">${x.label}${ic('undo', 2)}</button>`   // 직접 체크한 항목은 눌러서 취소
        : `<span class="state">${x.label}</span>`)
      : `<button class="go${x === first ? '' : ' ghost'}${x.soft ? ' soft' : ''}" ${x.go && !['calc', 'air'].includes(x.id) ? link : `data-act="${x.act}:${x.id}"`} ${busy ? 'disabled aria-busy="true"' : ''} aria-label="${x.title}: ${x.btn}">${x.btn}</button>`;
    return `<li data-k="${x.id}" class="task${x.done ? ' done' : x.wait ? ' wait' : x.opt ? ' opt' : ''}"><span class="ti" aria-hidden="true">${ic(x.icon)}<span class="dot">${ic(x.wait ? 'clock' : 'check', 3)}</span></span><span class="tt"><b>${x.title}</b><small>${x.sub}</small></span>${right}</li>`;
  });
  const m = S.trips[cur].mine[ph], mn = m.filter((x) => x.d).length;
  const cut = 1, left = c.all - c.n, ml = m.length && mn < m.length ? 1 : 0;   // 남은 개수를 앱 항목과 내 항목(묶음 1개)으로 나눠 보여 줌
  const sum = m.length ? m.slice(0, cut).map((x) => esc(P(x.t))).join('・') + (m.length > cut ? L(` ほか${m.length - cut}件`, ` 외 ${m.length - cut}개`) : '') : L('持ち物やメモを追加できます', '챙길 것·메모를 추가하세요');
  const mineRow = `<li data-k="mine" class="task${m.length && mn === m.length ? ' done' : ''}"><span class="ti" aria-hidden="true">${ic('list')}<span class="dot">${ic('check', 3)}</span></span><span class="tt"><b>${L('自分の項目', '내 항목')}</b><small>${sum}</small></span><button class="state" data-act="sheet:mine">${m.length ? `${mn}/${m.length}` : L('追加', '추가')}${ic('next', 2)}</button></li>`;
  // 미완료 항목이 자동으로 위로 (사용자 결정 2026-12-03): 미완료 → 확정 대기 → 완료 → (비어 있는 내 항목) → 개수에 안 넣는 선택 항목. 같은 묶음 안에서는 원래 순서
  const rank = (x) => (x.opt ? 3 : x.done ? 2 : x.wait ? 1 : 0);
  const mineRank = !m.length ? 2.5 : mn === m.length ? 2 : 0;
  const list = [...shown.map((x, i) => [rank(x), rows[i]]), [mineRank, mineRow]].sort((a, b) => a[0] - b[0]).map((x) => x[1]).join('');
  return `<section class="sec prep" aria-labelledby="h-prep">
    <div class="prog"><div class="prog-hd"><h2 class="display" id="h-prep">${title}</h2>${done ? `<button class="fold" data-act="fold" aria-expanded="true">${L('閉じる', '접기')}${ic('next', 2)}</button>` : ''}</div>
      <p>${done ? L('すべて完了しました', '모두 마쳤어요') : (ml && left - ml ? L(`あと${left}つ（アプリの項目${left - ml}・自分の項目）`, `${left}가지 남음 (앱 항목 ${left - ml} · 내 항목)`) : L(`あと${left}つで完了です`, `${left}가지만 더 하면 돼요`))}</p>
      <div class="bar"><div class="track" role="progressbar" aria-label="${title}" aria-valuemin="0" aria-valuemax="${c.all}" aria-valuenow="${c.n}"><div class="fill" style="--p:${c.all ? c.n / c.all : 0}"></div></div><span>${cnt}</span></div></div>
    <ul class="tasks" data-s="${cur}${ph}${S.stage}${lang}">${list}</ul>
  </section>`;
}
const mkey = new WeakMap(); let mkeyN = 0;            // 내 항목마다 바뀌지 않는 번호 (삭제·되돌리기 모션에서 같은 줄을 찾기 위함)
const mk = (o) => mkey.get(o) ?? (mkey.set(o, ++mkeyN), mkeyN);
function mineParts(ph) {                           // 내 항목: 목록 · 입력 · 자주 추가하는 항목
  const m = S.trips[cur].mine[ph];
  const sug = { pre: [['充電器', '충전기'], ['現金（円）', '현금(엔)'], ['お土産リスト', '기념품 리스트'], ['折りたたみ傘', '접이식 우산']], arr: [['両替', '환전']], ret: [['荷物の重さ', '짐 무게'], ['パスポート', '여권'], ['搭乗券', '탑승권']] }[ph]
    .filter(([ja]) => !m.some((x) => x.t.ja === ja));
  const u = V.undo && V.undo.trip === cur && V.undo.ph === ph ? V.undo : null, at = u ? Math.min(u.n, m.length) : -1;
  const undo = u ? `<li class="undo" role="status" data-k="undo"><span>${esc(P(u.item.t))}${L(' を削除しました', ' 삭제했어요')}</span><button class="link" data-act="undo">${L('元に戻す', '되돌리기')}</button></li>` : '';
  return {
    list: `<ul class="cks">${m.map((x, n) => `${n === at ? undo : ''}<li data-k="${mk(x)}"><button class="ck" role="checkbox" aria-checked="${x.d}" data-act="mine:${ph}:${n}"><i>${ic('check', 3)}</i>${esc(P(x.t))}</button><button class="mini" data-act="mdel:${ph}:${n}" aria-label="${esc(P(x.t))} ${L('を削除', '삭제')}">${ic('x')}</button></li>`).join('')}${at === m.length ? undo : ''}</ul>`,
    add: `<form class="addrow" data-form="mine:${ph}"><input name="v" maxlength="30" autocomplete="off" aria-label="${L('項目を入力', '항목 입력')}" placeholder="${L('項目を入力（30文字まで）', '항목 입력 (30자까지)')}"><button class="go">${L('追加', '추가')}</button></form>`,
    sug: (cls) => (sug.length ? `<p class="lab">${L('よく追加される項目', '자주 추가하는 항목')}</p><div class="chips${cls}">${sug.map(([ja, ko]) => `<button class="pillb" data-act="msug:${ph}:${ja}:${ko}">＋ ${L(ja, ko)}</button>`).join('')}</div>` : ''),
  };
}
function mineList(ph) { const x = mineParts(ph); return x.list + x.add + x.sug(''); }   // 체크리스트 화면용(예전 순서 그대로)
// 내 항목 시트: 위(탭) 고정 · 가운데 목록만 스크롤 · 아래(자주 추가 한 줄 + 입력) 고정
function mineSheet(ph) { const x = mineParts(ph); return `<div class="mtop">${phaseTabs()}</div><div class="mscroll">${x.list}</div><div class="mbot">${x.sug(' scroll')}${x.add}</div>`; }
const phaseTabs = () => seg([['pre', L('出発前', '출발 전')], ['arr', L('入国後', '입국 후')], ['ret', L('帰国前', '귀국 전')]], V.phase, 'phase');
const seg = (list, on, act) => `<div class="seg" role="group">${list.map(([k, n]) => `<button aria-pressed="${k === on}" data-act="${act}:${k}">${n}</button>`).join('')}</div>`;

// ---------- 4. 홈: 시점별 상단 문구와 내용 ----------
// 상단 서울 칸의 문구. 여행 전이면 원래 문구(undefined)를 그대로 씀
function stageText(key) {
  const d = [0, 2, 3, 4, 5, 6][['pre', 'eve', 'arr', 'mid', 'ret', 'aft'].indexOf(S.stage.slice(0, 3))];
  if (key === 'tripsAll') {                        // 화면낭독기용 제목. 넘겨 보는 여행 카드 수(새 여행 카드 제외)와 같은 수를 씀
    const past = SHOW_PAST ? 2 : 0;                 // 지난 여행 카드 수 (스위치는 index.html)
    const up = ended() ? 0 : before() ? TRIPS.length : TRIPS.length - 1, n = past + (ended() ? 1 : 0) + up + (!before() && !ended() ? 1 : 0);
    return L(`旅行 ${n}件（予定 ${up}件）`, `여행 ${n}개(예정 ${up}개)`);
  }
  if (!d) return undefined;
  if (key === 'trip2' || key === 'trip3') {        // 부산·제주의 남은 날짜도 함께 줄어듦
    const n = (key === 'trip2' ? 44 : 108) - d;
    return (lang === 'ja' ? JA : KO)[key].replace(/<em>\d+<\/em>/, `<em>${n}</em>`);
  }
  const head = (hi, big) => `<span class="hi">${hi}</span><b class="big">${big}</b>`;
  const two = (a, b) => `<span class="when">${a}</span><span class="facts">${b}</span>`;   // 첫 줄 날짜·시각, 둘째 줄 인원 (장소는 모든 카드에서 뺌, 사용자 결정 2026-12-03)
  const T = {
    eve: { trip1: L('<span class="hi">ソウル旅行</span><b><em>明日</em>出発！</b>', '<span class="hi">서울 여행</span><b><em>내일</em> 출발!</b>') },   // 제목은 6장 모두 40px 한 줄
    arrB: { trip1: head(L('さくらさん、まもなく到着です', '사쿠라 님, 곧 도착해요'), L('あと2時間', '2시간 남음')), meta1: two(L('15:00 到着予定・KE2708', '15:00 도착 예정 · KE2708'), '') },
    arrA: { trip1: head(L('さくらさん、ソウル到着', '사쿠라 님, 서울 도착'), L('ようこそ！', '환영해요!')), meta1: two(L('2026年12月5日(土)・1日目', '2026년 12월 5일(토) · 1일 차'), '') },
    mid: { trip1: head(L('さくらさん、2日目です', '사쿠라 님, 2일 차예요'), L('弘大散策', '홍대 나들이')), meta1: two(L('2026年12月6日(日)', '2026년 12월 6일(일)'), ''),
      warn: L('<b>14時ごろから雨の予報です。</b><br>延南洞は屋内カフェがおすすめです。', '<b>14시쯤부터 비 예보가 있어요.</b><br>연남동은 실내 카페 위주를 추천해요.') },
    ret: { trip1: head(L('さくらさん、3日目です', '사쿠라 님, 3일 차예요'), L('今日帰国', '오늘 귀국')), meta1: two(L('18:30 出発・KE719', '18:30 출발 · KE719'), '') },
    aft: { trip1: head(L('おかえりなさい、さくらさん', '다녀오셨어요, 사쿠라 님'), L('旅の思い出', '여행의 추억')), meta1: two(L('<span class="nw">2026年12月5日(土)</span><wbr><span class="nw">〜7日(月)</span>', '<span class="nw">2026년 12월 5일(토)</span><wbr><span class="nw">~7일(월)</span>'), `<span class="fact pax">${L('2名', '2명')}</span>`) },
  }[S.stage];
  return key === 'warn' && cur !== 0 ? undefined : T[key];
}
const stageChips = () => ({
  pre: [], eve: [], arrB: [L('遅延 +40分', '지연 +40분'), pickup() ? L('お迎えに連絡済み', '픽업 서포터에게 알림') : ''], arrA: [L('晴れ 3℃', '맑음 3℃'), '¥1 = ₩9.08'],
  mid: [L('午後から雨 6℃', '오후부터 비 6℃'), L('帰国まであと1日', '귀국까지 1일')], ret: [L('明洞から14:20出発がおすすめ', '명동에서 14:20 출발 추천')], aft: [],
})[S.stage].filter(Boolean);

const cardLine = (n, at) => `<section class="sec"><button class="row cardline" data-go="c1"><span class="ti">${ic('card')}</span><span class="tt"><small>${L('交通カード 残高', '교통카드 잔액')}・${at} ${L('確認', '확인')}</small><b>${both(n)}</b></span>${ic('next', 2)}</button></section>`;
const PLAN = {                                     // 여행 중·귀국일의 하루 일정 (설계서 예시)
  mid: [['10:00', { ja: 'ホテル出発', ko: '숙소 출발' }], ['11:00', { ja: '弘大（ホンデ）', ko: '홍대' }, { ja: '地下鉄2号線 約25分・約¥170｜10:35 出発がおすすめ', ko: '지하철 2호선 약 25분 · 약 ¥170 | 10:35 출발 추천' }, '홍대입구역'],
    ['14:00', { ja: '延南洞カフェ', ko: '연남동 카페' }, { ja: '徒歩15分', ko: '걸어서 15분' }, '연남동 카페'], ['18:00', { ja: 'ホテルに戻る', ko: '숙소 복귀' }, { ja: 'タクシー 約20分・約¥1,500（目安）', ko: '택시 약 20분 · 약 ¥1,500 (예상)' }, '']],
  ret: [['10:00', { ja: 'チェックアウト', ko: '숙소 퇴실' }], ['11:00', { ja: '明洞でショッピング', ko: '명동 쇼핑' }, { ja: 'ホテルから徒歩5分', ko: '숙소에서 걸어서 5분' }, '명동 쇼핑 거리'], ['13:00', { ja: '明洞で昼食', ko: '명동 점심' }, { ja: '徒歩5分（最後の予定）', ko: '걸어서 5분 (마지막 일정)' }, '명동 식당가']],
};
function nextBlocks(k) {                           // 다음 일정 + 오늘의 루트
  const idx = S[`${k}Idx`], plan = PLAN[k], n = plan[idx];
  const main = n ? `<section class="sec"><div class="box nextbox"><p class="lab">${L('次の予定', '다음 일정')}</p><h2 class="display">${n[0]} ${P(n[1])}</h2><p class="sub">${P(n[2])}</p>
      <div class="three"><button class="btn" data-act="arrive:${k}">${L('着いた', '도착했어요')}${ic('check', 2.4)}</button><button class="btn line" data-go="r2:${k === 'mid' ? 2 : 3}">${L('行き方', '가는 길')}</button><button class="btn line" data-act="showko:${n[3]}">${L('韓国語で見せる', '한국어로 보여주기')}</button></div></div></section>`
    : `<section class="sec"><div class="box"><h2 class="display">${L('今日の予定はすべて完了しました', '오늘 일정을 모두 마쳤어요')}</h2></div></section>`;
  return `${main}<section class="sec"><div class="box"><div class="sh"><h2 class="display">${L('今日のルート', '오늘의 루트')}</h2><button class="link" data-go="r2:${k === 'mid' ? 2 : 3}">${L('編集', '편집')}${ic('next', 2)}</button></div>
    <ol class="mini-route">${plan.map((p, i) => `<li class="${i < idx ? 'past' : i === idx ? 'now' : ''}"><time>${p[0]}</time><span>${P(p[1])}</span><em>${i < idx ? ic('check', 2.6) + `<span class="sr">${L('完了', '완료')}</span>` : i === idx ? L('次', '다음') : ''}</em></li>`).join('')}</ol>
    ${k === 'ret' ? `<button class="btn line wide" data-act="retprep">${L('帰国の準備をはじめる', '귀국 준비 시작')}</button>` : ''}</div></section>`;
}
// 여행 요약에 쓰는 예시 값: t0 이번 서울 여행, p0·p1 지난 여행 카드 (기획서 v0.7 H1-e)
const SUMS = {
  t0: { n: 9, yen: 52000, open: false, memo: 'r2:1' },
  p0: { n: 11, yen: 61000, open: true },
  p1: { n: 7, yen: 38000, open: false },
};
// 루트 공개는 위쪽 카드 버튼이 맡고(결정 72), 요약에는 「思い出を見る」(추억 보기)·「LINEで送る」
const tripSum = (k = 't0') => { const x = SUMS[k]; return `<section class="sec"><div class="box"><h2 class="display">${k === 't0' ? L('今回の旅', '이번 여행') : L('この旅', '이 여행')}</h2>
    <dl class="stats"><div><dd>${L('3日', '3일')}</dd><dt>${L('旅行日数', '여행 일수')}</dt></div><div><dd>${L(`${x.n}か所`, `${x.n}곳`)}</dd><dt>${L('訪れた場所', '방문한 곳')}</dt></div><div><dd>${L('約', '약 ')}¥${num(x.yen)}</dd><dt>${L('合計支出', '총 지출')}</dt></div></dl>${x.open ? `<p class="sub sharehint">${L('12人がこのルートを保存しました', '12명이 이 루트를 저장했어요')}</p>` : ended() || k !== 't0' ? `<p class="sub sharehint">${L('ルートを公開すると、次に行く人の参考になります', '루트를 공개하면 다음에 가는 사람에게 도움이 돼요')}</p>` : ''}
    <div class="two"><button class="btn line" ${x.memo ? `data-go="${x.memo}"` : 'data-x'}>${L('思い出を見る', '추억 보기')}</button><button class="btn" data-act="sheet:line">${L('LINEで送る', 'LINE으로 보내기')}</button></div></div></section>`; };
// 귀국 후: 이번 여행 요약 → 다음 여행 아이디어 → 새 여행 만들기
const IDEAS = [
  [{ ja: '釜山 2泊3日', ko: '부산 2박 3일' }, { ja: '海と市場の旅', ko: '바다와 시장 여행' }, 'assets/recommendations/busan-gamcheon.png'],
  [{ ja: '春のソウル 桜めぐり', ko: '봄 서울 벚꽃 여행' }, { ja: '4月のおすすめ', ko: '4월 추천' }, 'assets/hero-seoul-paper.png'],
];
const afterBlocks = (k) => `${k === 'new' ? '' : tripSum(k)}<section class="sec" aria-labelledby="h-idea"><div class="sh"><h2 class="display" id="h-idea">${L('次の旅のアイデア', '다음 여행 아이디어')}</h2><button class="link" data-go="m1">${L('すべて見る', '전체 보기')}${ic('next', 2)}</button></div>
    <div class="cards">${IDEAS.map(([a, b, img]) => `<button class="rcard" data-x><span class="rph"><img src="${img}" alt=""></span><span class="tt"><b>${P(a)}</b><small>${P(b)}</small></span></button>`).join('')}</div>
    ${k === 'new' ? '' : `<button class="btn wide newtrip" data-x>${L('新しい旅をつくる', '새 여행 만들기')}</button>`}</section>`;
function homeBlocks() {
  if (pastSel) return afterBlocks(pastSel);        // 지난 여행·새 여행 카드를 보는 중 (새 여행은 아이디어만)
  if (cur > 0 || before()) return checklist();
  if (ended()) return afterBlocks('t0');
  if (S.stage.startsWith('arr')) {
    return (S.cardGot ? cardLine(30000, '15:20') : '')
      + (S.stage === 'arrB' ? `<section class="sec"><div class="warn" role="note">${ic('clock')}<p><b>${L('到着が40分遅れています。', '도착이 40분 늦어지고 있어요.')}</b>${pickup() ? `<br>${L('お迎えの時間を自動で変更しました。', '픽업 시간을 자동으로 바꿨어요.')}` : ''}</p></div></section>` : '')
      + checklist() + `<section class="sec"><div class="box"><p class="lab">${L('今夜の予定', '오늘 저녁')}</p><h2 class="display">18:30 ${L('明洞で夕食', '명동에서 저녁')}</h2><p class="sub">${L('ホテルから徒歩5分', '숙소에서 걸어서 5분')}</p></div></section>`;
  }
  if (S.stage === 'mid') {
    const spent = 47000 + S.adds.reduce((a, x) => a + x.w, 0);
    return cardLine(17650, '9:12') + nextBlocks('mid') + `<section class="sec"><div class="box"><div class="kv tot"><h2 class="display">${L('今日の予算', '오늘 예산')}</h2><b>${both(132000)}</b></div>
      <div class="meter" role="progressbar" aria-label="${L('使った割合', '쓴 비율')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, Math.round(spent / 1320))}"><i style="width:${Math.min(100, spent / 1320)}%"></i></div>
      <div class="kv"><span>${L('使った金額', '쓴 금액')}</span><b>${both(spent)}</b></div><div class="kv small"><span>${L('うち交通（カードから自動）', '그중 교통 (카드에서 자동)')}</span><span>${both(3300)}</span></div>
      <div class="links in"><button class="link" data-act="sheet:exp">＋ ${L('支出を記録', '지출 기록')}</button><button class="link" data-go="r5:2">${L('予算の詳細', '예산 상세')}${ic('next', 2)}</button></div></div></section>`;
  }
  if (!S.retPrep) return cardLine(14350, '9:40') + nextBlocks('ret');
  return cardLine(14350, '9:40') + checklist() + tripSum();
}
// 다시 그리기 전의 막대 길이와 체크 상태를 기억했다가, 그린 뒤 바뀐 것만 움직임
const BARS = '#home-blocks .fill, #home-blocks .meter i';
let barKey = '';
function readBar() { const b = $(BARS); if (!b) return null; const w = b.getBoundingClientRect().width, all = b.parentElement.getBoundingClientRect().width; return all ? w / all : null; }
function growBar(old, key) {
  const b = $(BARS), same = key === barKey; barKey = key;
  if (!b || old === null || !same || calm.matches) return;
  const fill = b.classList.contains('fill'), now = fill ? +b.style.getPropertyValue('--p') : parseFloat(b.style.width) / 100;
  if (!now || Math.abs(now - old) < .005) return;
  b.style.transformOrigin = 'left';
  b.animate({ transform: fill ? [`scaleX(${old})`, `scaleX(${now})`] : [`scaleX(${old / now})`, 'scaleX(1)'] }, { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' });
}
const markKey = (x) => (x.closest('#sheet') ? 's' : 'p') + (x.dataset.act || '') + (x.querySelector('.tt b') || x).textContent;
const marks = () => [...document.querySelectorAll('#app .ck, #app .task, #sheet .ck')].map((x) => [markKey(x), x, x.classList.contains('done') || x.getAttribute('aria-checked') === 'true']);
function popMarks(old) {
  const was = new Map(old.map(([k, , d]) => [k, d]));
  marks().forEach(([k, x, d]) => { if (d && was.get(k) === false) x.classList.add('pop'); });
}
function renderHome() {
  const old = readBar();
  drawHome();
  growBar(old, `${cur}${pastSel}${S.stage}${S.retPrep}`);
}
// 준비 카드 접기·펼치기 모션 (Apple식: 튕김 없는 스프링, 도중에 다시 눌러도 지금 높이·속도에서 이어감)
//   녹색 카드 자체가 늘고 줄어듦(121px ↔ 60px). 글자는 겹치지 않게 차례로: 이전 글자가 처음 30%에서 사라진 뒤 새 글자가 30~80%에서 나타남
//   접을 때 목록은 녹색 카드 밑에 붙은 채 함께 올라가며 잘림. 아래 칸들도 높이를 따라 밀림
let foldRun = null;
const smooth = (q) => { q = Math.min(1, Math.max(0, q)); return q * q * (3 - 2 * q); };
const GREEN = ':scope > .prog:not(.morph-ghost)';
function foldSnap(sec) {                           // 다시 그리기 전, 지금 화면에 보이는 모습(움직이는 중이면 그 순간)을 기억
  const sr = sec.getBoundingClientRect(), g = sec.querySelector(GREEN), list = sec.querySelector('.tasks');
  if (!g) return null;
  const gr = g.getBoundingClientRect(), lr = list?.getBoundingClientRect();
  const copy = (x) => { const c = x.cloneNode(true); c.querySelectorAll('.morph-ghost, [id]').forEach((y) => (y.classList.contains('morph-ghost') ? y.remove() : y.removeAttribute('id'))); c.classList.add('morph-ghost'); c.setAttribute('aria-hidden', 'true'); c.inert = true; return c; };
  return { h: sr.height, gh: gr.height, gx: gr.left - sr.left, gy: gr.top - sr.top, gw: gr.width, text: copy(g),
    list: list && { el: copy(list), x: lr.left - sr.left, w: lr.width, d: lr.top - gr.bottom } };
}
function foldMotion(o) {
  const sec = $('#home-blocks .prep'), g = sec?.querySelector(GREEN);
  if (!g) return;
  if (calm.matches) { sec.animate({ opacity: [0, 1] }, 150); return; }   // 움직임 줄이기: 짧은 흐려짐만
  const to = sec.offsetHeight, gTo = g.offsetHeight, v = foldRun ? foldRun.v : 0;
  foldRun?.stop();
  const kids = [...g.children], lst = to < o.h ? o.list : null;          // 접을 때만 이전 목록을 붙여 둠
  sec.classList.add('folding'); g.style.overflow = 'hidden';
  o.text.classList.add('morph-text');                                     // 이전 글자만 (녹색 바탕 없이) 새 녹색 카드 위에 겹침
  Object.assign(o.text.style, { left: `${o.gx}px`, top: `${o.gy}px`, width: `${o.gw}px` });
  sec.append(o.text);
  if (lst) { Object.assign(lst.el.style, { left: `${lst.x}px`, width: `${lst.w}px` }); sec.append(lst.el); }
  const frame = (h) => {
    const q = o.h === to ? 1 : Math.min(1, Math.max(0, (h - o.h) / (to - o.h)));   // 진행도: 0 = 시작, 1 = 끝
    const gh = o.gh + (gTo - o.gh) * q;                                   // 녹색 카드 높이도 같은 진행도로
    sec.style.height = `${h}px`; g.style.height = `${gh}px`; o.text.style.height = `${gh}px`;
    o.text.style.opacity = 1 - smooth(q / .3);
    kids.forEach((x) => { x.style.opacity = smooth((q - .3) / .5); });
    if (lst) { lst.el.style.top = `${o.gy + gh + lst.d}px`; lst.el.style.opacity = 1 - smooth((q - .5) / .5); }
  };
  frame(o.h);
  foldRun = spring({ x: o.h, to, v, zeta: 1, response: .38, step: frame,
    done: () => {
      sec.classList.remove('folding'); sec.style.height = ''; g.style.height = ''; g.style.overflow = '';
      kids.forEach((x) => { x.style.opacity = ''; }); o.text.remove(); lst?.el.remove(); foldRun = null;
    } });
}
// 완료·취소로 순서가 바뀐 줄이 새 자리까지 미끄러짐 (튕김 없는 스프링). 움직이는 중에 다시 눌러도 지금 자리·속도에서 이어감
let rowRuns = new Map();                           // 줄 이름 → { y: 새 자리에서 떨어진 거리(px), up: 누른 줄인지, run: 스프링 }
const rowList = () => $('#home-blocks .prep > .tasks:not(.morph-ghost)');
function rowSnap() {                               // 다시 그리기 전 줄마다 보이는 자리와 속도
  const ul = rowList();
  if (!ul || !ul.offsetHeight) return null;
  return { s: ul.dataset.s, rows: new Map([...ul.children].map((x) => { const r = rowRuns.get(x.dataset.k); return [x.dataset.k, { top: x.offsetTop - ul.offsetTop + (r ? r.y : 0), v: r ? r.run.v : 0, up: !!r?.up, done: x.classList.contains('done') }]; })) };
}
function rowMotion(o) {
  rowRuns.forEach((r) => r.run.stop()); rowRuns = new Map();
  const ul = rowList();
  if (!o || !ul || ul.dataset.s !== o.s) return;   // 여행·시점·언어가 바뀐 것이면 움직이지 않음
  [...ul.children].map((el) => ({ el, k: el.dataset.k, p: o.rows.get(el.dataset.k), top: el.offsetTop - ul.offsetTop })).forEach(({ el, k, p, top }) => {
    if (!p) return;
    const y = p.top - top, hit = p.done !== el.classList.contains('done');
    if (Math.abs(y) < .5 && Math.abs(p.v) < 15) return;
    if (calm.matches) { if (hit) el.animate({ opacity: [0, 1] }, 150); return; }   // 움직임 줄이기: 짧은 흐려짐만
    const r = { y, up: hit || p.up };
    const draw = (n) => { r.y = n; el.style.transform = n ? `translateY(${n}px)` : ''; };
    if (r.up) el.classList.add('lift');            // 누른 줄은 다른 줄 위로 지나감
    draw(y);
    r.run = spring({ x: y, to: 0, v: p.v, zeta: 1, response: .4, step: draw, done: () => { el.classList.remove('lift'); rowRuns.delete(k); } });
    rowRuns.set(k, r);
  });
}
let drawnFor = '';                                 // 지금 아래에 그려진 여행. 다른 여행으로 바뀔 때는 접기 모션을 쓰지 않음
function drawHome() {
  const pre = before(), seoul = cur === 0 && !pastSel;
  const oldSec = $('#home-blocks .prep'), wasFolded = !!oldSec?.querySelector(':scope > .prog.folded:not(.morph-ghost)');
  const snap = oldSec ? foldSnap(oldSec) : null, rows = rowSnap();
  $('#home-blocks').innerHTML = homeBlocks();
  const nowFolded = !!$('#home-blocks .prep > .prog.folded');
  rowMotion(rows);
  const same = drawnFor === homeKey(); drawnFor = homeKey();
  if (same && snap && $('#home-blocks .prep') && wasFolded !== nowFolded) foldMotion(snap);
  else { foldRun?.stop(); foldRun = null; }
  $('#hero-seoul').classList.toggle('staged', !pre);
  $('#seoul-stage').hidden = pre;
  // 귀국 후 서울 카드: 여행 설정 대신 루트 공개로 유도 (기획서 v0.7 결정 72). 공개 화면(M3)은 시안에 없어 준비 중 안내
  $('#seoul-stage').innerHTML = ended() ? `<button class="link" data-x>${L('ルートを公開する', '루트 공개하기')}${ic('next', 2)}</button>` : stageChips().map((x) => `<span class="chip">${x}</span>`).join('');
  $('#weather-warn').hidden = !(seoul && (pre || S.stage === 'mid'));
  $('#rec-sec').hidden = !!pastSel || (seoul && !pre);
  layoutCards();                                   // 시점에 맞는 카드·점, 카드별 버튼(여행 설정 / この旅を見る)
}

// ---------- 5. 루트·비용 ----------
const ROUTES = [
  { ti: { ja: '聖水カフェ巡り 1日', ko: '성수 카페 투어 1일' }, by: 'みさき', len: { ja: '1日', ko: '1일' }, w: 65000, h: 312, img: 'assets/cafe.jpg', best: true, go: 'm2' },
  { ti: { ja: '明洞ショッピング半日', ko: '명동 쇼핑 반나절' }, by: 'はると', len: { ja: '半日', ko: '반나절' }, w: 90000, h: 201, img: 'assets/illumination.jpg' },
  { ti: { ja: '弘大 K-POPルート', ko: '홍대 K-POP 루트' }, by: 'りな', len: { ja: '1日', ko: '1일' }, w: 72000, h: 158 },
];
// 화면 틀: 제목 줄 + 내용 + 아래 고정 버튼
const page = (title, body, o = {}) => `<header class="sbar">${o.tab ? '<span></span>' : `<button class="icob" data-act="back" aria-label="${L('戻る', '뒤로')}">${ic('back', 2)}</button>`}<h1 class="display" tabindex="-1">${title}</h1>${o.right || '<span></span>'}</header><main class="sbody">${body}</main>${o.foot ? `<footer class="sfoot">${o.foot}</footer>` : ''}`;
const kv = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`;

function m1() {
  const q = V.q.trim().toLowerCase();
  const list = ROUTES.filter((r) => (!V.pick || r.best) && (!q || `${r.ti.ja}${r.ti.ko}${r.by}`.toLowerCase().includes(q)));
  return page(L('みんなの旅', '모두의 여행'), `
    <label class="search">${ic('search')}<input id="q" type="search" value="${esc(V.q)}" placeholder="${L('地域・場所・テーマを検索', '지역·장소·테마 검색')}" aria-label="${L('ルートを検索', '루트 검색')}"></label>
    <div class="chips scroll"><button class="pillb" aria-pressed="${V.pick}" data-act="pick">${L('編集部おすすめ', '편집부 추천')}</button><button class="pillb" data-x>${L('テーマ', '테마')}${gi('down')}</button><button class="pillb" data-x>${L('地域', '지역')}${gi('down')}</button><button class="pillb" data-x>${L('期間', '기간')}${gi('down')}</button></div>
    <p class="lab">${q || V.pick ? L(`ルート ${list.length}件`, `루트 ${list.length}개`) : L('ルート 128件（旅を終えたルートのみ）', '루트 128개 (여행을 마친 루트만)')}・${L('コピーが多い順', '복사 많은 순')}</p>
    <div class="cards">${list.map((r) => `<button class="rcard" ${r.go ? `data-go="${r.go}"` : 'data-x'}><span class="rph">${r.img ? `<img src="${r.img}" alt="">` : ic('pin')}</span><span class="tt">${r.best ? `<em class="tag">${L('編集部おすすめ', '편집부 추천')}</em>` : ''}<b>${P(r.ti)}</b><small>${r.by}・${P(r.len)}</small><span class="price">${yen(r.w)}<small>${L('実際の支出', '실제 지출')}</small><span class="like">${ic('heart')}<span class="sr">${L('コピー数', '복사 수')}</span>${r.h}</span></span></span></button>`).join('') || `<p class="empty">${L('見つかりませんでした。別の言葉で試してください。', '찾지 못했어요. 다른 말로 찾아보세요.')}</p>`}</div>`,
  { tab: 1, right: `<button class="link" data-x>${L('自分の共有', '내 공유')}</button>` });
}
const SEONGSU = [
  ['10:00', { ja: '聖水駅を出発', ko: '성수역 출발' }, 0, { ja: '徒歩8分', ko: '도보 8분' }, ''], ['10:30', { ja: 'カフェ A', ko: '카페 A' }, 6500, { ja: '徒歩5分', ko: '도보 5분' }, { ja: '滞在1時間', ko: '1시간' }],
  ['12:00', { ja: 'ランチ・手作りバーガー', ko: '점심·수제버거' }, 15000, { ja: '徒歩10分', ko: '도보 10분' }, { ja: '滞在1時間', ko: '1시간' }], ['14:00', { ja: 'セレクトショップ通り', ko: '편집숍 거리' }, 30000, null, { ja: '滞在2時間', ko: '2시간' }],
];
const m2 = () => page(L('ルート詳細', '루트 상세'), `
    <img class="cover" src="assets/cafe.jpg" alt="${L('窓辺のカフェラテといちごケーキ', '창가의 카페라테와 딸기 케이크')}">
    <h2 class="display ttl">${P(ROUTES[0].ti)}</h2><p class="sub">みさき・${L('2026年11月の旅行', '2026.11 여행')}・${gi('heart')} 312・${L('完了', '완료')} 48</p>
    <ol class="tl">${SEONGSU.map((x) => `<li><time>${x[0]}</time><div class="stop"><b>${P(x[1])}</b>${x[2] ? `<small>${P(x[4])}・${L('実際の支出', '실제')} <em>${yen(x[2])}</em></small>` : ''}</div></li>${x[3] ? `<li class="leg"><span>${P(x[3])}</span></li>` : ''}`).join('')}</ol>
    <div class="box">${kv(L('交通・そのほか', '교통·기타'), yen(13500))}<div class="kv tot"><span>${L('支出の合計', '지출 합계')}</span><b class="big">${both(65000)}</b></div></div>
    <button class="link dim" data-x>${L('このルートを報告する', '이 루트 신고')}</button>`,
  { foot: `<button class="btn wide" ${ended() ? 'data-x' : 'data-act="sheet:copy"'}>${L('自分のルートにコピー', '내 루트로 복사')}</button>` });

// 하루 루트 자료: [시각, 장소, 설명, 다음 이동, 한국어로 보여줄 이름, 경고]
function dayRoute(d) {
  if (S.copied === d) {
    const a = SEONGSU.map((x, i) => [x[0], x[1], x[2] ? { ja: `${P(x[4])}・約¥${num(Math.round(x[2] / RATE / 10) * 10)}`, ko: `${P(x[4])} · 약 ¥${num(Math.round(x[2] / RATE / 10) * 10)}` } : { ja: '', ko: '' }, x[3], ['성수역', '성수동 카페', '성수동 수제버거', '성수동 편집숍 거리'][i]]);
    a[3][3] = { ja: '地下鉄2号線・25分・約¥170', ko: '지하철 2호선 · 25분 · 약 ¥170' };
    return [['9:30', { ja: '明洞のホテル（出発）', ko: '명동 숙소 (출발)' }, '', { ja: '地下鉄2号線・25分・約¥170', ko: '지하철 2호선 · 25분 · 약 ¥170' }], ...a, ['17:00', { ja: '明洞のホテル（戻り）', ko: '명동 숙소 (복귀)' }, '']];
  }
  return [null,
    [['14:20', { ja: '仁川空港 T2（出発）', ko: '인천공항 T2 (출발)' }, '', { ja: '空港鉄道＋地下鉄・75分・約¥520', ko: '공항철도+지하철 · 75분 · 약 ¥520' }], ['17:15', { ja: '明洞のホテル', ko: '명동 숙소' }, { ja: 'チェックイン', ko: '체크인' }, { ja: '徒歩5分', ko: '도보 5분' }, '토모호텔 명동'], ['18:30', { ja: '明洞で夕食', ko: '명동에서 저녁' }, { ja: '滞在1時間30分', ko: '체류 1시간 30분' }, null, '명동 식당가']],
    [['10:00', { ja: '明洞のホテル（出発）', ko: '명동 숙소 (출발)' }, '', { ja: '地下鉄2号線・25分・約¥170', ko: '지하철 2호선 · 25분 · 약 ¥170' }], ['11:00', { ja: '弘大（ホンデ）', ko: '홍대' }, { ja: '滞在1時間30分', ko: '체류 1시간 30분' }, { ja: '徒歩15分', ko: '도보 15분' }, '홍대입구역', 'meal'], ['14:00', { ja: '延南洞カフェ', ko: '연남동 카페' }, { ja: '月曜定休・滞在2時間', ko: '월요일 휴무 · 체류 2시간' }, { ja: 'タクシー・20分・約¥1,500（目安）', ko: '택시 · 20분 · 약 ¥1,500 (예상)' }, '연남동 카페'], ['18:00', { ja: '明洞のホテル（戻り）', ko: '명동 숙소 (복귀)' }, '']],
    [['10:00', { ja: 'チェックアウト', ko: '숙소 퇴실' }, '', { ja: '徒歩5分', ko: '도보 5분' }], ['11:00', { ja: '明洞でショッピング', ko: '명동 쇼핑' }, { ja: '滞在2時間', ko: '체류 2시간' }, { ja: '徒歩5分', ko: '도보 5분' }, '명동 쇼핑 거리'], ['13:00', { ja: '明洞で昼食', ko: '명동 점심' }, { ja: '滞在1時間20分', ko: '체류 1시간 20분' }, { ja: '空港鉄道・60分・約¥520', ko: '공항철도 · 60분 · 약 ¥520' }, '명동 식당가'], ['15:20', { ja: '仁川空港 T2（到着）', ko: '인천공항 T2 (도착)' }, '']],
  ][d];
}
// 항목별 하루 비용(1인, 원): 교통·식사·카페·쇼핑·기타
const COST_N = () => [L('交通', '교통'), L('食事（ふつう）', '식사 (보통)'), L('カフェ', '카페'), L('買い物', '쇼핑'), L('そのほか', '기타')];
const dayCost = (d) => (S.copied === d ? [3000, 15000, 6500, 30000, 10500] : [null, [4750, 15000, 0, 0, 0], [3000, 45000, 14000, 70000, 0], [4750, 15000, 0, 50000, 0]][d]);
const sum = (a) => a.reduce((x, y) => x + y, 0);
const dayTabs = () => seg([1, 2, 3].map((d) => [d, `Day ${d}`]), S.day, 'day');
// 지도 그림 3종: 루트 약도 · 공항 도착층 안내도 · 만날 장소 약도 (모두 예시 그림, 실제 지도 아님)
const mapBox = (label, body) => `<svg class="map" viewBox="0 0 360 140" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
const mtx = (x, y, s, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="mt" ${o}>${s}</text>`;
const goal = (x, y) => `<path d="M${x} ${y}c-8-9-13-14-13-21a13 13 0 0 1 26 0c0 7-5 12-13 21Z" fill="#0B4D3B" stroke="#fff" stroke-width="2.5"/><circle cx="${x}" cy="${y - 21}" r="4.500" fill="#fff"/>`;
const way = (p) => `<polyline points="${p}" fill="none" stroke="#00875A" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round" stroke-linejoin="round"/>`;
const SEA = '<path d="M0 0h70c-16 24 10 40-8 64S84 112 60 140H0Z" fill="#CBE6F2"/>';
const RIVER = (d) => `<path d="${d}" fill="none" stroke="#CBE6F2" stroke-width="20"/>`;
function routeMap(d, list) {                       // 그날의 장소 이름과 순서. 같은 장소로 돌아오면 한 표시로 합침
  const copied = S.copied === d, name = (x) => P(x[1]).replace(/\s*[（(].*/, '');
  const at = copied ? [[52, 88], [142, 46], [196, 90], [252, 46], [308, 90]] : [0, [[46, 88], [212, 88], [300, 50]], [[292, 90], [84, 50], [176, 90]], [[142, 56], [300, 50], [300, 100], [46, 88]]][d];
  const pins = [];
  list.forEach((x, i) => { const old = pins.find((p) => p.n === name(x)); if (old) old.k += `・${i + 1}`; else pins.push({ n: name(x), k: `${i + 1}`, p: at[pins.length] }); });
  const line = list.map((x) => pins.find((p) => p.n === name(x)).p).join(' ');
  const ground = copied || d === 2 ? RIVER('M-10 22C90 2 150 24 220 14S320 22 370 8') : SEA + RIVER('M60 34C130 10 190 40 250 22S330 24 370 12');
  return mapBox(`${L('ルートの略図：', '루트 약도: ')}${pins.map((p) => `${p.k} ${p.n}`).join(L('、', ', '))}`, `<rect width="360" height="140" fill="#E4F5EE"/>${ground}<path d="M74 140 128 40M170 140l30-100M262 140l-12-100M70 70h300M60 120h310" stroke="#fff" stroke-width="4" fill="none"/>${way(line)}
    ${pins.map(({ n, k, p: [x, y] }) => { const w = k.length > 1 ? 38 : 24, e = x < 60 ? ['start', -16] : x > 270 ? ['end', 18] : ['middle', 0]; return `<rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="12" fill="#0B4D3B" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${k}</text>${n.length > 8 && copied ? '' : `<text x="${x + e[1]}" y="${y > 60 ? y + 27 : y - 18}" text-anchor="${e[0]}" class="mt">${n}</text>`}`; }).join('')}`);
}
function airportMap(to) {                          // 공항 도착층: to = card(카드 창구) / meet(B 출구 앞)
  const card = to === 'card';
  return mapBox(card ? L('到着口から受け取り窓口までの見本図', '도착 게이트에서 수령 창구까지의 예시 그림') : L('到着口からB出口前までの見本図', '도착 게이트에서 B 출구 앞까지의 예시 그림'), `<rect width="360" height="140" fill="#DDE9E4"/><rect x="20" y="10" width="320" height="108" rx="10" fill="#fff"/><path d="M20 38V20a10 10 0 0 1 10-10h300a10 10 0 0 1 10 10v18Z" fill="#CFE2DA"/>
    <rect x="146" y="30" width="68" height="12" rx="3" fill="#00875A"/>${mtx(180, 26, L('到着口', '도착 게이트'))}
    <rect x="34" y="66" width="66" height="22" rx="5" fill="${card ? '#E4F5EE' : '#F1F5F3'}" stroke="${card ? '#00875A' : '#CFE2DA'}" stroke-width="1.5"/>${mtx(67, 81, L('窓口', '창구'))}
    ${[['A', 92], ['B', 180], ['C', 268]].map(([n, x]) => `<rect x="${x - 20}" y="112" width="40" height="12" rx="3" fill="${!card && n === 'B' ? '#00875A' : '#8FA39B'}"/>${mtx(x, 136, L(`${n}出口`, `${n} 출구`))}`).join('')}
    ${card ? way('180,48 180,77 110,77') + goal(67, 64) : way('180,48 180,74') + goal(180, 108)}`);
}
function meetMap(b, live) {                        // 만날 장소: 1일 차는 공항, 2·3일 차는 길거리 약도
  if (b.day === 1 && !live) return airportMap('meet');
  const spotName = { 1: L('明洞のホテル', '명동 숙소'), 2: L('延南洞カフェ', '연남동 카페'), 3: L('明洞のホテル', '명동 숙소') }[b.day], st = b.day === 2 ? L('弘大入口駅', '홍대입구역') : L('明洞駅', '명동역');
  return mapBox(live ? L('サポーターの位置の見本図', '서포터 위치 예시 그림') : L(`${st}から${spotName}前までの見本図`, `${st}에서 ${spotName} 앞까지의 예시 그림`), `<rect width="360" height="140" fill="#fff"/>
    ${[[0, 0, 96, 42], [112, 0, 116, 42], [244, 0, 116, 42], [0, 58, 96, 50], [112, 58, 116, 50], [244, 58, 116, 50], [0, 124, 228, 16], [244, 124, 116, 16]].map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${i === 5 ? '#CFEBDD' : i === 2 ? '#DCEFD9' : '#EDF2F0'}"/>`).join('')}
    <rect x="20" y="68" width="92" height="24" rx="12" fill="#2F6FB5"/><text x="66" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${st}</text>
    ${way('66,96 66,116 236,116 236,84 258,84')}${goal(302, 82)}${mtx(302, 100, spotName)}
    ${live ? `<circle cx="168" cy="116" r="15" fill="#2F6FB5" opacity=".2"/><circle cx="168" cy="116" r="7.500" fill="#2F6FB5" stroke="#fff" stroke-width="2.500"/>${mtx(168, 98, L('サポーター', '서포터'))}` : ''}`);
}
const mapNote = () => `<p class="lab mapnote">${L('見本の図です。実際の配置とは異なります。', '예시 그림이에요. 실제 배치와 달라요.')}</p>`;
function r2() {
  const d = S.day, list = dayRoute(d), b = S.booking, view = ended();       // view: 끝난 여행은 보기만 (편집·예약·예상 비용 없음)
  const rows = list.map((x) => `<li><time>${x[0]}</time><div class="stop"><b>${P(x[1])}</b>${x[2] && P(x[2]) ? `<small>${P(x[2])}</small>` : ''}${x[4] && !view ? `<button class="link" data-act="showko:${x[4]}">${L('韓国語で見せる', '한국어로 보여주기')}</button>` : ''}</div></li>
    ${x[5] && !view ? `<li class="note"><div><b>${L('12:30 ランチが未定です', '12:30 점심 시간이 비어 있어요')}</b><small>${L('近くの弘大カルグクス・約¥990', '근처 홍대 칼국수 · 약 ¥990')}</small></div></li>` : ''}
    ${x[3] ? `<li class="leg"><span>${P(x[3])}</span></li>` : ''}`).join('');
  return page(`Day ${d}・${P(DAYS[d])}`, `${dayTabs()}${routeMap(d, list)}
    ${view ? '' : `<div class="links in">${d === 2 ? `<span class="rainy">${ic('rain')}${L('14時から雨・屋内がおすすめ', '14시부터 비 · 실내 추천')}</span>` : '<span></span>'}<button class="link" data-act="opt">${L('順番を最適化', '순서 최적화')}</button></div>`}
    ${S.copied === d ? `<p class="ok">${L('みさきさんのルートをコピーしました', 'みさき 님의 루트를 복사했어요')}</p>` : ''}
    ${b && b.day === d ? `<button class="row sup" data-go="s5"><span class="ti">${ic('user')}</span><span class="tt"><b>${bookTime().s}–${bookTime().e} ${P(SUPS[b.sup].name)}</b><small>${P(TASKS[b.task])}</small></span>${ic('next', 2)}</button>` : ''}
    <ol class="tl${view ? '' : ' edit'}">${rows}</ol>${view ? '' : `<button class="btn line wide" data-x>＋ ${L('場所を追加', '장소 추가')}</button>`}`,
  view ? {} : { right: `<button class="link" data-act="rsave">${L('保存', '저장')}</button>`,
    foot: `<div class="two"><button class="btn line" data-go="s1:${d === 1 ? 'pickup' : 'order'}">${L('サポーターを予約', '서포터 예약')}</button><button class="btn cost" data-go="r5:${d}"><span><small>${L('1日の予算（1人）を見る', '하루 예산(1인) 보기')}</small><b>${both(sum(dayCost(d)))}</b></span></button></div>` });
}
function r5() {
  const B = S.budget, k = B.two ? 2 : 1;
  const base = (B.all ? [1, 2, 3].map(dayCost).reduce((a, c) => a.map((v, i) => v + c[i])) : dayCost(S.day)).map((v) => v * k);
  const extra = B.extra ? Math.round(sum(base) * 0.1) : 0, tot = sum(base) + extra;
  const colors = ['#00A86B', '#0B4D3B', '#E9A23B', '#F26B3A', '#8FA39B'];
  return page(L('予算', '예산'), `
    ${seg([1, 2, 3, 'all'].map((d) => [d, d === 'all' ? L('全体', '전체') : `Day ${d}`]), B.all ? 'all' : S.day, 'bday')}
    ${seg([[1, L('1人', '1인')], [2, L('全員（2名）', '전체 (2명)')]], k, 'bper')}
    <div class="box total"><p class="lab">${L('予想合計', '예상 합계')}</p><p class="huge display">${yen(tot)}</p><p class="sub">${won(tot)}・${L('レート 12/1 基準', '환율 12/1 기준')}</p>
      <div class="stack" aria-hidden="true">${base.map((v, i) => (v ? `<i style="flex:${v};background:${colors[i]}"></i>` : '')).join('')}</div>
      ${base.map((v, i) => (v ? `<div class="kv"><span><i class="sw" style="background:${colors[i]}"></i>${COST_N()[i]}</span><b>${both(v)}</b></div>` : '')).join('')}
      ${extra ? kv(L('予備費', '예비비'), both(extra)) : ''}
      ${S.booking && (B.all || S.booking.day === S.day) ? kv(L('サポーター', '서포터'), L('別途決済', '별도 결제')) : ''}
      <button class="ck" role="checkbox" aria-checked="${B.extra}" data-act="extra"><i>${ic('check', 3)}</i>${L('予備費10%を含める', '예비비 10% 포함')}</button></div>
    ${!B.all && S.day === 2 ? `<div class="box"><h2 class="display">${L('タクシーと公共交通（1人）', '택시 vs 대중교통 (1인)')}</h2><div class="cmp"><div class="on"><small>${L('すべて公共交通', '모두 대중교통')}</small><b>${L('約', '약 ')}¥330</b><small>${L('70分', '70분')}</small></div><div><small>${L('タクシー1区間', '택시 1구간 포함')}</small><b>${L('約', '약 ')}¥1,830</b><small>${L('55分（目安）', '55분 (예상)')}</small></div></div><p class="sub">${L('公共交通なら約¥1,500節約・15分長くかかります', '대중교통이면 약 ¥1,500 절약 · 15분 더 걸려요')}</p></div>` : ''}
    <div class="two"><button class="btn line" data-x>${L('割り勘を計算', '더치페이 계산')}</button><button class="btn line" data-x>${L('実際の支出を記録', '실제 지출 기록')}</button></div>`);
}
function h7() {
  const ph = V.phase, c = counts(cur, ph), items = appItems(cur, ph), hid = items.filter((x) => x.hidden);
  const row = (x) => `<li>${x.auto ? `<span class="ck auto" role="checkbox" aria-checked="${x.done}" aria-disabled="true"><i>${ic('check', 3)}</i>${x.title}${x.opt ? (x.wait ? L('（任意・確定待ち）', ' (선택 · 확정 대기)') : L('（任意）', ' (선택)')) : ''}</span>` : `<button class="ck" role="checkbox" aria-checked="${x.done}" data-act="tog:${x.id}"><i>${ic('check', 3)}</i>${x.title}</button>`}
    ${x.go ? `<button class="mini" data-go="${x.go}" aria-label="${x.title} ${L('を開く', '열기')}">${ic('next', 2)}</button>` : ''}<button class="mini" data-act="hide:${x.id}" aria-label="${x.title} ${x.hidden ? L('を戻す', '다시 보기') : L('を非表示', '숨기기')}">${ic(x.hidden ? 'back' : 'eye')}</button></li>`;
  return page(L('旅のチェックリスト', '여행 체크리스트'), `${phaseTabs()}
    <div class="kv tot"><h2 class="display">${phaseName(ph)}</h2><b>${c.n}/${c.all} ${L('完了', '완료')}</b></div>
    <div class="box"><p class="lab">${L('アプリの項目', '앱 항목')}</p><ul class="cks">${items.filter((x) => !x.hidden).map(row).join('')}</ul></div>
    <div class="box"><p class="lab">${L('自分の項目', '내 항목')}</p>${mineList(ph)}</div>
    <details class="hid"><summary>${L('非表示にした項目', '숨긴 항목')} (${hid.length})</summary><ul class="cks">${hid.map(row).join('')}</ul></details>`);
}

// ---------- 6. 서포터 ----------
const TASKS = [{ ja: '道案内', ko: '길 안내' }, { ja: '注文サポート', ko: '주문 지원' }, { ja: '空港お迎え', ko: '공항 마중' }, { ja: '空港お見送り', ko: '공항 배웅' }, { ja: '区間同行', ko: '구간 동행' }];
const LEVELS = [{ ja: '不可', ko: '불가' }, { ja: '初級', ko: '초급' }, { ja: '中級', ko: '중급' }, { ja: '上級', ko: '고급' }];
const LV_DESC = [{ ja: '日本語なし（翻訳アプリを使用）', ko: '일본어 불가 (번역 앱 사용)' }, { ja: 'あいさつ・単語中心', ko: '인사와 단어 중심' }, { ja: '日常会話ができます', ko: '일상 대화 가능' }, { ja: '細かい相談もできます', ko: '자세한 상담도 가능' }];
const SUPS = [
  { name: { ja: 'キム・ハナ', ko: '김하나' }, lv: 2, star: 4.9, n: 23, pt: { ja: '空港お迎え 12回', ko: '공항 마중 12회' }, at: '11/20', ar: { ja: '明洞・弘大・仁川空港', ko: '명동·홍대·인천공항' }, bio: { ja: '日本に1年、交換留学していました。お店での注文や買い物をお手伝いします。', ko: '일본에서 교환학생 1년. 맛집 주문과 쇼핑을 잘 도와드려요.' } },
  { name: { ja: 'イ・ジュン', ko: '이준' }, lv: 3, star: 4.8, n: 41, pt: { ja: '東京勤務3年・細かい相談も', ko: '도쿄 근무 3년 · 자세한 상담' }, at: '10/02', ar: { ja: '明洞・江南・仁川空港', ko: '명동·강남·인천공항' }, bio: { ja: '東京で3年働きました。移動の多い日もお任せください。', ko: '도쿄에서 3년 일했어요. 이동이 많은 날도 맡겨 주세요.' } },
  { name: { ja: 'パク・ソヨン', ko: '박서연' }, lv: 2, star: 4.7, n: 9, pt: { ja: 'カフェの注文が得意', ko: '카페 주문이 특기' }, at: '11/28', ar: { ja: '弘大・延南洞・仁川空港', ko: '홍대·연남동·인천공항' }, bio: { ja: 'カフェ巡りが好きです。ゆっくり一緒に歩きましょう。', ko: '카페 투어를 좋아해요. 천천히 함께 걸어요.' } },
  { name: { ja: 'チェ・ミン', ko: '최민' }, lv: 3, star: 4.6, n: 17, pt: { ja: '返信が早い・平均5分', ko: '답장이 빨라요 · 평균 5분' }, at: '11/05', ar: { ja: '明洞・仁川空港', ko: '명동·인천공항' }, bio: { ja: '日本語を勉強して8年です。', ko: '일본어를 공부한 지 8년 됐어요.' } },
  { name: { ja: 'チョン・ユナ', ko: '정유나' }, lv: 2, star: 4.6, n: 12, pt: { ja: '聖水・弘大の道に詳しい', ko: '성수·홍대 길을 잘 알아요' }, at: '11/12', ar: { ja: '聖水・弘大・仁川空港', ko: '성수·홍대·인천공항' }, bio: { ja: 'ソウル生まれの大学院生です。', ko: '서울에서 나고 자란 대학원생이에요.' } },
];
const F0 = (k) => (k === 'pickup' ? { day: 1, start: 900, min: 120, task: 2, lv: 2, n: 2 } : { day: 2, start: 840, min: 120, task: 1, lv: 2, n: 2 });
const spot = (f) => ({ 1: L('仁川空港 T2・B出口前', '인천공항 T2 · B 출구 앞'), 2: L('延南洞カフェ前', '연남동 카페 앞'), 3: L('明洞のホテル前', '명동 숙소 앞') })[f.day];
const when = (f) => `${P(DAYS[f.day])} ${bookTime(f).s}–${bookTime(f).e}`;
const price = (i, f = S.find) => (S.rates[SUPS[i].lv][0] * f.min) / 60;
const avatar = (i) => `<img class="av" src="assets/supporters/${i}.webp" width="72" height="72" alt="">`;
const hours = (m) => L(`${m / 60}時間`, `${m / 60}시간`);
function s1() {
  const f = S.find || (S.find = F0(pickup() || !before() ? 'order' : 'pickup'));
  const starts = []; for (let m = 480; m <= 1260; m += 30) starts.push(m);
  return page(L('サポーターを探す', '서포터 찾기'), `
    <div class="box form"><div class="two"><label>${L('日付', '날짜')}<select data-set="day">${[1, 2, 3].map((d) => `<option value="${d}" ${d === f.day ? 'selected' : ''}>${P(DAYS[d])}</option>`).join('')}</select></label>
      <label>${L('開始', '시작')}<select data-set="start">${starts.map((m) => `<option value="${m}" ${m === f.start ? 'selected' : ''}>${hm(m)}</option>`).join('')}</select></label></div>
      <div class="step"><span>${L('利用時間', '이용 시간')}<small>${hm(f.start)}–${hm(f.start + f.min)}</small></span>${stepper('min', hours(f.min))}</div>
      <p class="sub">${L('最低1時間・30分単位・空港お迎えは最低2時間', '최소 1시간 · 30분 단위 · 공항 마중은 최소 2시간')}</p>
      <p class="lab">${L('待ち合わせ場所', '만날 장소')}</p><p class="place">${ic('pin')}${spot(f)}<small>${L('ルートから自動', '루트에서 자동')}</small></p></div>
    <h2 class="display">${L('お願いすること', '업무')}</h2><div class="chips">${TASKS.map((x, i) => `<button class="pillb" aria-pressed="${f.task === i}" data-act="task:${i}">${P(x)}</button>`).join('')}</div>
    <h2 class="display">${L('日本語レベル', '일본어 수준')}</h2>${seg(LEVELS.map((x, i) => [i, P(x)]), f.lv, 'lv')}
    <p class="sub">${P(LEVELS[f.lv])}${L('：', ': ')}${P(LV_DESC[f.lv])}・${L('1時間', '1시간')} ${yen(S.rates[f.lv][0])}</p>
    <div class="step box"><span>${L('人数', '인원')}</span>${stepper('n', L(`${f.n}名`, `${f.n}명`))}</div>
    <button class="btn wide" data-go="s2">${L('サポーターを探す', '서포터 찾기')}</button>`,
  { tab: 1, right: `<button class="link" ${S.booking ? 'data-go="s5"' : 'data-act="nobook"'}>${L('予約履歴', '예약 내역')}</button>` });
}
const stepper = (k, v) => `<span class="stepper"><button data-act="step:${k}:-1" aria-label="${L('減らす', '줄이기')}">−</button><b aria-live="polite">${v}</b><button data-act="step:${k}:1" aria-label="${L('増やす', '늘리기')}">＋</button></span>`;
function s2() {
  const f = S.find || (S.find = F0('pickup'));
  let ids = SUPS.map((x, i) => i).filter((i) => SUPS[i].lv >= f.lv);
  if (V.sort === 1) ids = ids.sort((a, b) => SUPS[b].n - SUPS[a].n);
  if (V.sort === 2) ids = ids.sort((a, b) => price(a) - price(b));
  return page(L(`サポーター候補 ${ids.length}名`, `서포터 후보 ${ids.length}명`), `
    <button class="row cond" data-go="s1"><span class="tt"><b>${when(f)}</b><small>${P(TASKS[f.task])}・${P(LEVELS[f.lv])}${f.lv < 3 ? L('以上', ' 이상') : ''}</small></span>${L('変更', '변경')}</button>
    ${seg([[0, L('おすすめ', '추천순')], [1, L('レビュー', '후기순')], [2, L('料金', '가격순')]], V.sort, 'sort')}
    <p class="ver">${ic('shield')}${L('全員、本人確認済みです', '모두 본인 확인을 마쳤어요')}</p>
    <div class="cards">${ids.map((i) => `<button class="scard" data-go="s3:${i}">${avatar(i)}<span class="tt"><b>${P(SUPS[i].name)} <em class="tag">${P(LEVELS[SUPS[i].lv])}</em></b><small class="pt">${P(SUPS[i].pt)}</small><small>${star()} ${SUPS[i].star} (${SUPS[i].n})・${L('会話評価', '회화 평가')} ${SUPS[i].at}</small><span class="price">${yen(price(i))}<small>/ ${hours(f.min)}</small></span></span>${ic('next', 2)}</button>`).join('')}</div>
    <p class="sub hold2">${L('表示金額はサポーター利用料です。交通費は別途かかります。', '표시 금액은 서포터 이용료이며, 교통비는 별도예요.')}</p><p class="sub">${L('写真（AI作成）と実績は見本です。', '사진(AI 제작)과 실적은 예시예요.')}</p>`);
}
function s3() {
  const i = V.sup, x = SUPS[i], f = S.find || (S.find = F0('pickup'));
  return page(L('サポータープロフィール', '서포터 프로필'), `
    <div class="prof">${avatar(i)}<div><h2 class="display">${P(x.name)}</h2><p class="ver">${ic('shield')}${L('本人確認済み・ソウル・活動8か月', '본인 확인 · 서울 · 활동 8개월')}</p><p class="pt">${P(x.pt)}</p></div></div>
    <div class="box">${kv(L('日本語レベル', '일본어 수준'), P(LEVELS[x.lv]))}<p class="sub">${P(LV_DESC[x.lv])}・${L('会話評価', '회화 평가')} 2026/${x.at}</p>${kv(L('対応エリア', '가능 지역'), P(x.ar))}${kv(L('対応時間', '가능 시간'), L('平日午後・週末終日', '평일 오후, 주말 종일'))}</div>
    <div class="box"><h2 class="display">${L('自己紹介', '자기소개')}</h2><p>${P(x.bio)}</p>${lang === 'ja' ? `<details><summary>原文を見る</summary><p lang="ko">${x.bio.ko}</p></details>` : ''}</div>
    <div class="box"><h2 class="display">${L('レビュー', '후기')} ${x.n}</h2><p><span role="img" aria-label="" class="stars">${star().repeat(5)}</span><br>${L('空港からホテルまでとても親切でした。', '공항에서 숙소까지 친절했어요.')}</p><p class="sub">まい・2026.11</p></div><p class="sub">${L('写真（AI作成）と実績は見本です。', '사진(AI 제작)과 실적은 예시예요.')}</p>`,
  { foot: `<div class="kv"><span>${hours(f.min)}・${L(`${f.n}名`, `${f.n}명`)}</span><b>${both(price(i))}</b></div><button class="btn wide" data-go="s4">${L('このサポーターを予約', '이 서포터로 예약')}</button>` });
}
function s4() {
  const i = V.sup, f = S.find || (S.find = F0('pickup')), r = S.rates[SUPS[i].lv][0];
  return page(L('予約の確認', '예약 확인'), `
    <div class="box">${kv(L('サポーター', '서포터'), `${P(SUPS[i].name)}${L('（', ' (')}${P(LEVELS[SUPS[i].lv])}${L('）', ')')}`)}${kv(L('日時', '일시'), when(f))}${kv(L('待ち合わせ', '만날 장소'), spot(f))}${kv(L('内容・人数', '업무·인원'), `${P(TASKS[f.task])}・${L(`${f.n}名`, `${f.n}명`)}`)}</div>
    <div class="box">${kv(`${won(r)} × ${hours(f.min)}`, won(price(i)))}<div class="kv tot"><span>${L('お支払い金額', '결제 금액')}</span><b class="big">${won(price(i))}<small>${yen(price(i))}</small></b></div>${kv(L('お支払い方法（見本）', '결제 수단(예시)'), 'VISA ****1234')}</div>
    <div class="warn">${ic('clock')}<p><b>${L('キャンセル・延長について', '취소·연장 안내')}</b><br>${L('24時間前まで無料、以降50%、無断キャンセル100%。延長は30分単位。', '24시간 전까지 무료, 이후 50%, 노쇼 100%. 연장은 30분 단위예요.')}</p></div>
    <p class="sub">${L('決済はウォンです。円は目安の金額です。', '결제는 원화예요. 엔화는 예상 금액이에요.')}</p>`,
  { foot: `<button class="ck" role="checkbox" aria-checked="${V.agree}" data-act="agree"><i>${ic('check', 3)}</i>${L('利用規約と安全ルールに同意します', '이용 약관과 안전 수칙에 동의합니다')}</button><button class="btn wide" data-act="pay" ${V.agree && !V.busy.pay ? '' : 'disabled'} ${V.busy.pay ? 'aria-busy="true"' : ''}>${V.busy.pay ? L('処理中…', '처리 중…') : L(`${won(price(i))}（${yen(price(i))}）を支払う`, `${won(price(i))} (${yen(price(i))}) 결제`)}</button>` });
}
const noBook = () => page(L('予約の詳細', '예약 상세'), `<img class="empty-img" src="assets/paper-collage-screens/02-empty-itinerary.png" alt=""><p class="empty">${L('まだ予約がありません', '아직 예약이 없어요')}</p><button class="btn wide" data-go="s1">${L('サポーターを探す', '서포터 찾기')}</button>`);
function s5() {
  const b = S.booking; if (!b) return noBook();
  const st = [L('待機', '대기'), L('確定', '확정'), L('対面', '만남'), L('進行', '진행'), L('完了', '완료')], today = b.day === stageDay() && S.stage !== 'arrB';
  return page(L('予約の詳細', '예약 상세'), `
    <ol class="steps">${st.map((n, i) => `<li class="${i < b.st || b.st === 4 ? 'past' : i === b.st ? 'now' : ''}" ${i === b.st ? 'aria-current="step"' : ''}><i>${i < b.st || b.st === 4 ? ic('check', 3) : i + 1}</i>${n}</li>`).join('')}</ol>
    ${b.st === 0 ? `<div class="warn">${ic('clock')}<p><b>${L('サポーターの確定を待っています。', '서포터의 확정을 기다리고 있어요.')}</b><br>${L('確定したらお知らせします。', '확정되면 알려 드려요.')}</p></div>` : ''}
    <div class="box"><div class="prof small">${avatar(b.sup)}<div><b>${P(SUPS[b.sup].name)}</b><p class="sub">${P(LEVELS[SUPS[b.sup].lv])}・${P(TASKS[b.task])}</p></div></div>${kv(L('日時', '일시'), when(b))}${kv(L('待ち合わせ', '만날 장소'), spot(b))}</div>
    ${meetMap(b)}${mapNote()}
    ${b.st > 0 && b.st < 4 ? `<div class="box code"><p class="lab">${L('待ち合わせ確認コード', '만남 확인 코드')}</p><p class="digits display" aria-label="4821">${[...'4821'].map((n) => `<span>${n}</span>`).join('')}</p><p class="sub">${L('サポーターと同じ番号か確認してください', '서포터와 같은 번호인지 확인하세요')}</p></div>` : ''}
    <button class="link" data-go="r2:${b.day}">${L(`Day ${b.day} の予定にも表示されます`, `Day ${b.day} 일정에도 표시돼요`)}${ic('next', 2)}</button>`,
  { foot: b.st === 4 ? `<p class="ok">${L('ご利用ありがとうございました', '이용해 주셔서 고마워요')}</p>` : `<div class="two"><button class="btn line" data-x>${L('チャット', '채팅')}</button><button class="btn line" data-x>${L('変更・キャンセル', '변경·취소')}</button></div>
    ${b.st === 3 ? `<button class="btn wide" data-go="s7">${L('進行中の画面へ', '진행 중 화면으로')}</button>` : `<button class="btn wide" data-act="meet" ${b.st >= 1 && today ? '' : 'disabled'}>${today || b.st === 0 ? L('対面をはじめる', '만남 시작') : L('到着後、当日にはじめられます', '도착 후 당일에 시작할 수 있어요')}</button>`}` });
}
function s7() {
  const b = S.booking; if (!b) return noBook();
  if (b.st === 4) return s5();
  return page(L('サポーターと一緒です', '서포터와 함께하는 중'), `
    <div class="prog live"><h2 class="display">${L('進行中・42分経過', '진행 중 · 42분 경과')}</h2><p>${L(`${bookTime().s} 開始・${bookTime().e} 終了予定`, `${bookTime().s} 시작 · ${bookTime().e} 종료 예정`)}</p></div>
    ${meetMap(b, true)}${mapNote()}<p class="sub">${L('位置の共有は予約時間中・画面表示中だけです', '위치는 예약 시간에, 화면이 켜져 있을 때만 공유돼요')}</p>
    <div class="two"><button class="btn line" data-x>${L('チャット', '채팅')}</button><button class="btn line" data-act="sheet:ext">${L('30分延長', '30분 연장')}</button></div>
    <button class="btn sosb wide" data-act="sheet:sos">${ic('siren')}${L('SOS 緊急サポート', 'SOS 긴급 도움')}</button>
    <button class="row" data-x><span class="tt"><b>${L('通報・ブロック', '신고·차단')}</b><small>${L('不適切な行動を知らせる', '부적절한 행동 신고')}</small></span>${ic('next', 2)}</button>`,
  { foot: `<button class="btn line wide" data-act="finish">${L('終了を確認', '종료 확인')}</button>` });
}

// ---------- 7. 카드 · 한국어 카드 ----------
function c1() {
  const last = S.stage === 'ret' || ended();
  const using = S.cardGot || S.stage === 'mid' || last, back = last && S.trips[0].app.back;
  const bal = last ? 14350 : S.stage === 'mid' ? 17650 : 30000, at = last ? '12/7 9:40' : S.stage === 'mid' ? '12/6 9:12' : '12/5 15:20';
  const st = back ? 3 : using ? 2 : 1, names = [L('予約', '예약'), L('受取待ち', '수령 대기'), L('使用中', '사용 중'), L('精算', '정산')];
  return page(L('交通カード', '교통카드'), `
    <div class="tcard"><span class="display">TOMOTABI CARD</span><em>${back ? L('返却済み', '반납 완료') : names[st]}</em><small>${using ? L('最終確認の残高', '마지막 확인 잔액') : L('受け取り後に残高を表示', '수령 후 잔액 표시')}</small><b class="display">${using ? yen(bal) : '—'}</b><span class="no">**** 4821</span></div>
    ${using ? `<p class="sub">${won(bal)}・${at} ${L('最終確認・実際と異なる場合があります', '마지막 확인 · 실시간과 다를 수 있어요')}</p>` : ''}
    <ol class="steps four">${names.map((n, i) => `<li class="${i < st ? 'past' : i === st ? 'now' : ''}" ${i === st ? 'aria-current="step"' : ''}><i>${i < st ? ic('check', 3) : i + 1}</i>${n}</li>`).join('')}</ol>
    ${last ? `<div class="box">${kv(L('精算予定額', '정산 예정 금액'), both(14350))}<p class="sub">${L('使った分だけ請求されます。仮売上は自動で解除されます。', '쓴 만큼만 청구돼요. 가승인은 자동으로 해제돼요.')}</p></div>` : ''}
    <div class="cards tight">${using ? '' : `<button class="row" data-go="c3"><span class="tt"><b>${L('受け取り案内', '수령 안내')}</b><small>${L('予約コードと窓口', '예약 코드와 창구')}</small></span>${ic('next', 2)}</button>`}
      ${[[L('利用履歴', '이용 내역'), L('最近4件', '최근 4건')], [L('帰国時の精算', '귀국 정산'), L('返却場所・請求予定額', '반납 장소 · 청구 예정 금액')], [L('カードを予約', '카드 예약'), L('同行者のカードを追加', '일행 카드 추가 예약')], [L('紛失・未返却の届け出', '분실·미반납 신고'), '']].map(([a, b]) => `<button class="row" data-x><span class="tt"><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span>${ic('next', 2)}</button>`).join('')}</div>`, { tab: 1 });
}
const c3 = () => page(L('カードの受け取り案内', '카드 수령 안내'), `
    <div class="box code"><p class="lab">${L('予約コード', '예약 코드')}</p><p class="huge display">TM-4821</p><p class="sub">${L('窓口でパスポートと一緒に見せてください', '창구에서 여권과 함께 보여주세요')}</p></div>
    ${airportMap('card')}${mapNote()}<button class="link" data-x>${L('窓口の案内図・空港ガイド', '창구 위치 안내도 · 공항 가이드')}${ic('next', 2)}</button>
    <div class="box">${kv(L('場所', '장소'), L('T2 1階 到着ロビー', 'T2 1층 도착층'))}${kv(L('営業時間', '운영 시간'), '06:00–22:00')}${kv(L('持ち物', '준비물'), L('パスポート、予約コード', '여권, 예약 코드'))}</div>
    <div class="warn">${ic('clock')}<p>${L('時間外の到着は翌日、市内で受け取れます。', '시간 외 도착은 다음 날 시내에서 받아요.')}</p></div>
    <button class="btn line wide" data-act="csave">${S.cardSaved ? L('オフライン保存済み', '오프라인 저장 완료') : L('オフライン保存', '오프라인 저장')}</button>`,
{ foot: `<button class="btn wide" data-act="got" ${S.cardGot || S.stage !== 'arrA' ? 'disabled' : ''}>${S.cardGot ? L('受け取り済み', '수령 완료') : S.stage === 'arrA' ? L('カードを受け取りました', '카드를 받았어요') : L('到着後に受け取れます', '도착 후 받을 수 있어요')}</button>` });

const CATS = () => [['fav', star() + L('よく使う', '자주 쓰는')], ['taxi', L('タクシー', '택시')], ['food', L('レストラン', '식당')], ['shop', L('ショッピング', '쇼핑')], ['med', L('病院・薬局', '병원·약국')], ['help', L('困ったとき', '곤란할 때')]];
const PHR = [['f1', 'food', '2人です', '2명이에요'], ['f2', 'food', 'えびを抜いてください', '새우를 빼 주세요'], ['f3', 'shop', 'カードで払えますか？', '카드 결제 되나요?'], ['t1', 'taxi', 'ここで降ろしてください', '여기서 내려 주세요'], ['t2', 'taxi', 'トランクを開けてください', '트렁크를 열어 주세요'], ['f4', 'food', 'おすすめは何ですか？', '추천 메뉴가 뭐예요?'], ['s1', 'shop', '免税はできますか？', '면세 되나요?'], ['m1', 'med', 'お腹が痛いです', '배가 아파요'], ['m2', 'med', '風邪薬をください', '감기약 주세요'], ['h1', 'help', '道に迷いました', '길을 잃었어요'], ['h2', 'help', '日本語ができる人はいますか？', '일본어 할 수 있는 분 계세요?']];
const ALG = [['えび', '새우'], ['かに', '게'], ['卵', '달걀'], ['牛乳', '우유'], ['そば', '메밀'], ['ピーナッツ', '땅콩']];
function bigText() {                               // 지금 크게 보여줄 한국어 문장과 일본어 뜻
  if (V.big) return V.big;
  if (V.h6 === 'alg') { const a = ALG.find((x) => x[1] === V.allergy); return { sm: '알레르기가 있어요', ko: `${a[1]} 알레르기가 있어요. ${a[1]} 빼 주세요.`, ja: `${a[0]}アレルギーがあります。${a[0]}を抜いてください。` }; }
  if (V.h6 === 'phr') return { sm: '', ko: PHR[0][3], ja: PHR[0][2] };
  if (V.place) return { sm: '이곳으로 가 주세요', ko: V.place, ja: 'ここに行ってください' };
  return { sm: '이 주소로 가 주세요', ko: '토모호텔 명동\n서울 중구 명동길 00', ja: 'この住所に行ってください・<span class="nw">ソウル特別市</span> <span class="nw">中区 明洞キル 00</span>', tel: '02-000-0000' };
}
function h6() {
  const b = bigText(), list = PHR.filter((p) => (V.cat === 'fav' ? V.fav.includes(p[0]) : p[1] === V.cat));
  return page(L('見せるカード', '보여주기 카드'), `<p class="sub rightx">${L('オフラインでも見られます', '인터넷 없이도 볼 수 있어요')}</p>
    ${seg([['addr', L('住所', '주소')], ['phr', L('フレーズ', '문장')], ['alg', L('アレルギー', '알레르기')]], V.h6, 'h6')}
    <div class="showcard"><div lang="ko">${b.sm ? `<small>${b.sm}</small>` : ''}<p>${b.ko.replace('\n', '<br>')}</p></div><small lang="ja">${b.ja}</small>${b.tel ? `<small>${gi('phone')} ${b.tel}</small>` : ''}</div>
    <div class="two"><button class="btn line" data-act="speak">${ic('sound')}${L('音声で聞く', '소리로 듣기')}</button><button class="btn line" data-act="kcopy">${ic('copy')}${L('コピー', '복사')}</button></div>
    ${V.h6 === 'alg' ? `<div class="chips">${ALG.map((a) => `<button class="pillb" aria-pressed="${a[1] === V.allergy}" data-act="alg:${a[1]}">${L(a[0], a[1])}</button>`).join('')}</div>` : `
    <div class="chips">${CATS().map(([k, n]) => `<button class="pillb" aria-pressed="${k === V.cat}" data-act="cat:${k}">${n}</button>`).join('')}</div>
    <ul class="phr">${list.map((p) => `<li><button data-act="big:${p[0]}"><b>${L(p[2], p[3])}</b><small lang="${L('ko', 'ja')}">${L(p[3], p[2])}</small></button><button class="mini star" aria-pressed="${V.fav.includes(p[0])}" aria-label="${L('よく使う', '자주 쓰는')}" data-act="fav:${p[0]}">${star(V.fav.includes(p[0]))}</button></li>`).join('') || `<li class="empty">${L('星を押すとここに集まります', '별을 누르면 여기에 모여요')}</li>`}</ul>`}
    <p class="lab">${L('相手が指さしで答えます', '상대가 손가락으로 답해요')}</p><div class="ans" lang="ko">${['네', '아니요', '모르겠어요'].map((x) => `<button class="btn line" data-act="ans:${x}">${x}</button>`).join('')}</div><div class="ans five">${[1, 2, 3, 4, 5].map((x) => `<button class="btn line" data-act="ans:${x}">${x}</button>`).join('')}</div>`,
  { right: `<button class="link" data-act="sheet:wide">${L('大きく', '크게')}</button>`, foot: `<button class="btn line wide" data-x>＋ ${L('新しいカードを作る（翻訳）', '새 카드 만들기 (번역)')}</button>` });
}

// ---------- 8. 운영 화면 (한국어만) ----------
const admNav = (on) => `<nav class="admnav" aria-label="운영자 메뉴">${[['a1', '대시보드'], ['', '서포터 관리'], ['a3', '가격표 편집'], ['', '예약·분쟁'], ['', '카드 장부'], ['', '콘텐츠 관리']].map(([g, n]) => `<button ${g ? `data-go="${g}"` : 'data-x'} ${g && g === on ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</nav>`;
const adm = (on, title, body) => `<div class="adm" lang="ko"><header><button class="display" data-logo data-go="home">토모타비 운영자</button><span><button class="link" data-go="s9">서포터용 화면</button><button class="link" data-go="home">앱으로</button></span></header>${admNav(on)}<main><h1 class="display" tabindex="-1">${title}</h1>${body}</main></div>`;
function a1() {
  const b = pickup();
  const rows = [['10:00', 'はると', '이준', '길 안내', '진행 중'], ['13:00', 'りな', '박서연', '주문 지원', '확정'], b && ['15:00', 'さくら', SUPS[b.sup].name.ko, '공항 마중', ['배정 대기', '확정', '만남', '진행 중', '완료'][b.st]], ['18:00', 'けんじ', '-', '구간 동행', '배정 대기']].filter(Boolean);
  if (b) rows[2][0] = hm(b.start);
  return adm('a1', '대시보드 · 2026.12.05(토)', `<dl class="kpi">${[['오늘 서포터 예약', '8건'], ['진행 중 서포터', '2건'], ['사용 중 카드', '34장'], ['미처리 신고', '3건']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <h2>오늘 예약 <small>일부만 표시</small></h2><div class="tw"><table><thead><tr><th>시간</th><th>고객</th><th>서포터</th><th>업무</th><th>상태</th></tr></thead><tbody>${rows.map((r) => `<tr class="${r[1] === 'さくら' ? 'me' : ''}">${r.map((x, i) => `<td>${i === 4 ? `<span class="stt${x === '배정 대기' ? ' hot' : ''}">${x}</span>` : x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <h2>확인 필요</h2><p class="warn">${ic('clock')}<span>미반납 카드 2장 (D+2) · 서포터 지원 신규 5명 · 분쟁 1건</span></p>`);
}
const a3 = () => adm('a3', '가격표 편집', `<p>일본어 수준별 시간당 요금 · 적용일 2026.12.01</p><form data-form="rates"><div class="tw"><table><thead><tr><th>일본어 수준</th><th>고객 요금</th><th>서포터 지급액</th><th>차액</th></tr></thead><tbody>
    ${S.rates.map((r, i) => `<tr><th>${LEVELS[i].ko}</th>${[0, 1].map((k) => `<td><label class="wonin">₩<input type="number" min="0" step="1000" required name="r${i}${k}" value="${r[k]}" aria-label="${LEVELS[i].ko} ${k ? '서포터 지급액' : '고객 요금'}"></label></td>`).join('')}<td><b data-diff="${i}">${won(r[0] - r[1])}</b></td></tr>`).join('')}</tbody></table></div>
    <p>최소 이용 1시간 · 공항 마중 최소 2시간 · 연장 30분 단위</p><p class="two"><button type="button" class="btn line" data-x>변경 이력</button><button class="btn">저장</button></p></form>`);
function s9() {
  const b = S.booking, x = SUPS[b ? b.sup : 0], pay = (f) => (S.rates[x.lv][1] * f.min) / 60;
  const koDay = (f) => `${DAYS[f.day].ko} ${bookTime(f).s}–${bookTime(f).e}`;
  const place = { 1: '인천공항 T2 · B 출구 앞', 2: '연남동 카페 앞', 3: '명동 숙소 앞' };
  return `<div class="sup9" lang="ko"><header class="sbar"><button class="logo9 display" data-logo data-go="home">토모타비 서포터</button><h1 class="sr" tabindex="-1">서포터용 화면</h1><span class="sub">${x.name.ko}</span></header><main class="sbody">
    <div class="prog live"><h2>지원 상태: 승인 완료</h2><p>일본어 ${LEVELS[x.lv].ko} · 회화 평가 2026/${x.at} · 본인 확인 완료</p></div>
    <div class="box"><div class="sh"><h2>가능 시간 (30분 단위)</h2><button class="link" data-x>수정</button></div>${kv('평일', '14:00–20:00')}${kv('주말', '10:00–20:00')}</div>
    <div class="box hot"><h2>${b && b.st === 0 ? '새 예약 요청 1건' : b ? '예약 요청' : '새 예약 요청이 없어요'}</h2>${b ? `<p><b>${koDay(b)} · ${TASKS[b.task].ko}</b></p><p class="sub">さくら${b.n > 1 ? ` 외 ${b.n - 1}명` : ''} · ${place[b.day]}</p>${kv('예상 보수', won(pay(b)))}${b.st === 0 ? '<div class="two"><button class="btn line" data-act="reject">거절</button><button class="btn" data-act="accept">수락</button></div>' : `<p class="ok">${['', '수락했어요 · 확정', '만남 확인', '진행 중', '완료'][b.st]}</p>`}` : '<p class="sub">앱에서 서포터를 예약하면 여기에 표시돼요.</p>'}</div>
    <div class="box"><h2>보수 내역</h2>${kv('11월 (13시간)', '₩195,000')}${kv('지급 예정일', '12/10')}</div><button class="btn line wide" data-go="a1">운영자 화면 보기</button></main></div>`;
}

// ---------- 9. 아래에서 올라오는 창 ----------
const sheet = $('#sheet');
let sheetName = null;
const SHEETS = {
  mine: () => [L('自分の項目', '내 항목'), mineSheet(V.phase)],
  copy: () => [L('どの日に入れますか？', '어느 날에 넣을까요?'), `<div class="cards tight">${[1, 2, 3].map((d) => `<button class="row" data-act="copy:${d}" ${V.busy.copy ? 'disabled' : ''}><span class="tt"><b>Day ${d}・${P(DAYS[d])}</b><small>${[L('到着日', '도착일'), L('弘大と延南洞', '홍대와 연남동'), L('帰国日', '귀국일')][d - 1]}</small></span>${ic('next', 2)}</button>`).join('')}</div><p class="sub">${L('その日の今の予定と入れ替わります。', '그날의 지금 일정과 바뀌어요.')}</p>`],
  exp: () => [L('支出を記録', '지출 기록'), `<form class="form" data-form="exp"><label>${L('金額（ウォン）', '금액 (원)')}<input name="w" id="expw" type="number" inputmode="numeric" min="100" max="9999999" required placeholder="12000"></label><p class="sub" id="expy" aria-live="polite">${L('円に換算して表示します', '엔화로 바꿔 보여드려요')}</p>
    <p class="lab">${L('分類（選ばなければ「その他」）', '분류 (안 고르면 「기타」)')}</p><div class="chips">${[['food', L('食事', '식사')], ['cafe', L('カフェ', '카페')], ['shop', L('買い物', '쇼핑')], ['in', L('入場料', '입장료')], ['other', L('その他', '기타')]].map(([k, n]) => `<button type="button" class="pillb" data-exp="${k}" aria-pressed="${k === V.exp}">${n}</button>`).join('')}</div>
    <label>${L('メモ（任意）', '메모 (선택)')}<input name="m" maxlength="30" placeholder="${L('例：弘大でランチ', '예: 홍대에서 점심')}"></label><button class="btn wide">${L('記録する', '기록하기')}</button></form>`],
  line: () => [L('LINEで送る（見本）', 'LINE으로 보내기 (예시)'), `<div class="linecard"><img src="assets/hero-seoul-paper.png" alt=""><b>${L('さくらのソウル3日間', '사쿠라의 서울 3일')}</b><small>${L('9か所・約¥52,000', '9곳 · 약 ¥52,000')}</small></div><p class="sub">${L('デモのため、実際には送信されません。', '시연용이라 실제로 보내지 않아요.')}</p><button class="btn wide" data-act="sent">${L('送信の流れを見る', '보낸 뒤 모습 보기')}</button>`],
  ext: () => [L('30分延長', '30분 연장'), `<div class="box">${kv(L('追加料金', '추가 요금'), `${won(S.rates[SUPS[S.booking.sup].lv][0] / 2)}${L('（', ' (')}${yen(S.rates[SUPS[S.booking.sup].lv][0] / 2)}${L('）', ')')}`)}${kv(L('終了予定', '종료 예정'), hm(S.booking.start + S.booking.min + 30))}</div><button class="btn wide" data-act="ext">${L('延長する', '연장하기')}</button>`],
  sos: () => [L('SOS 緊急サポート', 'SOS 긴급 도움'), `<p>${L('危険なときは、まず112（警察）に電話してください。', '위험할 때는 먼저 112(경찰)에 전화하세요.')}</p><div class="box">${kv(L('警察', '경찰'), '112')}${kv(L('救急・消防', '구급·소방'), '119')}${kv(L('観光案内（日本語）', '관광 안내 (일본어)'), '1330')}</div><button class="btn sosb wide" data-act="sos">${L('運営の緊急窓口に知らせる（見本）', '운영팀 긴급 창구에 알리기 (예시)')}</button>`],
  wide: () => [L('相手に見せてください', '상대에게 보여주세요'), `<p class="giant" lang="ko">${bigText().ko.replace('\n', '<br>')}</p>`],
  demo: () => ['시연 메뉴', `<p class="lab">시점 바꾸기</p><div class="cards tight">${[['pre', '여행 전', '12/2'], ['eve', '출발 전날 (준비 완료)', '12/4'], ['arrB', '도착일 · 도착 전 (40분 지연)', '12/5'], ['arrA', '도착일 · 도착 후', '12/5'], ['mid', '여행 중', '12/6'], ['ret', '귀국일', '12/7'], ['aft', '귀국 후', '12/8']].map(([k, n, d]) => `<button class="row" data-act="stage:${k}" aria-pressed="${S.stage === k}"><span class="tt"><b>${n}</b></span><small>${d}</small></button>`).join('')}</div>
    <p class="lab">다른 화면</p><div class="two"><button class="btn line" data-go="s9">서포터용</button><button class="btn line" data-go="a1">운영자</button></div><div class="two"><button class="btn line" data-act="lang">日本語 / 한국어</button><button class="btn line" data-act="reset">처음 상태로</button></div>`],
};
function drawSheet() {
  const [title, body] = SHEETS[sheetName]();
  sheet.lang = sheetName === 'demo' ? 'ko' : lang;
  sheet.setAttribute('aria-label', title);
  sheet.classList.toggle('fixed', sheetName === 'mine');
  sheet.innerHTML = `<div class="shead"><i class="grab" aria-hidden="true"></i><h2 class="display">${title}</h2><button class="icob" data-act="close" aria-label="${L('閉じる', '닫기')}">${ic('x', 2)}</button></div>${body}`;
  if (sheetName === 'mine') { segInd(); mEdges(); }
}
// ---- 내 항목 시트 안의 움직임 (Apple식: 튕김 없는 스프링, 도중에 다시 눌러도 지금 모습에서 이어감) ----
const MS = { zeta: 1, response: .35 };
let mRuns = [];                                    // 지금 움직이는 것들. 다시 그릴 때 멈추고 정리
const mBox = (k) => sheet.querySelector(k);
function segInd(x) {                               // 3단 탭의 흰 선택 표시를 따로 그려 미끄러지게 함
  const seg = mBox('.mtop .seg'), b = seg?.querySelector('[aria-pressed=true]');
  if (!b) return null;
  const el = document.createElement('i'); el.className = 'seg-ind'; el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, { top: `${b.offsetTop}px`, height: `${b.offsetHeight}px`, width: `${b.offsetWidth}px`, transform: `translateX(${x ?? b.offsetLeft}px)` });
  seg.prepend(el);
  return { el, to: b.offsetLeft };
}
function mEdges() {                                // 목록이 위·아래 고정 칸 밑으로 지나갈 때만 경계 그림자
  const s = mBox('.mscroll'); if (!s) return;
  mBox('.mtop').classList.toggle('edge', s.scrollTop > 0);
  mBox('.mbot').classList.toggle('edge', s.scrollTop + s.clientHeight < s.scrollHeight - 1);
}
sheet.addEventListener('scroll', (e) => { if (e.target.classList?.contains('mscroll')) mEdges(); }, true);
function mSnap() {                                 // 다시 그리기 전, 지금 화면에 보이는 모습을 기억
  const s = mBox('.mscroll'); if (sheetName !== 'mine' || !s) return null;
  const ind = mBox('.seg-ind');
  return {
    ph: [...mBox('.mtop .seg').children].filter((x) => x.tagName === 'BUTTON').findIndex((x) => x.getAttribute('aria-pressed') === 'true'),
    h: sheet.getBoundingClientRect().height, top: s.scrollTop,
    ind: ind ? new DOMMatrix(getComputedStyle(ind).transform).m41 : null,
    rows: [...s.querySelectorAll('.cks > li:not(.mgone)')].map((x) => ({ k: x.dataset.k, h: x.getBoundingClientRect().height, html: x.outerHTML, cls: x.className })),
  };
}
function mRun(o) {                                 // 진행도 0→1. spring은 0.5px 안에 들면 멈추므로 0→1000으로 돌리고 나눠 씀
  o.step(0); const r = spring({ x: 0, to: 1000, ...MS, step: (x) => o.step(x / 1000), done: o.done }); mRuns.push(r); return r;   // 첫 장면은 바로 그려 깜빡임 없음
}
function mStop() { mRuns.forEach((r) => r.stop()); mRuns = []; }
function redrawSheet() {
  const o = mSnap();
  mStop();
  drawSheet();
  if (!o || sheetName !== 'mine') return;
  const s = mBox('.mscroll'), ph = [...mBox('.mtop .seg').children].filter((x) => x.tagName === 'BUTTON').findIndex((x) => x.getAttribute('aria-pressed') === 'true');
  const same = ph === o.ph;
  if (same) s.scrollTop = o.top;                   // 같은 탭이면 스크롤 위치 유지
  if (calm.matches) { if (!same) s.animate({ opacity: [0, 1] }, 150); mEdges(); return; }   // 움직임 줄이기: 짧은 흐려짐만
  sheet.style.height = '';                         // 도중에 멈춘 높이 모션 값은 지우고
  const H = sheet.getBoundingClientRect().height;  // 바뀐 뒤 시트 높이(목표)
  const ul = s.querySelector('.cks'), now = [...ul.children];
  const lerp = (a, b, q) => a + (b - a) * q;
  if (!same) {                                     // 탭 바꾸기: 선택 표시가 미끄러지고, 목록은 누른 쪽에서 들어옴
    const ind = segInd(o.ind); mBox('.seg-ind:not(:first-child)')?.remove();
    const dir = ph > o.ph ? 1 : -1;
    mRun({ step: (q) => { if (ind) ind.el.style.transform = `translateX(${lerp(o.ind ?? ind.to, ind.to, q)}px)`; ul.style.transform = `translateX(${(1 - q) * dir * 32}px)`; ul.style.opacity = Math.min(1, q * 1.8); },
      done: () => { ul.style.transform = ''; ul.style.opacity = ''; } });
  } else {                                         // 같은 탭: 새 줄은 펼치고, 없어진 줄은 그 자리에서 접음
    const had = new Map(o.rows.map((x) => [x.k, x])), keep = new Set(now.map((x) => x.dataset.k));
    const grow = now.map((x) => ({ el: x, from: had.get(x.dataset.k)?.h ?? 0, to: x.getBoundingClientRect().height })).filter((x) => x.to - x.from > 1);   // 새 줄 + 펼치는 도중이던 줄
    const gone = [];
    o.rows.forEach((r, i) => {
      if (keep.has(r.k)) return;
      const next = o.rows.slice(i + 1).find((x) => keep.has(x.k));
      const t = document.createElement('template'); t.innerHTML = r.html;
      const g = t.content.firstElementChild; g.classList.add('mgone'); g.inert = true; g.setAttribute('aria-hidden', 'true'); g.removeAttribute('role');
      ul.insertBefore(g, next ? ul.querySelector(`:scope > li[data-k="${next.k}"]`) : null);
      gone.push({ el: g, from: r.h, to: 0 });
    });
    const moving = [...grow, ...gone];
    const added = grow.some((x) => x.el.dataset.k !== 'undo' && !had.has(x.el.dataset.k));
    const end = added ? s.scrollHeight - s.clientHeight + gone.reduce((a, x) => a - x.from, 0) : null, st = s.scrollTop;   // 새 항목이면 그 줄까지 내려감
    if (moving.length) {
      moving.forEach((x) => { x.el.style.overflow = 'hidden'; x.el.style.minHeight = '0'; });   // 되돌리기 줄의 최소 높이(48px)도 움직이는 동안은 풂
      mRun({ step: (q) => {
        moving.forEach((x) => { x.el.style.height = `${lerp(x.from, x.to, q)}px`; x.el.style.opacity = x.to ? Math.min(1, x.from / x.to + q * 1.6) : 1 - Math.min(1, q * 1.6); });
        if (end !== null) s.scrollTop = lerp(st, end, q);
        mEdges();
      }, done: () => { gone.forEach((x) => x.el.remove()); grow.forEach((x) => { x.el.style.height = ''; x.el.style.overflow = ''; x.el.style.opacity = ''; x.el.style.minHeight = ''; }); mEdges(); } });
    }
  }
  if (Math.abs(H - o.h) > 1) {                     // 목록 길이가 바뀌면 시트 높이도 툭 바뀌지 않고 스프링으로
    sheet.style.height = `${o.h}px`;
    mRun({ step: (q) => { sheet.style.height = `${lerp(o.h, H, q)}px`; mEdges(); }, done: () => { sheet.style.height = ''; mEdges(); } });
  }
  mEdges();
}
let sy = 0, srun = null, ghost = null;              // 창이 내려간 거리(px), 움직이는 스프링, 닫히는 중인 그림자 창
function setSheetY(y) {
  sy = y;
  sheet.style.transform = y ? `translateY(${y}px)` : '';
  sheet.style.setProperty('--dim', Math.max(0, 1 - Math.max(0, y) / (sheet.offsetHeight || 1)).toFixed(3));
}
function moveSheet(v, zeta) { srun?.stop(); srun = spring({ x: sy, to: 0, v, zeta, response: .32, step: setSheetY, done: () => { srun = null; } }); }
function openSheet(n) {
  sheetName = n; V.exp = 'other'; drawSheet();
  if (sheet.open) return;
  const g = ghost; let from = null, v = 0;
  if (g) { from = g.run ? g.run.x : null; v = g.run ? g.run.v : 0; g.end(); }   // 닫히는 중이었다면 그 자리에서 다시 올라옴
  sheet.showModal(); sheet.scrollTop = 0;
  if (calm.matches) { setSheetY(0); sheet.animate({ opacity: [0, 1] }, 150); return; }
  setSheetY(Math.min(from ?? Infinity, sheet.offsetHeight));
  moveSheet(v, 1);
}
// 닫기: 실제 창은 바로 닫아 뒤 화면을 곧장 누를 수 있게 하고, 내려가는 모습은 복사본으로 보여 줌
function closeSheet(v = 0) {
  if (sheet.open) {
    if (srun) { v = v || srun.v; srun.stop(); srun = null; }
    ghost?.end();
    mStop(); sheet.style.height = '';
    const el = document.createElement('div'), dim = document.createElement('div'), h = sheet.offsetHeight, top = sheet.scrollTop, mtop = mBox('.mscroll')?.scrollTop;
    el.className = `sheet ghost${sheet.classList.contains('fixed') ? ' fixed' : ''}`; el.inert = true; el.lang = sheet.lang; el.innerHTML = sheet.innerHTML;
    el.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
    dim.className = 'scrim';
    const draw = (y) => { el.style.transform = `translateY(${y}px)`; dim.style.opacity = Math.max(0, 1 - Math.max(0, y) / h); };
    draw(sy);
    sheet.close(); document.body.append(dim, el); el.scrollTop = top;
    if (mtop) el.querySelector('.mscroll').scrollTop = mtop;
    // 키보드 위치를 이 창을 연 버튼으로 되돌림 (화면을 다시 그리면 원래 버튼이 새것으로 바뀌므로 직접 찾음)
    const opener = sheetName === 'demo' ? '[data-logo]' : `[data-act="sheet:${sheetName}"]`;
    [...document.querySelectorAll(`#app ${opener}`)].find((x) => x.getClientRects().length)?.focus({ preventScroll: true });
    const me = ghost = { run: null, end() { me.run?.stop(); el.remove(); dim.remove(); if (ghost === me) ghost = null; } };
    if (calm.matches) { [el, dim].forEach((x) => x.animate({ opacity: [1, 0] }, { duration: 150, fill: 'forwards' })); setTimeout(me.end, 150); }
    else me.run = spring({ x: sy, to: h + 24, v, response: .32, step: draw, done: me.end });
    sy = 0;
  }
  sheetName = null;
}
sheet.addEventListener('close', () => { if (!sheet.open) sheetName = null; });
sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });         // Esc 키
// 창 윗부분을 잡고 내리기
let sd = null, sdMoved = false;
sheet.addEventListener('pointerdown', (e) => {
  sdMoved = false;
  if (e.button !== 0 || !e.target.closest('.shead')) return;
  const held = !!srun;
  srun?.stop(); srun = null;
  sd = { id: e.pointerId, y: e.clientY, from: sy, held, pts: [{ p: e.clientY, t: e.timeStamp }] };
});
sheet.addEventListener('pointermove', (e) => {
  if (!sd || e.pointerId !== sd.id) return;
  const dy = e.clientY - sd.y;
  sd.pts.push({ p: e.clientY, t: e.timeStamp });
  if (!sdMoved) { if (Math.abs(dy) < 6) return; sdMoved = true; sheet.setPointerCapture(e.pointerId); }
  const y = sd.from + dy;
  setSheetY(y < 0 ? rubber(y, sheet.offsetHeight) : y);
});
function endSheet(e) {
  if (!sd || e.pointerId !== sd.id) return;
  setTimeout(() => { sdMoved = false; });             // 바로 이어지는 클릭만 무시
  const s = sd, v = sdMoved && e.type === 'pointerup' ? speed(s.pts, e.timeStamp) : 0;
  sd = null;
  if (!sdMoved && !s.held) return;
  if (e.type === 'pointerup' && sdMoved && sy + project(v) > sheet.offsetHeight / 2) { closeSheet(v); return; }
  if (calm.matches) setSheetY(0); else moveSheet(v, Math.abs(v) > 250 ? .8 : 1);
}
sheet.addEventListener('pointerup', endSheet);
sheet.addEventListener('pointercancel', endSheet);
sheet.addEventListener('click', (e) => {
  if (sdMoved) { sdMoved = false; e.stopPropagation(); e.preventDefault(); return; }    // 끌고 난 뒤의 클릭은 무시
  const b = sheet.getBoundingClientRect();
  if (e.target === sheet && (e.clientY < b.top || e.clientX < b.left || e.clientX > b.right)) closeSheet();   // 창 바깥을 누르면 닫힘
}, true);

// ---------- 10. 동작 ----------
const later = (k, fn) => { V.busy[k] = true; render(); const s0 = S; setTimeout(() => { delete V.busy[k]; if (s0 === S) fn(); render(); }, 700); };   // 처리 중 흉내(0.7초)
const samplePickup = () => ({ ...F0('pickup'), sup: 0, st: 1 });
// 출발 전날: 서울의 출발 전 준비를 모두 체크. 여행 전으로 돌아오면 원래 체크 상태로
function checkAll(on) {
  const { app, mine } = S.trips[0];
  if (on) {
    if (!S.was) S.was = { entry: !!app.entry };
    app.entry = app.route = true;
    mine.pre.forEach((x) => { x.was ??= x.d; x.d = true; });
  } else if (S.was) {
    app.entry = S.was.entry; S.was = null;
    mine.pre.forEach((x) => { x.d = x.was ?? x.d; delete x.was; });
  }
}
let undoTimer;
const ACT = {
  fold() { S.fold = !S.fold; },
  app(id) {                                         // 정산·공항 가는 길은 열어 보면 확인한 것으로 체크
    S.trips[cur].app[id] = true; S.fold = true; V.hit = Date.now();
    if (cur === 0 && (id === 'calc' || id === 'air')) go(id === 'calc' ? 'c1' : 'r2:3');
  },
  uncheck(id) {                                     // 홈에서 완료 취소. 체크하자마자 연달아 누른 것(0.3초 안)은 무시
    if (Date.now() - V.hit < 300) return;
    S.trips[cur].app[id] = false; S.fold = true;
    showToast(L('完了を取り消しました', '완료를 취소했어요'));
    setTimeout(() => $(`#home-blocks [data-act="app:${id}"]`)?.focus({ preventScroll: true }));
  },
  tog(id) { const a = S.trips[cur].app; a[id] = !a[id]; S.fold = true; },
  fake(id) {                                        // 부산·제주: 누른 여행에만 반영
    const trip = S.trips[cur];
    later(cur + id, () => { trip.app[id] = true; showToast(id === 'route' ? L('1日目のルートを作成しました', '1일 차 루트를 만들었어요') : L('空港お迎えを予約しました', '공항 픽업을 예약했어요')); });
  },
  hide(id) { const h = S.trips[cur].hide, n = h.indexOf(id); if (n < 0) h.push(id); else h.splice(n, 1); },
  phase(p) { V.phase = p; },
  mine(p, n) { const m = S.trips[cur].mine[p][n]; m.d = !m.d; S.fold = true; },
  mdel(p, n) {                                      // 지운 자리에 8초 동안 '되돌리기'를 보여 줌
    clearTimeout(undoTimer);
    const u = V.undo = { trip: cur, ph: p, n: +n, item: S.trips[cur].mine[p].splice(n, 1)[0] };
    undoTimer = setTimeout(() => { if (V.undo === u) { V.undo = null; document.querySelectorAll('.undo').forEach((x) => x.remove()); } }, 8000);
    setTimeout(() => (sheet.open ? sheet : $('#screen')).querySelector('[data-act=undo]')?.focus({ preventScroll: true }));
  },
  undo() { const u = V.undo; V.undo = null; if (u) S.trips[u.trip].mine[u.ph].splice(u.n, 0, u.item); },
  msug(p, ja, ko) { S.trips[cur].mine[p].push(mineItem(ja, ko)); },
  sheet(n) { if (n === 'mine') V.phase = phaseOf(); openSheet(n); },
  close() { closeSheet(); },
  back() { if (depth > 0) history.back(); else go('home'); },
  arrive(k) { S[`${k}Idx`]++; if (k === 'ret' && S.retIdx >= PLAN.ret.length) S.retPrep = true; },
  retprep() { S.retPrep = true; scrollTo(0, 0); },
  showko(p) { V.h6 = 'addr'; V.big = null; V.place = p || null; go('h6'); },
  pick() { V.pick = !V.pick; },
  copy(d) { later('copy', () => { S.copied = +d; S.day = +d; if (+d === 1) S.trips[0].app.route = true; closeSheet(); go('r2'); showToast(L(`Day ${d} にコピーしました`, `Day ${d}에 복사했어요`)); }); },
  day(d) { S.day = +d; },
  opt() { showToast(L('今の順番が一番短いルートです', '지금 순서가 가장 짧아요')); },
  rsave() { if (S.day === 1) S.trips[0].app.route = true; showToast(L('ルートを保存しました', '루트를 저장했어요')); },
  bday(d) { S.budget.all = d === 'all'; if (d !== 'all') S.day = +d; },
  bper(n) { S.budget.two = n === '2'; },
  extra() { S.budget.extra = !S.budget.extra; },
  task(i) { S.find.task = +i; if (+i === 2) { S.find.min = Math.max(120, S.find.min); } },
  lv(i) { S.find.lv = +i; },
  step(k, d) { const f = S.find; if (k === 'n') f.n = Math.min(8, Math.max(1, f.n + +d)); else f.min = Math.min(480, Math.max(f.task === 2 ? 120 : 60, f.min + d * 30)); },
  nobook() { showToast(L('まだ予約がありません', '아직 예약이 없어요')); },
  sort(i) { V.sort = +i; },
  agree() { V.agree = !V.agree; },
  pay() { const f = { ...S.find }, sup = V.sup; later('pay', () => { S.booking = { ...f, sup, st: 0 }; V.agree = false; S.fold = true; go('s5', true); showToast(L('予約を受け付けました', '예약을 접수했어요')); }); },
  meet() { S.booking.st = 3; go('s7'); },
  finish() { S.booking.st = 4; S.fold = true; go('s5', true); },
  ext() { S.booking.min += 30; closeSheet(); showToast(L('30分延長しました', '30분 연장했어요')); },
  sos() { closeSheet(); showToast(L('運営に知らせました（デモ）', '운영팀에 알렸어요 (시연)')); },
  got() { S.cardGot = true; S.fold = true; showToast(L('カードの受け取りを確認しました', '카드 수령을 확인했어요')); },
  csave() { S.cardSaved = true; showToast(L('オフラインで見られるように保存しました', '오프라인에서도 볼 수 있게 저장했어요')); },
  h6(k) { V.h6 = k; V.big = null; if (k === 'addr') V.place = null; },
  cat(k) { V.cat = k; },
  big(id) { const p = PHR.find((x) => x[0] === id); V.big = { sm: '', ko: p[3], ja: p[2] }; scrollTo(0, 0); },
  fav(id) { const n = V.fav.indexOf(id); if (n < 0) V.fav.push(id); else V.fav.splice(n, 1); },
  alg(k) { V.allergy = k; V.big = null; },
  ans(x) { showToast(({ 네: L('はい', '네'), 아니요: L('いいえ', '아니요'), 모르겠어요: L('わかりません', '모르겠어요') })[x] || x); },
  speak() {
    if (!('speechSynthesis' in window)) { showToast(L('この端末では再生できません', '이 기기에서는 재생할 수 없어요')); return; }
    const u = new SpeechSynthesisUtterance(bigText().ko); u.lang = 'ko-KR'; speechSynthesis.cancel(); speechSynthesis.speak(u);
  },
  kcopy() {
    const ok = () => showToast(L('コピーしました', '복사했어요')), no = () => showToast(L('コピーできませんでした', '복사하지 못했어요'));
    if (navigator.clipboard) navigator.clipboard.writeText(bigText().ko).then(ok, no); else no();
  },
  sent() { closeSheet(); showToast(L('送信の見本です（実際には送信していません）', '보낸 모습의 예시예요 (실제 전송 없음)')); },
  accept() { S.booking.st = 1; showToast('예약을 수락했어요'); },
  reject() { S.booking = null; showToast('예약을 거절했어요'); },
  stage(k) {                                        // 시점을 바꾸면 그날의 예시 상태를 준비
    V.undo = null; S.stage = k; S.fold = true; S.midIdx = 1; S.retIdx = 1; S.retPrep = false; S.adds = [];
    if (k.startsWith('arr')) {
      if (!pickup() || S.booking.day !== 1 || S.booking.st === 4) S.booking = samplePickup();   // 픽업 예약이 없으면 예시 예약
      else S.booking.st = 1;
      S.cardGot = false; S.trips[0].app.imm = k === 'arrA'; S.trips[0].app.move = false;
    }
    if (k === 'mid' || k === 'ret' || k === 'aft') { S.cardGot = true; if (S.booking && S.booking.day < stageDay()) S.booking.st = 4; }
    if (k === 'mid' && S.copied === 2) S.copied = null;                                        // 여행 중은 설계서 예시(홍대·연남동) 일정
    if (k === 'ret') { ['air', 'calc', 'back'].forEach((x) => { S.trips[0].app[x] = false; }); if (S.copied === 3) S.copied = null; }
    if (k === 'aft') { ['air', 'calc', 'back'].forEach((x) => { S.trips[0].app[x] = true; }); S.copied = null; }
    if (before()) checkAll(k === 'eve');
    if (before()) { S.cardGot = false; if (S.booking && S.booking.st > 1) S.booking.st = 1; }
    S.day = ended() ? 1 : Math.max(1, stageDay()); closeSheet(); goHomeTop();
  },
  lang() { applyLang(lang === 'ja' ? 'ko' : 'ja'); },
  reset() { V.undo = null; S = newS(); Object.assign(V, { q: '', pick: false, sort: 0, agree: false, h6: 'addr', cat: 'fav', big: null, place: null, fav: ['f1', 'f2'], busy: {} }); closeSheet(); goHomeTop(); showToast(L('最初の状態に戻しました', '처음 상태로 되돌렸어요')); },
};
function goHomeTop() { resetTrips(); go('home'); scrollTo(0, 0); homeY = 0; }   // 서울 기준·서울 카드로

// 아래 탭을 누르면 아이콘이 한 번 움직임: [부분, 움직임, 늦게 시작하는 시간(ms)]
const tf = (...a) => a.map((x) => ({ transform: x }));
const TAB_FX = {
  home: [['.mv', tf('none', 'translateY(-2.5px)', 'none'), 0], ['.door', tf('scaleY(.3)', 'none'), 60]],             // 집이 살짝 뛰고 문이 열림
  r2: [['.way', [{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], 0], ['.end', tf('none', 'scale(1.25)', 'none'), 60]],   // 길이 그려지고 도착점이 커짐
  s1: [['.hd', tf('none', 'translateY(1.8px)', 'none'), 0], ['.bk', tf('translateX(-3px)', 'none'), 40]],             // 앞사람이 인사하고 뒷사람이 나옴
  c1: [['.mv', tf('none', 'rotate(-10deg)', 'none'), 0], ['.bar', tf('scaleX(.2)', 'none'), 60]],                     // 카드가 기울고 줄이 지나감
  m1: [['.mv', tf('none', 'rotate(-8deg)', 'rotate(6deg)', 'none'), 0], ['.hn', tf('translateY(3px)', 'none'), 40]],  // 가방이 흔들리고 손잡이가 올라옴
};
function playTab(tab) {
  if (calm.matches) return;
  TAB_FX[tab.dataset.tab].forEach(([sel, frames, delay]) => {
    const el = tab.querySelector(sel), old = el.getAnimations().filter((x) => x.id === 'tab');
    const from = old.length && frames[0].transform ? [{ transform: getComputedStyle(el).transform }, ...frames.slice(1)] : frames;   // 움직이는 중에 다시 누르면 그 자리에서 이어감
    old.forEach((x) => x.cancel());
    el.animate(from, { id: 'tab', duration: 300, delay, fill: 'backwards', easing: 'cubic-bezier(.32,.72,0,1)' });
  });
}
$('.tabs').addEventListener('click', (e) => { const x = e.target.closest('.tab'); if (x && e.detail) playTab(x); });   // 키보드로 누르면(detail 0) 움직이지 않음

document.addEventListener('touchstart', () => {}, { passive: true });   // 아이폰 Safari에서도 누르는 순간 모양이 바뀌게
let taps = [];
document.addEventListener('click', (e) => {
  const logo = e.target.closest('[data-logo]');
  if (logo) {                                       // 로고를 1.2초 안에 3번 누르면 시연 메뉴
    e.preventDefault();
    const now = Date.now(); taps = [...taps.filter((x) => now - x < 1200), now];
    if (taps.length >= 3) { taps = []; openSheet('demo'); }
    else if (logo.dataset.go) setTimeout(() => { if (!sheet.open && taps.length === 1 && Date.now() - taps[0] >= 600) go('home'); }, 650);
    return;
  }
  const el = e.target.closest('[data-x],[data-go],[data-act],[data-exp],[data-rec]');
  if (!el || el.disabled) return;
  if ('x' in el.dataset || (el.dataset.rec && cur > 0)) { e.preventDefault(); showToast(el.closest('.adm,.sup9') ? '준비 중인 화면이에요' : L('準備中の画面です', '준비 중인 화면이에요')); return; }
  if (el.dataset.rec) return;                       // 서울 추천은 링크 그대로 이동
  if (el.dataset.exp) { V.exp = el.dataset.exp; sheet.querySelectorAll('[data-exp]').forEach((x) => x.setAttribute('aria-pressed', x === el)); return; }
  if (el.dataset.go) { e.preventDefault(); closeSheet(); go(el.dataset.go); return; }
  const [name, ...args] = el.dataset.act.split(':');
  ACT[name](...args);
  render();
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  const [k, p] = f.dataset.form.split(':'), d = new FormData(f);
  if (k === 'mine') { const v = d.get('v').trim(); if (v) { S.trips[cur].mine[p].push({ t: v, d: false }); S.fold = true; } render(); $(`${sheet.open ? '#sheet' : '#screen'} [data-form] input`)?.focus(); }
  if (k === 'exp') { S.adds.push({ w: +d.get('w'), c: V.exp, m: d.get('m') }); closeSheet(); render(); showToast(L('今日の予算に反映しました', '오늘 예산에 반영했어요')); }
  if (k === 'rates') { S.rates = S.rates.map((r, i) => [+d.get(`r${i}0`), +d.get(`r${i}1`)]); render(); showToast('가격표를 저장했어요'); }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { V.q = e.target.value; if (!e.isComposing) drawSearch(); }
  if (e.target.id === 'expw') $('#expy').textContent = +e.target.value > 0 ? yen(+e.target.value) : L('円に換算して表示します', '엔화로 바꿔 보여드려요');
  const m = /^r(\d)\d$/.exec(e.target.name || '');
  if (m) { const g = (k) => +$(`[name=r${m[1]}${k}]`).value; $(`[data-diff="${m[1]}"]`).textContent = won(g(0) - g(1)); }
});
document.addEventListener('compositionend', (e) => { if (e.target.id === 'q') { V.q = e.target.value; drawSearch(); } });   // 일본어·한글 입력이 끝났을 때
function drawSearch() {                             // 입력 칸은 그대로 두고 결과만 다시 그림
  const box = document.createElement('div'); box.innerHTML = m1();
  ['.cards', '.sbody > .lab'].forEach((q) => $(`#screen ${q}`).replaceWith($(q.replace('.sbody > ', ''), box)));
}
document.addEventListener('change', (e) => { const k = e.target.dataset.set; if (k) { S.find[k] = +e.target.value; render(); } });

// ---------- 11. 화면 이동과 시작 ----------
const SCREENS = { m1, m2, r2, r5, h7, s1, s2, s3, s4, s5, s7, s9, c1, c3, h6, a1, a3 };
let route = 'home', depth = 0, homeY = 0;
// 이동: 'r2:1'처럼 뒤에 붙은 값은 화면에 넘길 내용
function go(to, replace) {
  const [id, arg] = to.split(':');
  if (id === 'r2' || id === 'r5') { if (arg) { S.day = +arg; S.budget.all = false; } }
  if (id === 's1' && arg) S.find = F0(arg);
  if (id === 's3' && arg) { if (V.sup !== +arg) V.agree = false; V.sup = +arg; }   // 다른 서포터를 보면 동의를 다시 받음
  if (id === 'h7') V.phase = phaseOf();
  if (id === 'h6' && route === 'home' && !V.place) V.big = null;
  if (location.hash === `#${id}` || (id === 'home' && !location.hash)) { render(); return; }
  if (replace) { history.replaceState(null, '', `#${id}`); navTo = true; onRoute(); } else { depth++; navTo = true; location.hash = id; }
}
let navTo = false, uaMove = false, enter = null;
// 휴대폰의 '밀어서 뒤로'처럼 브라우저가 이미 화면을 움직였다면 우리 효과는 생략 (지원하는 브라우저만)
window.addEventListener('popstate', (e) => { uaMove = !!e.hasUAVisualTransition; });
const TABS = ['home', 'r2', 's1', 'c1', 'm1'];       // 아래 탭바가 보이는 화면
// 아래 탭바의 선택 표시(연녹색 알약)를 따로 그려, 탭을 바꾸면 스프링으로 미끄러지게 함. 도중에 다른 탭을 누르면 지금 자리에서 방향을 바꿈
const tabsEl = $('.tabs'), tabInd = document.createElement('i');
tabInd.className = 'tab-ind'; tabInd.setAttribute('aria-hidden', 'true'); tabsEl.prepend(tabInd); tabsEl.classList.add('has-ind');
let tiX = null, tiRun = null, tiTo = null;
function placeTabInd(move) {
  const tab = tabsEl.querySelector('.tab[aria-current="page"]'), p = tab?.querySelector('.pill');
  if (!p || tabsEl.hidden) { tiRun?.stop(); tiRun = null; tiX = null; tabInd.hidden = true; return; }   // 탭바가 없는 화면: 다음에 보일 때 바로 제자리
  tabInd.hidden = false;
  const x = tab.offsetLeft + p.offsetLeft;            // 누를 때 작아지는 효과(transform)의 영향을 받지 않는 위치
  Object.assign(tabInd.style, { top: `${tab.offsetTop + p.offsetTop}px`, width: `${p.offsetWidth}px`, height: `${p.offsetHeight}px` });
  const put = (v) => { tiX = v; tabInd.style.transform = `translateX(${v}px)`; };
  if (!move || tiX === null || calm.matches) { tiRun?.stop(); tiRun = null; put(x); return; }
  if (tiRun ? tiTo === x : Math.abs(tiX - x) < .5) return;
  const v = tiRun ? tiRun.v : 0; tiRun?.stop(); tiTo = x;
  tiRun = spring({ x: tiX, to: x, v, zeta: 1, response: .35, step: put, done: () => { tiRun = null; } });
}
window.addEventListener('resize', () => placeTabInd(false));
// 아래 탭끼리 이동: 화면을 크게 밀지 않고(형제 화면), 탭 순서 방향으로 12px만 밀려 들어오며 나타남
function tabEnter(el, dir) {
  const hasFixed = (k) => getComputedStyle(k).position === 'fixed' || [...k.querySelectorAll('*')].some((d) => getComputedStyle(d).position === 'fixed');
  const kids = [...el.children].filter((k) => !hasFixed(k));   // 화면에 고정된 칸(아래 버튼 등)을 품은 칸은 밀지 않음(밀면 고정 위치가 틀어짐)
  const clear = () => { el.style.opacity = ''; kids.forEach((k) => { k.style.translate = ''; }); };
  const set = (q) => { el.style.opacity = Math.min(1, q * 1.6); kids.forEach((k) => { k.style.translate = `${(1 - q) * dir * 12}px 0`; }); };
  set(0);                                              // 첫 장면은 바로 그려 깜빡임 없음
  const r = spring({ x: 0, to: 1000, zeta: 1, response: .35, step: (x) => set(x / 1000), done: clear });   // spring은 0.5 안에 들면 멈추므로 0→1000
  return { cancel() { r.stop(); clear(); } };
}
function enterScreen(from, fwd) {                   // 들어가면 오른쪽에서, 돌아오면 왼쪽에서. 아래 탭끼리는 탭 순서 방향으로 살짝
  enter?.cancel(); enter = null;
  if (uaMove || from === route) { uaMove = false; return; }
  const peers = TABS.includes(from) && TABS.includes(route), el = $(route === 'home' ? '#home' : '#screen');
  if (peers && !calm.matches) { enter = tabEnter(el, Math.sign(TABS.indexOf(route) - TABS.indexOf(from))); return; }
  const x = calm.matches || peers ? 0 : fwd ? 28 : -28;
  enter = el.animate({ opacity: [x ? .3 : .4, 1], ...(x ? { transform: [`translateX(${x}px)`, 'none'] } : {}) }, { duration: x ? 320 : 180, easing: 'cubic-bezier(.32,.72,0,1)' });
}
function onRoute() {
  const id = location.hash.slice(1);
  const from = route, fwd = navTo;
  if (!navTo && depth > 0) depth--;                 // 뒤로 가기로 온 경우
  navTo = false;
  if (route === 'home') homeY = scrollY;
  if (route === 'h6' && id !== 'h6') { V.place = null; V.big = null; }
  route = id in SCREENS ? id : 'home';
  toast.classList.remove('show');
  render();
  scrollTo(0, route === 'home' ? homeY : 0);
  enterScreen(from, fwd);
  if (route !== 'home') $('#screen h1')?.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && !e.defaultPrevented && a.hash.length > 1 && a.hash !== location.hash) { depth++; navTo = true; } });
window.addEventListener('hashchange', onRoute);

function render() {
  // 다시 그린 뒤에도 키보드 위치가 같은 버튼에 남도록 기억
  const a = document.activeElement, sel = a?.dataset && (a.dataset.act ? `[data-act="${a.dataset.act}"]` : a.dataset.set ? `[data-set="${a.dataset.set}"]` : '');
  const home = route === 'home', was = $('#home').hidden, oldMarks = marks();
  $('#home').hidden = !home; $('#screen').hidden = home;
  $('#app').className = `app${route[0] === 'a' ? ' wide' : ''}`;
  applyTexts();
  renderHome();
  if (home) { if (was) track.scrollLeft = pos * track.clientWidth; $('#screen').innerHTML = ''; } else {
    const open = $('#screen details[open]');
    $('#screen').innerHTML = SCREENS[route]();
    if (open && $('#screen .hid')) $('#screen .hid').open = true;
  }
  const tabs = TABS.includes(route);
  $('.tabs').hidden = !tabs;
  $('#app').classList.toggle('notabs', !tabs);
  $('#app').classList.toggle('overtabs', route === 'r2' && !!$('#screen .sfoot'));   // 아래 고정 버튼을 탭바 위로 올림
  document.querySelectorAll('[data-tab]').forEach((x) => { if (x.dataset.tab === route) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  placeTabInd(true);
  if (sheet.open && sheetName) redrawSheet();
  popMarks(oldMarks);
  if (sel && !document.contains(a)) (sheet.open ? sheet : document).querySelector(sel)?.focus({ preventScroll: true });
  save();
}

// 시작: 일본어 문구 저장 → 빠른 메뉴 아이콘 → 지난번 언어 → 첫 화면
document.querySelectorAll('[data-ic]').forEach((x) => { x.innerHTML = ic(x.dataset.ic); });
saveJapanese();
let savedLang = null;
try { savedLang = localStorage.getItem('tomotabi-lang'); } catch (e) { /* 무시 */ }
route = location.hash.slice(1) in SCREENS ? location.hash.slice(1) : 'home';
if (savedLang === 'ko') applyLang('ko'); else render();
