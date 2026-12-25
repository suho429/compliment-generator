/**
 * 온기 (ONGI) — 100개 한국어 칭찬 데이터셋, 카드 테마, 한국어 호칭/조사 유틸리티
 * file:// 환경에서도 CORS 없이 동작하도록 네임스페이스 패턴(IIFE)으로 구성했습니다.
 */
(function (global) {
  'use strict';

  const TARGETS = [
    { id: 'self', label: '나 자신', emoji: '🪞', description: '오늘의 나에게' },
    { id: 'friend', label: '친구', emoji: '🤝', description: '소중한 친구에게' },
    { id: 'colleague', label: '동료', emoji: '💼', description: '함께 일하는 동료에게' }
  ];

  const MOODS = [
    { id: 'comfort', label: '따뜻한 위로', emoji: '🧡', accentLight: '#E07A5F', accentDark: '#EE8B72' },
    { id: 'cheer', label: '담백한 응원', emoji: '🌿', accentLight: '#2A9D8F', accentDark: '#45B8AA' },
    { id: 'humor', label: '재치 있는 유머', emoji: '🎈', accentLight: '#F4A261', accentDark: '#F6B27A' }
  ];

  const CARD_THEMES = [
    {
      id: 'warm-paper',
      label: 'Warm Paper',
      emoji: '📜',
      swatch: 'linear-gradient(135deg, #FFFDF9 0%, #F7EFE2 100%)',
      bgStart: '#FFFDF9',
      bgMid: '#FCF7EE',
      bgEnd: '#F5EBDC',
      border: '#E8DFD1',
      innerBorder: 'rgba(130, 102, 72, 0.14)',
      text: '#1E1E24',
      muted: '#6B6660',
      badgeBg: 'rgba(224, 122, 95, 0.12)',
      orbColor: 'rgba(244, 162, 97, 0.22)',
      isDark: false
    },
    {
      id: 'soft-peach',
      label: 'Soft Peach',
      emoji: '🍑',
      swatch: 'linear-gradient(135deg, #FFF3EB 0%, #FBD6C6 100%)',
      bgStart: '#FFF6F0',
      bgMid: '#FDE7DC',
      bgEnd: '#FAD5C5',
      border: '#F2CFC0',
      innerBorder: 'rgba(166, 78, 52, 0.16)',
      text: '#2B1D19',
      muted: '#7E5E55',
      badgeBg: 'rgba(224, 122, 95, 0.18)',
      orbColor: 'rgba(255, 168, 138, 0.34)',
      isDark: false
    },
    {
      id: 'calm-sage',
      label: 'Calm Sage',
      emoji: '🍃',
      swatch: 'linear-gradient(135deg, #EFF8F3 0%, #CEE6DA 100%)',
      bgStart: '#F2FAF5',
      bgMid: '#E2F1E8',
      bgEnd: '#CFE5D8',
      border: '#C4DDD0',
      innerBorder: 'rgba(42, 118, 98, 0.16)',
      text: '#1A2922',
      muted: '#4E6B5E',
      badgeBg: 'rgba(42, 157, 143, 0.16)',
      orbColor: 'rgba(104, 196, 173, 0.28)',
      isDark: false
    },
    {
      id: 'deep-night',
      label: 'Deep Night',
      emoji: '🌙',
      swatch: 'linear-gradient(135deg, #27293B 0%, #13141D 100%)',
      bgStart: '#26283A',
      bgMid: '#1C1E2B',
      bgEnd: '#13141C',
      border: '#34374D',
      innerBorder: 'rgba(244, 243, 239, 0.14)',
      text: '#F6F5F0',
      muted: '#A6A8BC',
      badgeBg: 'rgba(255, 255, 255, 0.1)',
      orbColor: 'rgba(238, 139, 114, 0.24)',
      isDark: true
    }
  ];

  /**
   * 총 100개의 서로 다른 고품질 한국어 칭찬 데이터셋
   * - 대상(3) × 분위기(3) = 9개 조합 (8개 조합 × 11개 + 나 자신·유머 12개 = 총 100개)
   * - 남녀노소 누구나 미소 지을 수 있는 따뜻하고 재치 있는 유머와 독특한 비유를 담았습니다.
   */
  const COMPLIMENTS = [
    // =========================================================================
    // 1. 나 자신 × 따뜻한 위로 (11)
    // =========================================================================
    { id: 'self-comfort-1', target: 'self', mood: 'comfort', emoji: '🕯️', text: '오늘 하루도 끝까지 버텨낸 것만으로 이미 충분히 잘하고 있어요.' },
    { id: 'self-comfort-2', target: 'self', mood: 'comfort', emoji: '🌬️', text: '잠시 멈춰 서서 숨을 고르는 것도 앞으로 나아가는 아주 멋진 방법이에요.' },
    { id: 'self-comfort-3', target: 'self', mood: 'comfort', emoji: '🪵', text: '완벽하지 않았던 순간들까지도 지금의 단단한 나를 만들어 준 소중한 흔적이에요.' },
    { id: 'self-comfort-4', target: 'self', mood: 'comfort', emoji: '🫂', text: '마음이 유난히 무거웠던 날에도 스스로를 포기하지 않아 정말 고마워요.' },
    { id: 'self-comfort-5', target: 'self', mood: 'comfort', emoji: '🐢', text: '남들보다 조금 천천히 가더라도 내 속도를 지켜내는 용기가 참 멋져요.' },
    { id: 'self-comfort-6', target: 'self', mood: 'comfort', emoji: '🌱', text: '오늘의 내가 조금 서툴렀다면, 그건 새로운 걸 배우느라 애썼다는 증거예요.' },
    { id: 'self-comfort-7', target: 'self', mood: 'comfort', emoji: '🫖', text: '갓 우려낸 따뜻한 차처럼, 오늘은 나에게도 다정한 쉼표를 선물해 주세요.' },
    { id: 'self-comfort-8', target: 'self', mood: 'comfort', emoji: '☁️', text: '구름이 잠시 해를 가려도 하늘이 사라지지 않듯, 나의 빛도 여전히 그대로예요.' },
    { id: 'self-comfort-9', target: 'self', mood: 'comfort', emoji: '🧸', text: '아무도 몰라준 작은 노력까지 나는 알고 있어요. 정말 수고 많았어요.' },
    { id: 'self-comfort-10', target: 'self', mood: 'comfort', emoji: '🌙', text: '흔들리는 날이 있다는 건 그만큼 열심히 살아가고 있다는 뜻이에요.' },
    { id: 'self-comfort-11', target: 'self', mood: 'comfort', emoji: '🌷', text: '꽃마다 피어나는 계절이 다르듯, 나의 계절도 가장 예쁜 때에 찾아올 거예요.' },

    // =========================================================================
    // 2. 나 자신 × 담백한 응원 (11)
    // =========================================================================
    { id: 'self-cheer-1', target: 'self', mood: 'cheer', emoji: '👣', text: '어제보다 단 한 걸음이라도 나아가려는 그 태도가 결국 큰 차이를 만들어요.' },
    { id: 'self-cheer-2', target: 'self', mood: 'cheer', emoji: '🧭', text: '흔들릴 때마다 다시 중심을 잡아온 경험을 믿어도 괜찮아요. 이번에도 해낼 거예요.' },
    { id: 'self-cheer-3', target: 'self', mood: 'cheer', emoji: '🧱', text: '작은 성취를 꾸준히 쌓아 올리는 힘, 그건 누구보다 내가 잘 가진 재능이에요.' },
    { id: 'self-cheer-4', target: 'self', mood: 'cheer', emoji: '💡', text: '지금 고민하고 있다는 건 더 나은 선택을 하고 싶다는 건강한 신호예요.' },
    { id: 'self-cheer-5', target: 'self', mood: 'cheer', emoji: '⏳', text: '조급해하지 않아도 돼요. 지금까지 쌓아 온 시간은 배신하지 않고 제 역할을 할 거예요.' },
    { id: 'self-cheer-6', target: 'self', mood: 'cheer', emoji: '☀️', text: '오늘 할 수 있는 만큼만 정성껏 해내면, 내일의 내가 분명 고마워할 거예요.' },
    { id: 'self-cheer-7', target: 'self', mood: 'cheer', emoji: '🪁', text: '바람이 불어야 연이 높이 뜨듯, 지금의 작은 도전이 나를 더 멀리 데려다줄 거예요.' },
    { id: 'self-cheer-8', target: 'self', mood: 'cheer', emoji: '📖', text: '나의 이야기는 아직 멋진 장들이 잔뜩 남아 있는 흥미진진한 책 같아요.' },
    { id: 'self-cheer-9', target: 'self', mood: 'cheer', emoji: '🌊', text: '잔잔한 물결이 바위를 다듬듯, 매일의 작은 습관이 나를 멋지게 빚고 있어요.' },
    { id: 'self-cheer-10', target: 'self', mood: 'cheer', emoji: '🎯', text: '완벽한 시작보다 용기 있는 시작이 훨씬 값져요. 이미 반은 해낸 셈이에요.' },
    { id: 'self-cheer-11', target: 'self', mood: 'cheer', emoji: '🌟', text: '어디에 있든 자기 몫을 정성껏 해내는 나는 생각보다 훨씬 단단한 사람이에요.' },

    // =========================================================================
    // 3. 나 자신 × 재치 있는 유머 (12) — 남녀노소 누구나 즐기는 유쾌한 칭찬
    // =========================================================================
    { id: 'self-humor-1', target: 'self', mood: 'humor', emoji: '🏅', text: '이 바쁜 세상에서 오늘도 제시간에 일어나 하루를 해낸 나, 솔직히 금메달감 아닌가요?' },
    { id: 'self-humor-2', target: 'self', mood: 'humor', emoji: '🔋', text: '기운이 5% 남았는데도 절전 모드로 끝까지 버티는 이 근성, 최우수 건전지상 수상감이에요.' },
    { id: 'self-humor-3', target: 'self', mood: 'humor', emoji: '🛋️', text: '이불 밖은 위험하다는 중력을 이겨내고 여기까지 온 나, 오늘의 우주 비행사로 임명합니다.' },
    { id: 'self-humor-4', target: 'self', mood: 'humor', emoji: '🍪', text: '갓 구운 쿠키처럼 겉은 바삭하고 속은 따뜻한 나, 오늘도 참 맛있는 하루를 구웠어요!' },
    { id: 'self-humor-5', target: 'self', mood: 'humor', emoji: '👏', text: '월요일을 이겨내고, 수요일 고비를 넘기고, 지금 여기 있는 나에게 박수 세 번 짝짝짝!' },
    { id: 'self-humor-6', target: 'self', mood: 'humor', emoji: '🎩', text: '평범한 하루도 은근슬쩍 근사하게 바꿔 놓는 걸 보니, 숨겨둔 마법 지팡이가 분명 있어요.' },
    { id: 'self-humor-7', target: 'self', mood: 'humor', emoji: '🌻', text: '거울아 거울아 세상에서 누가 제일 기특하니? 두말할 것도 없이 오늘의 바로 나예요!' },
    { id: 'self-humor-8', target: 'self', mood: 'humor', emoji: '🚲', text: '오르막길에서도 페달을 놓지 않는 이 끈기, 인생 자전거 대회 최우수 선수로 추천합니다.' },
    { id: 'self-humor-9', target: 'self', mood: 'humor', emoji: '🍰', text: '오늘의 내가 케이크라면 생크림도 듬뿍, 딸기도 듬뿍 올라간 특제 프리미엄 케이크예요.' },
    { id: 'self-humor-10', target: 'self', mood: 'humor', emoji: '🐝', text: '여기저기 바쁘게 움직이며 하루의 꿀을 모아 온 나, 오늘도 참 부지런하고 기특해요.' },
    { id: 'self-humor-11', target: 'self', mood: 'humor', emoji: '🎈', text: '중력을 거스르는 풍선처럼, 가끔은 가볍게 둥실 떠올라도 좋을 만큼 충분히 잘했어요.' },
    { id: 'self-humor-12', target: 'self', mood: 'humor', emoji: '🌈', text: '내 안의 장점만 모아 박물관을 열어도 입장권이 매진될 만큼 매력 넘치는 사람이에요.' },

    // =========================================================================
    // 4. 친구 × 따뜻한 위로 (11)
    // =========================================================================
    { id: 'friend-comfort-1', target: 'friend', mood: 'comfort', emoji: '🧡', text: '네가 얼마나 진심으로 애써왔는지 나는 다 알아. 오늘은 마음 놓고 쉬어도 괜찮아.' },
    { id: 'friend-comfort-2', target: 'friend', mood: 'comfort', emoji: '☂️', text: '괜찮지 않은 날엔 억지로 웃지 않아도 돼. 네 편은 언제나 여기 있으니까.' },
    { id: 'friend-comfort-3', target: 'friend', mood: 'comfort', emoji: '✨', text: '넌 스스로 생각하는 것보다 훨씬 따뜻하고, 주변 사람들에게 큰 힘이 되는 사람이야.' },
    { id: 'friend-comfort-4', target: 'friend', mood: 'comfort', emoji: '🍃', text: '요즘 마음이 조금 지쳤다면 잠깐 내려놓아도 돼. 네가 잘해왔다는 사실은 변하지 않아.' },
    { id: 'friend-comfort-5', target: 'friend', mood: 'comfort', emoji: '🌼', text: '네가 건네는 사소한 다정함 덕분에 내가 버틴 날이 정말 많아. 늘 고마워.' },
    { id: 'friend-comfort-6', target: 'friend', mood: 'comfort', emoji: '🚶', text: '지금 겪는 어려움도 결국 지나갈 거야. 그때까지 내가 옆에서 같이 걸어줄게.' },
    { id: 'friend-comfort-7', target: 'friend', mood: 'comfort', emoji: '🧣', text: '찬 바람이 부는 날 목도리처럼, 넌 곁에 있는 것만으로도 마음을 녹여주는 친구야.' },
    { id: 'friend-comfort-8', target: 'friend', mood: 'comfort', emoji: '🌙', text: '오늘 하루가 조금 버거웠다면, 내일은 네 마음에 부드러운 햇살이 가득 들길 바랄게.' },
    { id: 'friend-comfort-9', target: 'friend', mood: 'comfort', emoji: '🍵', text: '별다른 말을 하지 않아도 네 옆에 있으면 마음이 편안해져. 참 고마운 존재야.' },
    { id: 'friend-comfort-10', target: 'friend', mood: 'comfort', emoji: '🕊️', text: '네가 흘린 땀과 진심은 절대 헛되지 않아. 오늘은 그저 네 자신을 꼭 안아주길 바라.' },
    { id: 'friend-comfort-11', target: 'friend', mood: 'comfort', emoji: '🏡', text: '세상이 조금 시끄럽게 느껴질 땐 언제든 내게 쉬어가도 좋아. 넌 늘 소중한 친구니까.' },

    // =========================================================================
    // 5. 친구 × 담백한 응원 (11)
    // =========================================================================
    { id: 'friend-cheer-1', target: 'friend', mood: 'cheer', emoji: '🚀', text: '네가 선택한 길이라면 분명 잘 해낼 거야. 특유의 꾸준함과 센스를 나는 믿어.' },
    { id: 'friend-cheer-2', target: 'friend', mood: 'cheer', emoji: '🧩', text: '처음엔 막막해 보여도 결국 자기 방식으로 풀어내는 게 너의 가장 큰 장점이야.' },
    { id: 'friend-cheer-3', target: 'friend', mood: 'cheer', emoji: '🌻', text: '네가 가진 단단한 에너지가 곧 좋은 결과로 돌아올 거야. 진심으로 응원해.' },
    { id: 'friend-cheer-4', target: 'friend', mood: 'cheer', emoji: '🎵', text: '남 눈치 보지 말고 네 리듬대로 가도 충분히 멋져. 이번 도전도 잘 풀릴 거야.' },
    { id: 'friend-cheer-5', target: 'friend', mood: 'cheer', emoji: '🌟', text: '네가 진심을 담아 준비한 시간들이 꼭 빛을 발할 거야. 결과보다 네 과정이 이미 근사해.' },
    { id: 'friend-cheer-6', target: 'friend', mood: 'cheer', emoji: '💪', text: '언제나 묵묵히 자기 몫을 해내는 너를 보면 나도 덩달아 힘이 나. 오늘도 파이팅!' },
    { id: 'friend-cheer-7', target: 'friend', mood: 'cheer', emoji: '🎨', text: '너만의 시선과 색깔은 누구도 흉내 낼 수 없어. 그 특별함을 마음껏 펼쳐 봐!' },
    { id: 'friend-cheer-8', target: 'friend', mood: 'cheer', emoji: '⛵', text: '조금 돌아가더라도 결국 멋진 항구에 도착할 거라는 걸 알아. 네 항해를 응원해.' },
    { id: 'friend-cheer-9', target: 'friend', mood: 'cheer', emoji: '🍀', text: '행운이 누굴 찾아갈지 고민한다면, 성실하게 준비한 너부터 찾아갈 게 분명해.' },
    { id: 'friend-cheer-10', target: 'friend', mood: 'cheer', emoji: '🔥', text: '네가 눈을 반짝이며 좋아하는 일을 이야기할 때가 제일 멋져. 그 열정을 늘 응원해.' },
    { id: 'friend-cheer-11', target: 'friend', mood: 'cheer', emoji: '🌄', text: '지금까지 잘 걸어온 것처럼 앞으로의 길도 멋지게 열어갈 거야. 난 늘 네 편이야.' },

    // =========================================================================
    // 6. 친구 × 재치 있는 유머 (11) — 남녀노소 누구나 즐기는 유쾌한 칭찬
    // =========================================================================
    { id: 'friend-humor-1', target: 'friend', mood: 'humor', emoji: '🍊', text: '너랑 얘기하면 비타민 두 알 먹은 기분이야. 혹시 걸어 다니는 인간 귤인가요?' },
    { id: 'friend-humor-2', target: 'friend', mood: 'humor', emoji: '🏆', text: '센스, 의리, 유머까지 다 챙겼으면 반칙이지! 내 친구 명예의 전당 영구 등록 확정.' },
    { id: 'friend-humor-3', target: 'friend', mood: 'humor', emoji: '🎬', text: '네가 옆에 있으면 평범한 하루도 갑자기 명작 코미디 영화처럼 재밌어져. 진짜 재능이야.' },
    { id: 'friend-humor-4', target: 'friend', mood: 'humor', emoji: '🎟️', text: '행운권 추첨은 아직 안 됐지만, 너를 친구로 둔 시점에서 이미 인생 1등 당첨된 셈이야.' },
    { id: 'friend-humor-5', target: 'friend', mood: 'humor', emoji: '📻', text: '고민 상담 라디오를 열어도 청취율 1위일 텐데, 나한테만 무료로 열어줘서 늘 감사해.' },
    { id: 'friend-humor-6', target: 'friend', mood: 'humor', emoji: '💯', text: '가끔 엉뚱할 때도 있지만 그 매력까지 포함해서 10점 만점에 12점짜리 친구야.' },
    { id: 'friend-humor-7', target: 'friend', mood: 'humor', emoji: '🍿', text: '네 이야기를 들을 땐 팝콘이 따로 필요 없어. 세상에서 제일 재미있는 이야기꾼이거든!' },
    { id: 'friend-humor-8', target: 'friend', mood: 'humor', emoji: '☀️', text: '일기예보에 비가 온다고 해도 너랑 만나는 날은 왠지 마음만은 맑음 주의보야.' },
    { id: 'friend-humor-9', target: 'friend', mood: 'humor', emoji: '🧁', text: '다정함에 재치 한 스푼, 웃음 두 스푼 넣어서 빚은 한정판 친구! 아껴 쓰고 싶을 정도야.' },
    { id: 'friend-humor-10', target: 'friend', mood: 'humor', emoji: '🧭', text: '길 잃은 기분도 너랑 웃고 나면 금세 방향을 찾아. 넌 내 기분 전용 나침반이야.' },
    { id: 'friend-humor-11', target: 'friend', mood: 'humor', emoji: '🎪', text: '너의 웃음소리는 주변 사람들까지 전염시키는 마법이 있어. 국가 지정 웃음 보물로 추천할게!' },

    // =========================================================================
    // 7. 동료 × 따뜻한 위로 (11)
    // =========================================================================
    { id: 'colleague-comfort-1', target: 'colleague', mood: 'comfort', emoji: '🤝', text: '보이지 않는 곳까지 꼼꼼히 챙겨주신 덕분에 팀 전체가 한결 편안하게 일할 수 있었어요.' },
    { id: 'colleague-comfort-2', target: 'colleague', mood: 'comfort', emoji: '⚓', text: '유난히 바쁘고 변수 많았던 하루였는데, 끝까지 차분하게 중심을 잡아주셔서 정말 감사해요.' },
    { id: 'colleague-comfort-3', target: 'colleague', mood: 'comfort', emoji: '🌿', text: '결과만큼이나 과정에서 보여주신 성실함과 배려가 주변 사람들에게 큰 울림을 주고 있어요.' },
    { id: 'colleague-comfort-4', target: 'colleague', mood: 'comfort', emoji: '☕', text: '혼자 너무 많은 부담을 짊어지지 않으셨으면 좋겠어요. 이미 충분히 훌륭하게 해내고 계세요.' },
    { id: 'colleague-comfort-5', target: 'colleague', mood: 'comfort', emoji: '🌤️', text: '힘든 일정 속에서도 다정한 말투를 잃지 않아 주셔서 함께 일하는 시간이 늘 든든합니다.' },
    { id: 'colleague-comfort-6', target: 'colleague', mood: 'comfort', emoji: '💎', text: '오늘 처리하신 일들이 당장 다 드러나지 않아도, 그 꼼꼼함은 분명 팀의 가장 큰 자산이에요.' },
    { id: 'colleague-comfort-7', target: 'colleague', mood: 'comfort', emoji: '🕯️', text: '어려운 상황에서도 먼저 상대방을 배려해 주시는 마음 덕분에 일터가 훨씬 따뜻해집니다.' },
    { id: 'colleague-comfort-8', target: 'colleague', mood: 'comfort', emoji: '🌳', text: '큰 나무가 그늘을 만들어 주듯, 묵묵히 자리를 지켜주시는 것만으로 큰 의지가 됩니다.' },
    { id: 'colleague-comfort-9', target: 'colleague', mood: 'comfort', emoji: '💐', text: '오늘 하루 정말 애쓰셨어요. 퇴근 후에는 일 걱정을 잠시 내려놓고 포근한 저녁 보내시길 바라요.' },
    { id: 'colleague-comfort-10', target: 'colleague', mood: 'comfort', emoji: '📝', text: '작은 디테일까지 놓치지 않으려 기울이신 정성을 저희 모두 잘 알고 감사하게 생각해요.' },
    { id: 'colleague-comfort-11', target: 'colleague', mood: 'comfort', emoji: '🌈', text: '바쁜 하루를 함께 건너와 주셔서 고맙습니다. 덕분에 혼자가 아니라는 든든함을 느껴요.' },

    // =========================================================================
    // 8. 동료 × 담백한 응원 (11)
    // =========================================================================
    { id: 'colleague-cheer-1', target: 'colleague', mood: 'cheer', emoji: '📌', text: '문제를 명확하게 정리해 주시는 감각 덕분에 회의가 늘 생산적으로 흐릅니다. 정말 멋져요.' },
    { id: 'colleague-cheer-2', target: 'colleague', mood: 'cheer', emoji: '⚡', text: '새로운 과제 앞에서도 주저하지 않고 핵심을 짚어내는 실행력이 늘 인상적이에요.' },
    { id: 'colleague-cheer-3', target: 'colleague', mood: 'cheer', emoji: '💬', text: '함께 협업할 때마다 커뮤니케이션이 명쾌해서 일의 완성도가 한 단계 높아지는 걸 느껴요.' },
    { id: 'colleague-cheer-4', target: 'colleague', mood: 'cheer', emoji: '🔭', text: '디테일을 놓치지 않으면서도 전체 흐름을 보는 시야가 정말 탁월하세요. 이번 일도 응원합니다.' },
    { id: 'colleague-cheer-5', target: 'colleague', mood: 'cheer', emoji: '🛡️', text: '맡은 일을 끝까지 책임감 있게 마무리해 주셔서 믿고 의지할 수 있는 최고의 동료예요.' },
    { id: 'colleague-cheer-6', target: 'colleague', mood: 'cheer', emoji: '📐', text: '차분하지만 단단한 성실함이 팀에 아주 좋은 기준을 만들어 주고 있어요.' },
    { id: 'colleague-cheer-7', target: 'colleague', mood: 'cheer', emoji: '🌱', text: '새로운 아이디어를 열린 마음으로 들어주시고 발전시켜 주시는 모습이 늘 귀감이 됩니다.' },
    { id: 'colleague-cheer-8', target: 'colleague', mood: 'cheer', emoji: '🎼', text: '서로 다른 의견들을 조화롭게 엮어내는 솜씨가 훌륭한 지휘자 같아요. 늘 응원합니다!' },
    { id: 'colleague-cheer-9', target: 'colleague', mood: 'cheer', emoji: '🚀', text: '꾸준히 더 나은 방법을 고민하시는 태도가 팀 전체에 긍정적인 활력을 불어넣고 있어요.' },
    { id: 'colleague-cheer-10', target: 'colleague', mood: 'cheer', emoji: '🌟', text: '어려운 일도 차근차근 풀어내시는 모습을 보며 저도 많이 배우고 있습니다. 정말 멋지세요.' },
    { id: 'colleague-cheer-11', target: 'colleague', mood: 'cheer', emoji: '🏁', text: '정성 들여 준비하신 만큼 분명 만족스러운 결실로 이어질 거예요. 끝까지 함께 응원할게요.' },

    // =========================================================================
    // 9. 동료 × 재치 있는 유머 (11) — 남녀노소 누구나 즐기는 유쾌한 칭찬
    // =========================================================================
    { id: 'colleague-humor-1', target: 'colleague', mood: 'humor', emoji: '🪄', text: '일 처리 속도와 완성도가 동시에 이 정도라니, 혹시 손에 작은 마법 지팡이 숨기신 거 아니죠?' },
    { id: 'colleague-humor-2', target: 'colleague', mood: 'humor', emoji: '🛠️', text: '막막하던 문제도 한 번 손대시면 마법처럼 풀리네요. 오늘의 공식 해결사로 임명합니다!' },
    { id: 'colleague-humor-3', target: 'colleague', mood: 'humor', emoji: '🎁', text: '같이 일하면 하루가 훨씬 가벼워지는 신비한 능력자! 우리 팀의 최고의 복지는 바로 당신이에요.' },
    { id: 'colleague-humor-4', target: 'colleague', mood: 'humor', emoji: '☕', text: '모닝커피보다 정신이 번쩍 드는 명쾌한 의견, 덕분에 오늘도 업무 효율이 200% 올라갔어요.' },
    { id: 'colleague-humor-5', target: 'colleague', mood: 'humor', emoji: '🌬️', text: '센스 있는 한마디로 회의실 공기를 환기하는 능력, 진짜 어디서도 못 사는 고급 기술이에요.' },
    { id: 'colleague-humor-6', target: 'colleague', mood: 'humor', emoji: '😄', text: '일도 잘하는데 유머 감각까지 갖추시면 반칙이죠! 다음 프로젝트에서도 꼭 같은 팀으로 만나요.' },
    { id: 'colleague-humor-7', target: 'colleague', mood: 'humor', emoji: '🧩', text: '복잡한 퍼즐도 뚝딱 맞춰버리는 솜씨를 보니, 전생에 분명 전설의 장인이셨을 거예요.' },
    { id: 'colleague-humor-8', target: 'colleague', mood: 'humor', emoji: '💡', text: '아이디어가 샘솟는 속도가 거의 분수대 수준이세요! 덕분에 회의 시간이 지루할 틈이 없어요.' },
    { id: 'colleague-humor-9', target: 'colleague', mood: 'humor', emoji: '🦸', text: '위기의 순간마다 척척 나타나 해결해 주시니, 망토만 없을 뿐 우리 팀의 숨은 히어로세요!' },
    { id: 'colleague-humor-10', target: 'colleague', mood: 'humor', emoji: '🍀', text: '함께 일할 동료 운을 올해 다 써버린 것 같아요. 그만큼 든든하고 유쾌한 파트너세요.' },
    { id: 'colleague-humor-11', target: 'colleague', mood: 'humor', emoji: '🎉', text: '성실함과 유쾌함을 동시에 챙긴 완벽한 조합! 우리 팀 칭찬 도장이 있다면 열 개 찍어드리고 싶어요.' }
  ];

  /**
   * 한글 마지막 글자의 받침(종성) 유무를 판별합니다.
   * 한글 음절 범위(U+AC00 ~ U+D7A3)가 아닌 경우 null을 반환합니다.
   */
  function hasKoreanBatchim(text) {
    if (!text) return null;
    const trimmed = text.trim();
    if (!trimmed) return null;
    const lastCharCode = trimmed.charCodeAt(trimmed.length - 1);
    if (lastCharCode < 0xac00 || lastCharCode > 0xd7a3) {
      return null;
    }
    return (lastCharCode - 0xac00) % 28 !== 0;
  }

  /**
   * 대상과 이름에 맞춰 자연스러운 한국어 호칭을 생성합니다.
   */
  function formatRecipientGreeting(rawName, targetId) {
    const clean = (rawName || '').trim().replace(/\s+/g, ' ');
    if (!clean) return '';

    if (targetId === 'colleague') {
      return clean.endsWith('님') ? `${clean},` : `${clean} 님,`;
    }

    const batchim = hasKoreanBatchim(clean);
    if (batchim === true) {
      return `${clean}아,`;
    }
    if (batchim === false) {
      return `${clean}야,`;
    }
    return `${clean},`;
  }

  /**
   * 칭찬 항목과 입력된 이름을 조합해 표시·복사·카드 렌더링에 사용할 텍스트를 반환합니다.
   */
  function formatCompliment(item, rawName) {
    const greeting = formatRecipientGreeting(rawName, item.target);
    const fullText = greeting ? `${greeting} ${item.text}` : item.text;
    return {
      greeting: greeting,
      body: item.text,
      fullText: fullText,
      emoji: item.emoji || '✨'
    };
  }

  function getTargetById(id) {
    return TARGETS.find(function (t) { return t.id === id; }) || TARGETS[0];
  }

  function getMoodById(id) {
    return MOODS.find(function (m) { return m.id === id; }) || MOODS[0];
  }

  function getCardThemeById(id) {
    return CARD_THEMES.find(function (t) { return t.id === id; }) || CARD_THEMES[0];
  }

  global.ComplimentApp = global.ComplimentApp || {};
  global.ComplimentApp.Data = {
    TARGETS: TARGETS,
    MOODS: MOODS,
    CARD_THEMES: CARD_THEMES,
    COMPLIMENTS: COMPLIMENTS,
    hasKoreanBatchim: hasKoreanBatchim,
    formatRecipientGreeting: formatRecipientGreeting,
    formatCompliment: formatCompliment,
    getTargetById: getTargetById,
    getMoodById: getMoodById,
    getCardThemeById: getCardThemeById
  };
})(window);
