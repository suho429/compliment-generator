/**
 * 온기 (ONGI) — HTML5 Canvas API 기반 고해상도(2x) 칭찬 카드 PNG 렌더러
 * 멀티스톱 그라데이션, 은은한 빛 번짐(오브), 이모지 메달리온, 스파클 장식을 포함해 1200×1500px PNG로 출력합니다.
 */
(function (global) {
  'use strict';

  const LOGICAL_WIDTH = 600;
  const LOGICAL_HEIGHT = 750;
  const SCALE = 2; // 고해상도(1200 x 1500px)

  function drawRoundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  /**
   * 4각 별(스파클) 장식 그리기
   */
  function drawSparkle(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.quadraticCurveTo(cx, cy, cx + size, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + size);
    ctx.quadraticCurveTo(cx, cy, cx - size, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /**
   * 한글 어절 단위(keep-all 스타일) 줄바꿈 계산
   */
  function wrapKoreanText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i += 1) {
      const word = words[i];
      const testLine = currentLine ? `${currentLine} ${word}` : word;

      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = '';
        }

        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (let j = 0; j < word.length; j += 1) {
            const candidate = chunk + word[j];
            if (ctx.measureText(candidate).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = word[j];
            } else {
              chunk = candidate;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = word;
        }
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  function formatDateString(date) {
    const d = date || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}.${m}.${day}`;
  }

  /**
   * 칭찬 카드 데이터를 Canvas에 그리고 PNG 파일로 다운로드합니다.
   */
  async function downloadPostcardPng(options) {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (e) {
        // 폴백 폰트로 진행
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = LOGICAL_WIDTH * SCALE;
    canvas.height = LOGICAL_HEIGHT * SCALE;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D 컨텍스트를 초기화할 수 없습니다.');
    }

    ctx.scale(SCALE, SCALE);

    const theme = options.cardTheme;
    const mood = options.mood;
    const accentColor = theme.isDark ? mood.accentDark : mood.accentLight;
    const dateStr = formatDateString(new Date());

    // 1. 멀티스톱 배경 그라데이션
    const bgGradient = ctx.createLinearGradient(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    bgGradient.addColorStop(0, theme.bgStart);
    bgGradient.addColorStop(0.55, theme.bgMid || theme.bgStart);
    bgGradient.addColorStop(1, theme.bgEnd);
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // 2. 우상단 & 좌하단 부드러운 빛 번짐(오브)
    const orbTop = ctx.createRadialGradient(LOGICAL_WIDTH - 90, 110, 10, LOGICAL_WIDTH - 90, 110, 220);
    orbTop.addColorStop(0, theme.orbColor || 'rgba(224, 122, 95, 0.2)');
    orbTop.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = orbTop;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    const orbBottom = ctx.createRadialGradient(90, LOGICAL_HEIGHT - 120, 10, 90, LOGICAL_HEIGHT - 120, 210);
    orbBottom.addColorStop(0, theme.orbColor || 'rgba(244, 162, 97, 0.16)');
    orbBottom.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = orbBottom;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // 3. 에디토리얼 내부 프레임 & 스파클 장식
    const inset = 34;
    drawRoundedRect(
      ctx,
      inset,
      inset,
      LOGICAL_WIDTH - inset * 2,
      LOGICAL_HEIGHT - inset * 2,
      26
    );
    ctx.strokeStyle = theme.innerBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawSparkle(ctx, LOGICAL_WIDTH - inset - 46, inset + 98, 12, accentColor);
    drawSparkle(ctx, LOGICAL_WIDTH - inset - 24, inset + 122, 6, accentColor);
    drawSparkle(ctx, inset + 42, LOGICAL_HEIGHT - inset - 114, 9, accentColor);

    // 4. 상단 메타 영역
    const uiFont = '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, sans-serif';
    const serifFont = '"Gowun Batang", "MaruBuri", Georgia, serif';

    ctx.font = `600 15px ${uiFont}`;
    const badgeText = options.contextLabel;
    const badgeTextWidth = ctx.measureText(badgeText).width;
    const badgePadX = 16;
    const dotSpace = 16;
    const badgeWidth = badgeTextWidth + badgePadX * 2 + dotSpace;
    const badgeHeight = 36;
    const badgeX = inset + 28;
    const badgeY = inset + 28;

    drawRoundedRect(ctx, badgeX, badgeY, badgeWidth, badgeHeight, 18);
    ctx.fillStyle = theme.badgeBg;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(badgeX + badgePadX + 4, badgeY + badgeHeight / 2, 4, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();

    ctx.fillStyle = theme.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, badgeX + badgePadX + dotSpace, badgeY + badgeHeight / 2 + 0.5);

    ctx.font = `500 14px ${uiFont}`;
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'right';
    ctx.fillText(dateStr, LOGICAL_WIDTH - inset - 28, badgeY + badgeHeight / 2 + 0.5);

    // 5. 중앙 이모지 메달리온 + 호칭 + 본문 + (농담 반전 대사) 수직 정중앙 배치
    const centerX = LOGICAL_WIDTH / 2;
    const maxTextWidth = LOGICAL_WIDTH - (inset + 58) * 2;
    const quoteFontSize = options.body.length > 48 ? 26 : 29;
    const quoteLineHeight = Math.round(quoteFontSize * 1.65);

    ctx.font = `400 ${quoteFontSize}px ${serifFont}`;
    const quoteLines = wrapKoreanText(ctx, options.body, maxTextWidth);

    const hasPunchline = Boolean(options.punchline);
    const punchlineFontSize = 23;
    const punchlineLineHeight = Math.round(punchlineFontSize * 1.5);
    let punchlineLines = [];
    if (hasPunchline) {
      ctx.font = `700 ${punchlineFontSize}px ${serifFont}`;
      punchlineLines = wrapKoreanText(ctx, options.punchline, maxTextWidth - 36);
    }

    const hasGreeting = Boolean(options.greeting);
    const medallionSize = 72;
    const medallionGap = 28;
    const greetingBlockHeight = hasGreeting ? 40 : 0;
    const quoteBlockHeight = quoteLines.length * quoteLineHeight;
    const punchlineBoxPadY = 14;
    const punchlineBlockHeight = hasPunchline
      ? 22 + punchlineLines.length * punchlineLineHeight + punchlineBoxPadY * 2
      : 0;
    const totalContentHeight =
      medallionSize + medallionGap + greetingBlockHeight + quoteBlockHeight + punchlineBlockHeight;

    const contentAreaTop = badgeY + badgeHeight + 24;
    const contentAreaBottom = LOGICAL_HEIGHT - inset - 84;
    let cursorY = contentAreaTop + (contentAreaBottom - contentAreaTop - totalContentHeight) / 2;

    // 이모지 메달리온 박스
    drawRoundedRect(
      ctx,
      centerX - medallionSize / 2,
      cursorY,
      medallionSize,
      medallionSize,
      22
    );
    ctx.fillStyle = theme.isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(255, 255, 255, 0.78)';
    ctx.fill();
    ctx.strokeStyle = theme.innerBorder;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.font = '34px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(options.emoji || '✨', centerX, cursorY + medallionSize / 2 + 2);
    cursorY += medallionSize + medallionGap;

    // 개인화 호칭
    ctx.textBaseline = 'top';
    if (hasGreeting) {
      ctx.font = `700 20px ${serifFont}`;
      ctx.fillStyle = accentColor;
      ctx.fillText(options.greeting, centerX, cursorY);
      cursorY += greetingBlockHeight;
    }

    // 본문 라인 렌더링
    ctx.font = `400 ${quoteFontSize}px ${serifFont}`;
    ctx.fillStyle = theme.text;
    for (let i = 0; i < quoteLines.length; i += 1) {
      ctx.fillText(quoteLines[i], centerX, cursorY + i * quoteLineHeight);
    }
    cursorY += quoteBlockHeight;

    // 농담 반전 대사 박스 렌더링
    if (hasPunchline) {
      cursorY += 22;
      ctx.font = `700 ${punchlineFontSize}px ${serifFont}`;
      let maxLineW = 0;
      for (let i = 0; i < punchlineLines.length; i += 1) {
        maxLineW = Math.max(maxLineW, ctx.measureText(punchlineLines[i]).width);
      }
      const boxW = Math.min(maxTextWidth, maxLineW + 44);
      const boxH = punchlineLines.length * punchlineLineHeight + punchlineBoxPadY * 2;

      drawRoundedRect(ctx, centerX - boxW / 2, cursorY, boxW, boxH, 16);
      ctx.fillStyle = theme.badgeBg;
      ctx.fill();
      ctx.strokeStyle = theme.innerBorder;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = accentColor;
      for (let i = 0; i < punchlineLines.length; i += 1) {
        ctx.fillText(punchlineLines[i], centerX, cursorY + punchlineBoxPadY + i * punchlineLineHeight);
      }
    }

    // 6. 하단 구분선 및 시그니처
    const footerLineY = LOGICAL_HEIGHT - inset - 74;
    ctx.beginPath();
    ctx.moveTo(inset + 28, footerLineY);
    ctx.lineTo(LOGICAL_WIDTH - inset - 28, footerLineY);
    ctx.strokeStyle = theme.innerBorder;
    ctx.lineWidth = 1;
    ctx.stroke();

    const footerTextY = footerLineY + 34;
    ctx.font = `600 14px ${uiFont}`;
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('온기 · ONGI', inset + 28, footerTextY);

    ctx.font = `500 13px ${uiFont}`;
    ctx.textAlign = 'right';
    ctx.fillText('100가지 마음의 문장을 건네는 시간', LOGICAL_WIDTH - inset - 28, footerTextY);

    // 7. PNG 다운로드
    const fileName = `ongi-compliment-${dateStr.replace(/\./g, '')}.png`;
    await triggerCanvasDownload(canvas, fileName);
    return fileName;
  }

  function triggerCanvasDownload(canvas, fileName) {
    return new Promise(function (resolve, reject) {
      const triggerLink = function (href, shouldRevoke) {
        try {
          const link = document.createElement('a');
          link.download = fileName;
          link.href = href;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          if (shouldRevoke) {
            setTimeout(function () {
              URL.revokeObjectURL(href);
            }, 1500);
          }
          resolve();
        } catch (err) {
          reject(err);
        }
      };

      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob(function (blob) {
          if (!blob) {
            try {
              triggerLink(canvas.toDataURL('image/png'), false);
            } catch (err) {
              reject(err);
            }
            return;
          }
          const objectUrl = URL.createObjectURL(blob);
          triggerLink(objectUrl, true);
        }, 'image/png');
      } else {
        try {
          triggerLink(canvas.toDataURL('image/png'), false);
        } catch (err) {
          reject(err);
        }
      }
    });
  }

  global.ComplimentApp = global.ComplimentApp || {};
  global.ComplimentApp.CardRenderer = {
    downloadPostcardPng: downloadPostcardPng,
    formatDateString: formatDateString
  };
})(window);
