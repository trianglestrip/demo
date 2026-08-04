import { createDiv } from '../generated/remaining-stubs.js';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isMobileDevice() {
  return typeof window !== 'undefined'
    && ('ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0);
}

const gridCss = `
.customContextGrid {
  background: #eeeeee55;
  border: 0.5px solid rgba(220, 220, 220, 0.2);
  width: auto;
  height: auto;
  position: absolute;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  z-index: 200;
  padding: 0.35rem 0.35rem;
  border-radius: 0.375rem;
  min-width: 5rem;
  pointer-events: auto;
  box-shadow: 0px 2px 6px rgba(12, 12, 12, 0.2);
  color: #111111;
  font-size: 0.65rem;
  font-family: Inter, "Roboto Mono", "Source Code Pro", Menlo, Courier, monospace;
  backdrop-filter: blur(20px);
}
.customContextGridItems {
  background-color: transparent;
  cursor: pointer;
  border-radius: 0.25rem;
  line-height: 1rem;
  font-weight: 500;
  overflow: hidden;
  margin: 0.12rem;
}
.customContextGridItems:hover {
  color: white;
  box-shadow: 0 0 7px 0px rgba(64, 64, 64, 0.3);
}
.customContextGridItemImage {
  width: 100%;
  height: 100%;
}
.customContextGridHeading {
  width: 100%;
  padding: 5px;
  font-size: 0.85rem;
}
.customContextGridParent {
  position: absolute;
  top: 0;
  left: 0;
  width: 270px;
  height: calc(100% - 100px);
  overflow-y: scroll;
  z-index: 100;
  display: flex;
  flex-direction: column;
  margin-bottom: 50px;
  margin-top: 50px;
}
.customContextGridParent::-webkit-scrollbar {
  display: none;
}
.customContextGridParent {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
`;

export class CustomContextGrid {
  static Elements = [];
  static _container = null;
  static _styleEl = null;

  static _initializeStyles() {
    if (!this._styleEl) {
      this._styleEl = document.createElement('style');
      this._styleEl.textContent = gridCss;
      document.head.appendChild(this._styleEl);
    }
    if (!this._container) {
      const container = createDiv({ addToBody: false });
      container.style.position = 'absolute';
      container.style.top = '0';
      container.style.left = '0';
      container.style.width = '270px';
      container.style.height = '100%';
      container.style.pointerEvents = 'none';
      container.style.zIndex = '100';
      container.style.overflowY = 'auto';
      this._container = container;
    }
  }

  static Create(tag, title, cols, left, top, items, onItem) {
    const mobile = isMobileDevice();
    const gap = mobile ? 0.15 : 0.25;
    const itemSize = mobile ? 1.5 : 2.5;
    const grid = createDiv({ classList: ['customContextGrid'], addToBody: false });
    grid.innerHTML = `\n            <div class="customContextGridHeading"> ${escapeHtml(title)} </div>\n            `;
    grid.style.top = top + 'px';
    grid.style.left = left + 'px';
    grid.style.gap = gap + 'rem';
    grid.style.width = (itemSize + gap) * cols - gap + 'rem';
    grid.dataset.tag = tag;
    for (const item of items) {
      const el = createDiv({ classList: ['customContextGridItems'], addToBody: false });
      el.innerHTML = `\n            <img src=${JSON.stringify(item.image || '')} class="customContextGridItemImage">\n            `;
      el.style.width = itemSize + 'rem';
      el.style.height = itemSize + 'rem';
      grid.appendChild(el);
      el.onclick = () => item.onClick?.call(item, item.id);
      onItem?.(el, item, grid);
    }
    this.Elements.push(grid);
    return grid;
  }

  static RemoveAll(tag) {
    if (tag) {
      const toRemove = this.Elements.filter((el) => el.dataset.tag === tag);
      for (const el of toRemove) el.remove();
      this.Elements = this.Elements.filter((el) => el.dataset.tag !== tag);
    } else {
      for (const el of this.Elements) el.remove();
      this.Elements = [];
    }
  }

  static RebuildUi(container) {
    if (this.Elements.length === 0) return;
    if (!container) container = createDiv({ addToBody: true, classList: ['customContextGridParent'] });
    for (const el of this.Elements) el.remove();
    this._container.innerHTML = '';
    this._initializeStyles();
    let top = 20;
    container.appendChild(this._container);
    for (const el of this.Elements) {
      el.style.top = top + 'px';
      this._container.appendChild(el);
      top += el.clientHeight + 20;
    }
  }
}
