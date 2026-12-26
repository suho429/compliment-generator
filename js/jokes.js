/**
 * 온기 (ONGI) — 온 가족이 함께 즐길 수 있는 100개의 서로 다른 한국어 농담 데이터셋
 * - 도입부(setup) + 반전 대사(punchline) 구조와 단문 재치 농담을 조화롭게 구성했습니다.
 * - file:// 환경에서도 CORS 없이 동작하도록 네임스페이스 패턴(IIFE)을 사용합니다.
 */
(function (global) {
  'use strict';

  const JOKES = [
    // =========================================================================
    // 1. 도입부 + 반전 대사 (넌센스 & 말장난 80개)
    // =========================================================================
    { id: 'joke-1', emoji: '🍏', setup: '사과가 웃으면 무엇이 될까요?', punchline: '풋사과!' },
    { id: 'joke-2', emoji: '🍌', setup: '바나나가 웃으면 무엇이 될까요?', punchline: '바나나킥!' },
    { id: 'joke-3', emoji: '🍓', setup: '딸기가 직장을 잃으면 무엇이 될까요?', punchline: '딸기시럽(실업)!' },
    { id: 'joke-4', emoji: '👑', setup: '왕이 넘어지면 어떻게 될까요?', punchline: '킹콩!' },
    { id: 'joke-5', emoji: '🐮', setup: '소가 웃는 소리를 세 글자로 하면?', punchline: '우하하!' },
    { id: 'joke-6', emoji: '🥛', setup: '우유가 넘어지면서 하는 말은?', punchline: '아야(우유 → 아야)!' },
    { id: 'joke-7', emoji: '🚌', setup: '세상에서 가장 빠른 버스는?', punchline: '콜럼버스!' },
    { id: 'joke-8', emoji: '🌊', setup: '세상에서 가장 뜨거운 바다는?', punchline: '열받아(열바다)!' },
    { id: 'joke-9', emoji: '❄️', setup: '세상에서 가장 추운 바다는?', punchline: '썰렁해!' },
    { id: 'joke-10', emoji: '🐕', setup: '개가 사람을 가르치면 무엇이라고 할까요?', punchline: '개인지도!' },

    { id: 'joke-11', emoji: '🦆', setup: '오리가 얼면 무엇이 될까요?', punchline: '언덕(언 duck)!' },
    { id: 'joke-12', emoji: '🐟', setup: '물고기가 가장 싫어하는 나라는?', punchline: '칠레(회 칠래)!' },
    { id: 'joke-13', emoji: '🍞', setup: '빵이 시골로 이사 가면 무엇이 될까요?', punchline: '소보로(소 보러)!' },
    { id: 'joke-14', emoji: '💎', setup: '아몬드가 죽으면 무엇이 될까요?', punchline: '다이아몬드!' },
    { id: 'joke-15', emoji: '🧂', setup: '소금의 유통기한은 언제까지일까요?', punchline: '천일염(천 일)!' },
    { id: 'joke-16', emoji: '⭕', setup: '세상에서 가장 억울한 도형은?', punchline: '원통!' },
    { id: 'joke-17', emoji: '🦒', setup: '기린이 목이 긴 이유는 무엇일까요?', punchline: '머리가 몸에서 멀리 떨어져 있어서!' },
    { id: 'joke-18', emoji: '🐻', setup: '곰이 사과를 어떻게 먹을까요?', punchline: '베어(Bear) 먹어요!' },
    { id: 'joke-19', emoji: '🦁', setup: '사자가 국을 끓이면 무슨 국일까요?', punchline: '동물의 왕국!' },
    { id: 'joke-20', emoji: '🐘', setup: '코끼리 두 마리가 싸우다가 코가 빠지면?', punchline: '끼리끼리!' },

    { id: 'joke-21', emoji: '🚕', setup: '택시 운전사가 가장 싫어하는 동물은?', punchline: '타조(타줘)!' },
    { id: 'joke-22', emoji: '🎹', setup: '피아노를 집어 던지면 어떻게 될까요?', punchline: '어떻게 피아노(피하노)!' },
    { id: 'joke-23', emoji: '📞', setup: '전화로 세운 건물은 무엇일까요?', punchline: '콜로세움!' },
    { id: 'joke-24', emoji: '👟', setup: '신발이 화가 나면 무엇이 될까요?', punchline: '신발끈!' },
    { id: 'joke-25', emoji: '🍊', setup: '오렌지가 오래되면 무엇이 될까요?', punchline: '오렌지(오랜지)!' },
    { id: 'joke-26', emoji: '🥔', setup: '세상에서 가장 감동적인 채소는?', punchline: '감자(감동하는 자)!' },
    { id: 'joke-27', emoji: '🥕', setup: '토끼가 가장 좋아하는 대답은?', punchline: '당근이지!' },
    { id: 'joke-28', emoji: '🍜', setup: '세상에서 가장 슬픈 면 요리는?', punchline: '울면!' },
    { id: 'joke-29', emoji: '🥟', setup: '만두가 길을 잃으면 무엇이 될까요?', punchline: '고향만두!' },
    { id: 'joke-30', emoji: '🧊', setup: '얼음이 죽으면 무엇이 될까요?', punchline: '다이빙(Die 빙)!' },

    { id: 'joke-31', emoji: '🐔', setup: '닭이 좁은 곳에 들어가면 하는 말은?', punchline: '꼬끼오(꼭 끼어)!' },
    { id: 'joke-32', emoji: '🐷', setup: '돼지가 방귀를 뀌면 무엇이라고 할까요?', punchline: '돈가스!' },
    { id: 'joke-33', emoji: '🐱', setup: '고양이가 지옥에 가면 무엇이 될까요?', punchline: '헬로키티(Hell로 키티)!' },
    { id: 'joke-34', emoji: '🐸', setup: '개구리가 가장 좋아하는 반찬은?', punchline: '폴짝볶음!' },
    { id: 'joke-35', emoji: '🐧', setup: '펭귄이 다니는 중학교 이름은?', punchline: '냉방중!' },
    { id: 'joke-36', emoji: '🦕', setup: '공룡이 감기에 걸리면 하는 소리는?', punchline: '티라노사우르스... 에취라노!' },
    { id: 'joke-37', emoji: '🌟', setup: '별 중에 가장 슬픈 별은 무엇일까요?', punchline: '이별!' },
    { id: 'joke-38', emoji: '🌙', setup: '달이 가장 좋아하는 음식은?', punchline: '달걀!' },
    { id: 'joke-39', emoji: '☀️', setup: '해가 우는 모습을 세 글자로 하면?', punchline: '해운대!' },
    { id: 'joke-40', emoji: '🌧️', setup: '비가 자기소개를 하면 무엇이라고 할까요?', punchline: '나비야!' },

    { id: 'joke-41', emoji: '🚲', setup: '자전거를 못 타는 사람을 무엇이라고 할까요?', punchline: '모타(못 타) 사이클!' },
    { id: 'joke-42', emoji: '✈️', setup: '비행기가 하늘 높이 올라가며 하는 인사는?', punchline: '하이(High)!' },
    { id: 'joke-43', emoji: '🚂', setup: '기차가 서는 곳은 기차역, 그럼 방학 끝난 날 학생들이 멈춰 서는 곳은?', punchline: '방학숙제 앞!' },
    { id: 'joke-44', emoji: '📚', setup: '세상에서 가장 가볍고 마음이 편해지는 책은?', punchline: '공책!' },
    { id: 'joke-45', emoji: '✏️', setup: '연필이 지우개에게 가장 많이 하는 말은?', punchline: '미안해, 내가 또 틀렸어!' },
    { id: 'joke-46', emoji: '⏰', setup: '알람 시계가 가장 억울해하는 이유는?', punchline: '매일 아침 깨워주는데 맨날 얻어맞아서!' },
    { id: 'joke-47', emoji: '🪞', setup: '거울이 절대 거짓말을 못 하는 이유는?', punchline: '있는 그대로 반사만 해서!' },
    { id: 'joke-48', emoji: '☂️', setup: '우산이 비 오는 날만 기다리는 이유는?', punchline: '그날이 바로 자기 무대라서!' },
    { id: 'joke-49', emoji: '🧦', setup: '양말 한 짝이 항상 사라지는 이유는?', punchline: '세탁기 속에서 비밀 여행을 떠나서!' },
    { id: 'joke-50', emoji: '🦷', setup: '치과 의사가 가장 싫어하는 노래는?', punchline: '이(齒)별 노래!' },

    { id: 'joke-51', emoji: '🍕', setup: '피자가 구겨지면 무엇이 될까요?', punchline: '피자(펴자)!' },
    { id: 'joke-52', emoji: '🍔', setup: '햄버거가 가장 좋아하는 색깔은?', punchline: '버건디!' },
    { id: 'joke-53', emoji: '🍣', setup: '초밥이 달리기 시합을 하면 누가 이길까요?', punchline: '광어(빛보다 빨라서)!' },
    { id: 'joke-54', emoji: '🍉', setup: '수박 한 통에 만 원이면, 두 통은 얼마일까요?', punchline: '두통약 값 말고... 그냥 이만 원!' },
    { id: 'joke-55', emoji: '🌽', setup: '옥수수가 시험을 보면 몇 점을 맞을까요?', punchline: '알알이 백 점!' },
    { id: 'joke-56', emoji: '🧅', setup: '양파를 까면 눈물이 나는 진짜 이유는?', punchline: '양파도 옷 벗기기 부끄러워서!' },
    { id: 'joke-57', emoji: '🥒', setup: '오이가 무를 때리면 무엇이라고 할까요?', punchline: '오이무침!' },
    { id: 'joke-58', emoji: '🍆', setup: '가지가 집을 나가면서 남긴 말은?', punchline: '나 가지(갈게)!' },
    { id: 'joke-59', emoji: '🍄', setup: '버섯이 모자를 절대 안 벗는 이유는?', punchline: '그게 자기 머리라서!' },
    { id: 'joke-60', emoji: '🍯', setup: '꿀벌이 가장 좋아하는 드라마는?', punchline: '꿀잼 드라마!' },

    { id: 'joke-61', emoji: '🎸', setup: '기타가 가장 많이 하는 말은?', punchline: '그 밖의 기타 등등!' },
    { id: 'joke-62', emoji: '🥁', setup: '북이 화가 나면 어떻게 될까요?', punchline: '둥둥(동동) 굴러요!' },
    { id: 'joke-63', emoji: '🎤', setup: '마이크가 노래방에서 제일 바쁜 이유는?', punchline: '모든 사람의 속마음을 들어줘야 해서!' },
    { id: 'joke-64', emoji: '⚽', setup: '축구공이 가장 싫어하는 사람은?', punchline: '자기만 보면 발로 차는 사람!' },
    { id: 'joke-65', emoji: '🏀', setup: '농구 선수가 여름에 시원한 이유는?', punchline: '팬(Fan)이 많아서!' },
    { id: 'joke-66', emoji: '🏔️', setup: '산이 다른 산에게 인사할 때 하는 말은?', punchline: '안녕, 산뜻한 하루 보내!' },
    { id: 'joke-67', emoji: '🌳', setup: '나무가 가장 싫어하는 계절은?', punchline: '낙엽 떨어지는 가을... 옷을 다 벗겨서!' },
    { id: 'joke-68', emoji: '🌸', setup: '벚꽃이 봄에만 잠깐 피는 이유는?', punchline: '너무 예뻐서 한정판으로만 공개해서!' },
    { id: 'joke-69', emoji: '🌵', setup: '선인장이 포옹을 잘 못 하는 이유는?', punchline: '마음은 따뜻한데 성격이 조금 뾰족해서!' },
    { id: 'joke-70', emoji: '🌻', setup: '해바라기가 목 운동을 따로 안 해도 되는 이유는?', punchline: '매일 해를 따라 스트레칭해서!' },

    { id: 'joke-71', emoji: '🐢', setup: '거북이가 집을 늘 등 뒤에 메고 다니는 이유는?', punchline: '이사 비용을 아끼려고!' },
    { id: 'joke-72', emoji: '🐌', setup: '달팽이가 경주에서 1등 하려고 한 일은?', punchline: '집을 내려놓고 가볍게 뛰었어요!' },
    { id: 'joke-73', emoji: '🦉', setup: '부엉이가 밤에 잠을 안 자는 이유는?', punchline: '밤하늘 별을 세다가 날이 새서!' },
    { id: 'joke-74', emoji: '🐪', setup: '낙타가 사막에서 길을 잃지 않는 이유는?', punchline: '등에 튼튼한 물통을 두 개나 챙겨서!' },
    { id: 'joke-75', emoji: '🦘', setup: '캥거루가 주머니를 꼭 가지고 다니는 이유는?', punchline: '가방 들고 다니기 귀찮아서!' },
    { id: 'joke-76', emoji: '🐙', setup: '문어가 팔이 여덟 개인데도 지각하는 이유는?', punchline: '신발 여덟 짝을 다 신어야 해서!' },
    { id: 'joke-77', emoji: '🐳', setup: '고래가 물을 뿜는 이유는 무엇일까요?', punchline: '바닷물이 너무 짜서 퉤 하고 뱉는 거예요!' },
    { id: 'joke-78', emoji: '🐝', setup: '벌이 꽃에게 다가가며 하는 인사는?', punchline: '붕~ 잘 지냈어?' },
    { id: 'joke-79', emoji: '🦋', setup: '나비가 애벌레 시절 사진을 숨기는 이유는?', punchline: '지금이 훨씬 멋지다고 자랑하고 싶어서!' },
    { id: 'joke-80', emoji: '🐼', setup: '판다가 흑백 사진처럼 보이는 이유는?', punchline: '컬러 잉크가 다 떨어지기 전에 태어나서!' },

    // =========================================================================
    // 2. 도입부 없이 바로 웃는 단문 재치 농담 (20개)
    // =========================================================================
    { id: 'joke-81', emoji: '☕', setup: '오늘 아침 커피를 마셨더니 눈이 번쩍 떠졌습니다. 알고 보니 어젯밤에 안 끄고 잔 스탠드 불빛이었네요.', punchline: '' },
    { id: 'joke-82', emoji: '📅', setup: '월요일과 금요일 사이의 거리는 멀지만, 금요일과 월요일 사이의 거리는 눈 깜짝할 사이입니다.', punchline: '' },
    { id: 'joke-83', emoji: '🍫', setup: '초콜릿은 콩으로 만들고, 콩은 채소니까 초콜릿은 사실 달콤한 샐러드입니다.', punchline: '' },
    { id: 'joke-84', emoji: '🛌', setup: '세상에서 가장 강한 자석은 지구의 남극도 북극도 아닌, 아침 7시의 내 이불입니다.', punchline: '' },
    { id: 'joke-85', emoji: '📱', setup: '휴대폰을 손에 들고 한참 동안 휴대폰을 찾아다닌 적 있다면, 당신은 이미 프로 건망증 협회 명예회원입니다.', punchline: '' },
    { id: 'joke-86', emoji: '🍜', setup: '라면을 끓일 때 물 양을 정확히 맞추는 능력은 사실 요리계의 숨은 초능력입니다.', punchline: '' },
    { id: 'joke-87', emoji: '🧹', setup: '청소를 시작하면 꼭 옛날 앨범을 발견하게 되고, 결국 청소는 내일로 미뤄집니다.', punchline: '' },
    { id: 'joke-88', emoji: '🎒', setup: '여행 가방을 쌀 때는 늘 필요한 것의 두 배를 넣지만, 막상 도착하면 꼭 하나가 빠져 있습니다.', punchline: '' },
    { id: 'joke-89', emoji: '🍰', setup: '케이크를 자를 때 가장 작은 조각을 고르는 사람은 사실 두 번째 조각을 노리는 전략가입니다.', punchline: '' },
    { id: 'joke-90', emoji: '🛒', setup: '마트에 우유 하나만 사러 갔다가 양손 가득 장바구니를 들고 나오는 건 전 세계 공통의 마법입니다.', punchline: '' },

    { id: 'joke-91', emoji: '🎧', setup: '이어폰 줄을 아무리 예쁘게 감아 주머니에 넣어도, 꺼낼 때는 언제나 현대 미술 작품이 되어 있습니다.', punchline: '' },
    { id: 'joke-92', emoji: '🌤️', setup: '우산을 챙긴 날에는 해가 쨍쨍하고, 우산을 놓고 나온 날에는 어김없이 소나기가 내립니다.', punchline: '' },
    { id: 'joke-93', emoji: '📺', setup: '리모컨은 항상 내가 앉아 있는 자리에서 딱 손가락 한 마디 모자란 거리에 놓여 있습니다.', punchline: '' },
    { id: 'joke-94', emoji: '🍪', setup: '과자 봉지를 열 때 "딱 세 개만 먹어야지"라는 다짐은 인류 역사상 가장 짧게 지켜지는 약속입니다.', punchline: '' },
    { id: 'joke-95', emoji: '🪑', setup: '의자에 걸어둔 옷들이 어느새 작은 산을 이루었다면, 그 의자는 이미 옷장으로 전직한 것입니다.', punchline: '' },
    { id: 'joke-96', emoji: '📷', setup: '가족사진을 찍을 때 하나 둘 셋을 외치면, 꼭 한 명은 눈을 감고 한 명은 다른 곳을 봅니다.', punchline: '' },
    { id: 'joke-97', emoji: '💤', setup: '낮에는 그렇게 졸리던 눈이, 막상 밤에 불을 끄고 누우면 갑자기 초롱초롱해집니다.', punchline: '' },
    { id: 'joke-98', emoji: '🧊', setup: '냉장고 문을 열었다 닫았다 세 번 반복한다고 없던 간식이 생기진 않지만, 그래도 혹시 몰라 한 번 더 열어봅니다.', punchline: '' },
    { id: 'joke-99', emoji: '👟', setup: '새 신발을 신고 나간 날에는 신기하게도 길 위의 모든 물웅덩이가 나를 향해 모여듭니다.', punchline: '' },
    { id: 'joke-100', emoji: '😄', setup: '웃으면 복이 온다고 하니, 지금 이 문장을 읽으며 피식 웃은 당신에게 오늘 작은 행운이 배달될 예정입니다!', punchline: '' }
  ];

  global.ComplimentApp = global.ComplimentApp || {};
  global.ComplimentApp.Jokes = JOKES;
})(window);
