export type ShopThemeId = 'toys' | 'books' | 'snacks';

export interface ShopTheme {
  id: ShopThemeId;
  label: string;
  storeTitle: string;
  subtitle: string;
  existingItems: { name: string; price: string; icon: 'rocket' | 'robot' | 'book' | 'snack' }[];
  emptySlotLabel: string;
}

export const SHOP_THEMES: Record<ShopThemeId, ShopTheme> = {
  toys: {
    id: 'toys',
    label: 'Toy & Robot Emporium',
    storeTitle: 'GALAXY TOY EMPORIUM',
    subtitle: 'Awesome robots and space toys! Prices in Naira (₦)',
    existingItems: [
      { name: 'Space Rocket Toy', price: '4,500', icon: 'rocket' },
      { name: 'Cyber Explorer Robot', price: '5,500', icon: 'robot' },
    ],
    emptySlotLabel: 'Your toy goes here',
  },
  books: {
    id: 'books',
    label: 'Kids Bookstore',
    storeTitle: 'STARLIGHT BOOKSHOP',
    subtitle: 'Adventure stories and coding comics! Prices in Naira (₦)',
    existingItems: [
      { name: 'Coding Space Comic', price: '1,500', icon: 'book' },
      { name: 'Dino Safari Story', price: '2,200', icon: 'book' },
    ],
    emptySlotLabel: 'Your book goes here',
  },
  snacks: {
    id: 'snacks',
    label: 'Snack Bar',
    storeTitle: 'SUNNY SNACK BAR',
    subtitle: 'Fresh treats and cold drinks! Prices in Naira (₦)',
    existingItems: [
      { name: 'Crispy Meat Pie', price: '1,200', icon: 'snack' },
      { name: 'Golden Puff-Puff Box', price: '1,000', icon: 'snack' },
    ],
    emptySlotLabel: 'Your snack goes here',
  },
};

export interface MissionBlank {
  id: string;
  placeholder: string;
  maxLength: number;
  allowedChars?: RegExp; // If provided, filters disallowed chars on input
  ariaLabel: string;
}

export type CodeToken =
  | { type: 'plain'; text: string }
  | { type: 'tag'; text: string }
  | { type: 'attr'; text: string }
  | { type: 'string'; text: string }
  | { type: 'comment'; text: string }
  | { type: 'blank'; blankId: string };

export interface CodeLine {
  lineNumber: number;
  indent: number;
  tokens: CodeToken[];
}

export interface CodeSection {
  type: 'line' | 'fold' | 'your-turn';
  label?: string; // For fold or your-turn header
  lines: CodeLine[];
}

export interface MissionStep {
  id: string;
  label: string;
  isDone: (state: MissionState) => boolean;
}

export interface MissionState {
  blanks: Record<string, string>;
  submitted: boolean;
}

export interface MissionDefinition {
  id: number;
  slug: string;
  classId: number;
  title: string;
  instruction: string;
  xp: number;
  lockedTabs: { css: boolean; js: boolean };
  steps: MissionStep[];
  codeTemplate: CodeSection[];
  blanks: MissionBlank[];
  hint: string;
  example: Record<string, string>;
  whatDoesThisDo: string;
  goalBannerText: string;
  checkRule: (state: MissionState) => boolean;
  renderPreview: (state: MissionState, theme: ShopTheme, isGoalView: boolean) => string;
  goalState: Record<string, string>;
}

export interface ClassPathItem {
  id: number;
  title: string;
  totalMissionsInClass: number;
}

export const CLASSES_PATH: ClassPathItem[] = [
  { id: 1, title: 'Website Builder Island', totalMissionsInClass: 3 },
  { id: 2, title: 'Colour Magic Kingdom', totalMissionsInClass: 3 },
  { id: 3, title: 'Button Power City', totalMissionsInClass: 4 },
  { id: 4, title: 'My Online Shop', totalMissionsInClass: 3 },
  { id: 5, title: 'Web Creator Challenge', totalMissionsInClass: 1 },
];

export const TOTAL_MISSIONS_COUNT = 13;

/**
 * Safe HTML parser for validating kid-authored markup in later missions
 * without executing any scripts.
 */
export function parseHtmlInSandbox(html: string): Document | null {
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') return null;
  try {
    const parser = new DOMParser();
    return parser.parseFromString(html, 'text/html');
  } catch {
    return null;
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatNairaPrice(raw: string): string {
  const cleaned = raw.replace(/[^\d,]/g, '').trim();
  if (!cleaned) return '';
  if (cleaned.includes(',')) return cleaned;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num.toLocaleString('en-NG') : cleaned;
}

function renderItemSvg(icon: 'rocket' | 'robot' | 'book' | 'snack' | 'star'): string {
  if (icon === 'rocket') {
    return `<svg width="42" height="42" viewBox="0 0 36 36" fill="none"><path d="M26 7c-5.8.7-11.2 4.6-14.2 10.2l6.8 6.8C24.2 21 28.1 15.6 28.8 9.8 29 8.1 27.7 6.8 26 7Z" fill="#E2E8F0" stroke="#38BDF8" stroke-width="1.6"/><circle cx="21.5" cy="14.5" r="2.6" fill="#0B1020" stroke="#38BDF8" stroke-width="1.6"/><path d="M11.8 17.2 7 18.5l3.5 4.2M18.6 24 17.3 28.8l-4.2-3.5" fill="#F43F5E"/><path d="M10.5 23.5c-1.8 1.8-2.5 4.5-2.5 4.5s2.7-.7 4.5-2.5" fill="#FFA62B"/></svg>`;
  }
  if (icon === 'robot') {
    return `<svg width="42" height="42" viewBox="0 0 36 36" fill="none"><line x1="18" y1="5" x2="18" y2="9" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="4.5" r="2" fill="#FFA62B"/><rect x="8" y="9" width="20" height="17" rx="5" fill="#1E3A5F" stroke="#38BDF8" stroke-width="1.8"/><circle cx="14" cy="17" r="2.2" fill="#38BDF8"/><circle cx="22" cy="17" r="2.2" fill="#38BDF8"/><rect x="13" y="21.5" width="10" height="2.2" rx="1.1" fill="#A9B4DA"/></svg>`;
  }
  if (icon === 'book') {
    return `<svg width="42" height="42" viewBox="0 0 36 36" fill="none"><rect x="7" y="6" width="22" height="24" rx="4" fill="#1E3A5F" stroke="#38BDF8" stroke-width="1.8"/><path d="M12 6v24" stroke="#FFA62B" stroke-width="2"/><rect x="16" y="12" width="9" height="3" rx="1.5" fill="#34D399"/></svg>`;
  }
  if (icon === 'snack') {
    return `<svg width="42" height="42" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="11" fill="#3B2514" stroke="#FFA62B" stroke-width="1.8"/><circle cx="14" cy="15" r="2" fill="#FFA62B"/><circle cx="22" cy="16" r="2" fill="#34D399"/><circle cx="17" cy="22" r="2" fill="#F43F5E"/></svg>`;
  }
  return `<svg width="42" height="42" viewBox="0 0 36 36" fill="none"><path d="M18 4.5 22.1 13l9.4 1.3-6.8 6.6 1.6 9.3L18 25.8l-8.3 4.4 1.6-9.3-6.8-6.6 9.4-1.3L18 4.5Z" fill="#FFA62B" stroke="#FBBF24" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
}

function buildShopPreviewHtml(
  theme: ShopTheme,
  thirdItem: { name: string; price: string } | null,
  goalBannerText?: string,
  extraButtonText?: string
): string {
  const existingCards = theme.existingItems
    .map(
      (item) => `
      <div class="item-card">
        <div class="icon-wrap">${renderItemSvg(item.icon)}</div>
        <h3>${escapeHtml(item.name)}</h3>
        <div class="price-tag">₦${escapeHtml(item.price)}</div>
        <button type="button" class="basket-btn">${escapeHtml(extraButtonText || 'Add to Basket')}</button>
      </div>`
    )
    .join('');

  const thirdCard = thirdItem
    ? `
      <div class="item-card item-new">
        <div class="icon-wrap">${renderItemSvg('star')}</div>
        <h3>${escapeHtml(thirdItem.name || 'New Item')}</h3>
        <div class="price-tag">${thirdItem.price ? `₦${escapeHtml(formatNairaPrice(thirdItem.price))}` : '₦—'}</div>
        <button type="button" class="basket-btn">${escapeHtml(extraButtonText || 'Add to Basket')}</button>
      </div>`
    : `
      <div class="item-card item-empty">
        <div class="empty-label">${escapeHtml(theme.emptySlotLabel)}</div>
      </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Nunito', system-ui, -apple-system, sans-serif;
      background: #0B1020;
      color: #F4F6FF;
      padding: 20px 16px;
      min-height: 100vh;
    }
    .goal-pill {
      max-width: 440px;
      margin: 0 auto 14px;
      background: rgba(255, 166, 43, 0.12);
      border: 1px solid rgba(255, 166, 43, 0.4);
      color: #FFA62B;
      font-size: 12px;
      font-weight: 700;
      text-align: center;
      padding: 7px 14px;
      border-radius: 999px;
    }
    .store-box {
      max-width: 460px;
      margin: 0 auto;
      background: #10172D;
      border: 1.5px solid #26325A;
      border-radius: 22px;
      padding: 20px 16px;
      text-align: center;
    }
    h1 {
      font-family: 'Fredoka', system-ui, sans-serif;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #F4F6FF;
      margin-bottom: 4px;
    }
    .subtitle {
      font-size: 12px;
      color: #A9B4DA;
      margin-bottom: 18px;
    }
    .shop-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    .item-card {
      background: #141E3B;
      border: 1.5px solid #26325A;
      border-radius: 16px;
      padding: 14px 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 158px;
    }
    .item-new {
      border-color: #FFA62B;
      box-shadow: 0 0 0 1px rgba(255, 166, 43, 0.2);
    }
    .item-empty {
      background: rgba(18, 26, 51, 0.4);
      border: 2px dashed #344478;
      color: #A9B4DA;
    }
    .empty-label {
      font-size: 13px;
      font-weight: 700;
      color: #8A98C7;
      padding: 8px;
    }
    .icon-wrap {
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    h3 {
      font-size: 13px;
      font-weight: 800;
      color: #F4F6FF;
      line-height: 1.3;
    }
    .price-tag {
      font-size: 13px;
      font-weight: 800;
      color: #FFA62B;
    }
    .basket-btn {
      margin-top: 2px;
      background: #FFA62B;
      color: #0B1020;
      border: none;
      border-radius: 999px;
      padding: 7px 14px;
      font-size: 11px;
      font-weight: 800;
      cursor: default;
    }
  </style>
</head>
<body>
  ${goalBannerText ? `<div class="goal-pill">${escapeHtml(goalBannerText)}</div>` : ''}
  <div class="store-box">
    <h1>${escapeHtml(theme.storeTitle)}</h1>
    <p class="subtitle">${escapeHtml(theme.subtitle)}</p>
    <div class="shop-grid">
      ${existingCards}
      ${thirdCard}
    </div>
  </div>
</body>
</html>`;
}

export const WEB_MISSIONS: MissionDefinition[] = [
  {
    id: 11,
    slug: 'mission-11-stock-shelves',
    classId: 4,
    title: 'Stock the shelves',
    instruction:
      'Your shop has 2 toys. Add a third one so shoppers have more to choose from!',
    xp: 80,
    lockedTabs: { css: true, js: true },
    blanks: [
      {
        id: 'toyName',
        placeholder: 'toy name',
        maxLength: 28,
        ariaLabel: 'Toy name',
      },
      {
        id: 'toyPrice',
        placeholder: 'price',
        maxLength: 7,
        allowedChars: /^[0-9,]*$/,
        ariaLabel: 'Toy price in Naira',
      },
    ],
    steps: [
      {
        id: 'step-name',
        label: 'Type a name for your toy',
        isDone: (state) => (state.blanks.toyName || '').trim().length >= 2,
      },
      {
        id: 'step-price',
        label: 'Type a price in naira',
        isDone: (state) => {
          const digits = (state.blanks.toyPrice || '').replace(/[^\d]/g, '');
          return digits.length > 0 && Number(digits) > 0;
        },
      },
      {
        id: 'step-check',
        label: 'Press Check my work',
        isDone: (state) => state.submitted,
      },
    ],
    codeTemplate: [
      {
        type: 'line',
        lines: [
          {
            lineNumber: 1,
            indent: 0,
            tokens: [
              { type: 'tag', text: '<div ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"shop-grid"' },
              { type: 'tag', text: '>' },
            ],
          },
        ],
      },
      {
        type: 'fold',
        label: 'Lines 2–9: your 2 finished toy cards',
        lines: [
          {
            lineNumber: 2,
            indent: 1,
            tokens: [
              { type: 'tag', text: '<div ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"item-card"' },
              { type: 'tag', text: '>' },
            ],
          },
          {
            lineNumber: 3,
            indent: 2,
            tokens: [
              { type: 'tag', text: '<h3>' },
              { type: 'plain', text: 'Space Rocket Toy' },
              { type: 'tag', text: '</h3>' },
            ],
          },
          {
            lineNumber: 4,
            indent: 2,
            tokens: [
              { type: 'tag', text: '<div ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"price-tag"' },
              { type: 'tag', text: '>' },
              { type: 'plain', text: '₦4,500' },
              { type: 'tag', text: '</div>' },
            ],
          },
          {
            lineNumber: 5,
            indent: 1,
            tokens: [{ type: 'tag', text: '</div>' }],
          },
          {
            lineNumber: 6,
            indent: 1,
            tokens: [
              { type: 'tag', text: '<div ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"item-card"' },
              { type: 'tag', text: '>' },
            ],
          },
          {
            lineNumber: 7,
            indent: 2,
            tokens: [
              { type: 'tag', text: '<h3>' },
              { type: 'plain', text: 'Cyber Explorer Robot' },
              { type: 'tag', text: '</h3>' },
            ],
          },
          {
            lineNumber: 8,
            indent: 2,
            tokens: [
              { type: 'tag', text: '<div ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"price-tag"' },
              { type: 'tag', text: '>' },
              { type: 'plain', text: '₦5,500' },
              { type: 'tag', text: '</div>' },
            ],
          },
          {
            lineNumber: 9,
            indent: 1,
            tokens: [{ type: 'tag', text: '</div>' }],
          },
        ],
      },
      {
        type: 'your-turn',
        label: 'Your turn: fill in the two blanks',
        lines: [
          {
            lineNumber: 10,
            indent: 1,
            tokens: [{ type: 'comment', text: '<!-- a new toy goes here -->' }],
          },
          {
            lineNumber: 11,
            indent: 1,
            tokens: [
              { type: 'tag', text: '<div ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"item-card"' },
              { type: 'tag', text: '>' },
            ],
          },
          {
            lineNumber: 12,
            indent: 2,
            tokens: [
              { type: 'tag', text: '<h3>' },
              { type: 'blank', blankId: 'toyName' },
              { type: 'tag', text: '</h3>' },
            ],
          },
          {
            lineNumber: 13,
            indent: 2,
            tokens: [
              { type: 'tag', text: '<div ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"price-tag"' },
              { type: 'tag', text: '>' },
              { type: 'plain', text: '₦' },
              { type: 'blank', blankId: 'toyPrice' },
              { type: 'tag', text: '</div>' },
            ],
          },
          {
            lineNumber: 14,
            indent: 1,
            tokens: [{ type: 'tag', text: '</div>' }],
          },
        ],
      },
      {
        type: 'line',
        lines: [
          {
            lineNumber: 15,
            indent: 0,
            tokens: [{ type: 'tag', text: '</div>' }],
          },
        ],
      },
    ],
    hint: 'Type your toy’s name between <h3> and </h3>. Then type the price after the ₦ sign.',
    example: {
      toyName: 'Mini Drone',
      toyPrice: '6,000',
    },
    whatDoesThisDo:
      'Each toy on the shelf is one item-card. The h3 is its name and the price-tag is its price.',
    goalBannerText: 'Goal: your shop should look like this (any toy is fine!)',
    goalState: {
      toyName: 'Mini Drone',
      toyPrice: '6,000',
    },
    checkRule: (state) => {
      const name = (state.blanks.toyName || '').trim();
      const digits = (state.blanks.toyPrice || '').replace(/[^\d]/g, '');
      return name.length >= 2 && digits.length > 0 && Number(digits) > 0;
    },
    renderPreview: (state, theme, isGoalView) => {
      if (isGoalView) {
        return buildShopPreviewHtml(
          theme,
          { name: 'Mini Drone', price: '6,000' },
          'Goal: your shop should look like this (any toy is fine!)'
        );
      }
      const name = (state.blanks.toyName || '').trim();
      const price = (state.blanks.toyPrice || '').trim();
      const hasTyped = name.length > 0 || price.length > 0;
      return buildShopPreviewHtml(
        theme,
        hasTyped ? { name: name || 'Your toy', price } : null
      );
    },
  },
  {
    id: 12,
    slug: 'mission-12-button-label',
    classId: 4,
    title: 'Name the buy button',
    instruction:
      'Make your new toy’s button friendly and clear so shoppers want to tap it!',
    xp: 80,
    lockedTabs: { css: true, js: true },
    blanks: [
      {
        id: 'buttonLabel',
        placeholder: 'button text',
        maxLength: 22,
        ariaLabel: 'Button label',
      },
    ],
    steps: [
      {
        id: 'step-btn',
        label: 'Type a label for your button',
        isDone: (state) => (state.blanks.buttonLabel || '').trim().length >= 2,
      },
      {
        id: 'step-check',
        label: 'Press Check my work',
        isDone: (state) => state.submitted,
      },
    ],
    codeTemplate: [
      {
        type: 'fold',
        label: 'Lines 1–3: your toy name and price',
        lines: [
          {
            lineNumber: 1,
            indent: 0,
            tokens: [
              { type: 'tag', text: '<div ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"item-card"' },
              { type: 'tag', text: '>' },
            ],
          },
          {
            lineNumber: 2,
            indent: 1,
            tokens: [
              { type: 'tag', text: '<h3>' },
              { type: 'plain', text: 'Mini Drone' },
              { type: 'tag', text: '</h3>' },
            ],
          },
          {
            lineNumber: 3,
            indent: 1,
            tokens: [
              { type: 'tag', text: '<div ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"price-tag"' },
              { type: 'tag', text: '>' },
              { type: 'plain', text: '₦6,000' },
              { type: 'tag', text: '</div>' },
            ],
          },
        ],
      },
      {
        type: 'your-turn',
        label: 'Your turn: fill in the button label',
        lines: [
          {
            lineNumber: 4,
            indent: 1,
            tokens: [
              { type: 'tag', text: '<button ' },
              { type: 'attr', text: 'class=' },
              { type: 'string', text: '"basket-btn"' },
              { type: 'tag', text: '>' },
              { type: 'blank', blankId: 'buttonLabel' },
              { type: 'tag', text: '</button>' },
            ],
          },
        ],
      },
      {
        type: 'line',
        lines: [
          {
            lineNumber: 5,
            indent: 0,
            tokens: [{ type: 'tag', text: '</div>' }],
          },
        ],
      },
    ],
    hint: 'Type short action words like "Buy Now" or "Add to Bag" between <button> and </button>.',
    example: { buttonLabel: 'Add to Bag' },
    whatDoesThisDo:
      'A <button> tag creates a tappable button. The text inside tells shoppers what happens.',
    goalBannerText: 'Goal: your buttons should have clear labels',
    goalState: { buttonLabel: 'Add to Bag' },
    checkRule: (state) => (state.blanks.buttonLabel || '').trim().length >= 2,
    renderPreview: (state, theme, isGoalView) => {
      const label = isGoalView
        ? 'Add to Bag'
        : (state.blanks.buttonLabel || '').trim() || 'Add to Basket';
      return buildShopPreviewHtml(
        theme,
        { name: 'Mini Drone', price: '6,000' },
        isGoalView ? 'Goal: your buttons should have clear labels' : undefined,
        label
      );
    },
  },
];

export function getMissionById(id: number): MissionDefinition {
  return WEB_MISSIONS.find((m) => m.id === id) || WEB_MISSIONS[0];
}
