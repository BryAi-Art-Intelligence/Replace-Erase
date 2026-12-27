// 16-brown-letter-sections.js
// Brown alphabetical menu — RIGHT SIDE.
// Dynamic vertical spacing, scrolling, bottom fade.
// Preserves code selection and Toolbar 2.

let brownMenuScrollMemory = { functions: 0, labelless: 0 };
let currentBrownToolbarItem = null;

function getActiveBrownMenu(){
  const wrap = document.querySelector('body > .brown-index-wrap.brown-letter-mode');
  if (!wrap) return null;
  if (wrap.classList.contains('open-function-menu')) return wrap.querySelector('.function-list');
  if (wrap.classList.contains('open-labelless-menu')) return wrap.querySelector('.labelless-list');
  return null;
}

function updateBrownMenuFade(){
  const wrap = document.querySelector('body > .brown-index-wrap.brown-letter-mode');
  if (!wrap) return;
  const menu = getActiveBrownMenu();
  if (!menu){ wrap.classList.remove('brown-has-more'); return; }
  const hasMore = menu.scrollHeight > menu.clientHeight + 2 &&
    menu.scrollTop + menu.clientHeight < menu.scrollHeight - 2;
  wrap.classList.toggle('brown-has-more', hasMore);
  requestAnimationFrame(updateBrownHaze);
}

function rememberBrownMenuScroll(){
  const functionMenu = document.querySelector('.brown-index-menu.function-list');
  const labellessMenu = document.querySelector('.brown-index-menu.labelless-list');
  if (functionMenu) brownMenuScrollMemory.functions = functionMenu.scrollTop;
  if (labellessMenu) brownMenuScrollMemory.labelless = labellessMenu.scrollTop;
}

function restoreBrownMenuScroll(){
  requestAnimationFrame(() => {
    const functionMenu = document.querySelector('.brown-index-menu.function-list');
    const labellessMenu = document.querySelector('.brown-index-menu.labelless-list');
    if (functionMenu) functionMenu.scrollTop = brownMenuScrollMemory.functions || 0;
    if (labellessMenu) labellessMenu.scrollTop = brownMenuScrollMemory.labelless || 0;
    updateBrownMenuFade();
  });
}

function scrollToBrownItemCode(item){
  const keys = getBrownItemLineKeys(item);
  const firstKey = keys[0];
  const firstLine = firstKey ? firstKey.split(':')[1] : null;
  requestAnimationFrame(() => {
    const section = codeView.querySelector(`.code-section[data-index="${item.index}"]`);
    if (!section) return;
    let target = section;
    if (firstLine){
      const lineButton = section.querySelector(`.line-number-box[data-line="${firstLine}"]`);
      const row = lineButton ? lineButton.closest('.code-line') : null;
      if (row) target = row;
    }
    const top = target.offsetTop - 90;
    codeView.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  });
}

function openBrownItemCode(item){
  rememberBrownMenuScroll();
  const keys = getBrownItemLineKeys(item);
  const alreadySelected = keys.length > 0 && keys.every(key => selectedLines.has(key));
  keys.forEach(key => {
    if (alreadySelected) selectedLines.delete(key);
    else selectedLines.add(key);
  });
  const part = currentParts[item.index];
  activeType = part ? part.type : null;
  expandedBlocks.add(item.index);
  setPanelColor(activeType);
  renderBlockMode();
  restoreBrownMenuScroll();
  scrollToBrownItemCode(item);
}

function selectBrownItemAndShowToolbar2(item){
  currentBrownToolbarItem = item;
  openBrownItemCode(item);
  if (typeof showToolbar2 === 'function') showToolbar2(item);
}

function createBrownChip(item){
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'brown-index-chip';
  chip.classList.toggle('brown-chip-selected', brownItemIsSelected(item));
  chip.textContent = item.label;
  chip.brownItem = item;
  chip.addEventListener('contextmenu', e => {
    e.preventDefault();
    e.stopPropagation();
  });
  chip.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();

if (document.querySelector('#codeView')?.dataset.renameHidden === 'true') {

  showRenameArrangeSection(item);
} else {
  selectBrownItemAndShowToolbar2(item);
}
  });
  return chip;
}

function getBrownSectionLetter(label){
  const clean = String(label || '').replace(/^[.#]/, '').replace(/\(\)$/, '').trim();
  const first = clean.charAt(0).toUpperCase();
  return /[A-Z0-9]/.test(first) ? first : '#';
}

function makeBrownLetterSections(items, menu){
  const groups = new Map();
  items.forEach(item => {
    const letter = getBrownSectionLetter(item.label);
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(item);
  });
  [...groups.keys()].sort((a,b) => a.localeCompare(b)).forEach(letter => {
    const section = document.createElement('div');
    section.className = 'brown-letter-section';
    const title = document.createElement('button');
    title.type = 'button';
    title.className = 'brown-letter-title';
const letterSpan = document.createElement('span');
letterSpan.textContent = letter;
letterSpan.style.display = 'block';
letterSpan.style.transform = 'translateX(1.9px)';
title.appendChild(letterSpan);
    title.dataset.letter = letter;
    title.setAttribute('aria-expanded', 'false');
    const rows = document.createElement('div');
    rows.className = 'brown-letter-rows';
    groups.get(letter)
      .sort((a,b) => String(a.label).localeCompare(String(b.label)))
      .forEach(item => rows.appendChild(createBrownChip(item)));
    title.addEventListener('click', e => {
      e.stopPropagation();
      const isOpen = section.classList.toggle('brown-letter-open');
      title.setAttribute('aria-expanded', String(isOpen));
requestAnimationFrame(() => {
  updateBrownMenuFade();
  updateBrownHaze();
});
    });
    section.appendChild(title);
    section.appendChild(rows);
    menu.appendChild(section);
  });
}

function toggleBrownItemSelection(item){
  rememberBrownMenuScroll();
  const keys = getBrownItemLineKeys(item);
  if (!keys.length) return;
  const shouldRemove = keys.every(key => selectedLines.has(key));
  keys.forEach(key => {
    if (shouldRemove) selectedLines.delete(key);
    else selectedLines.add(key);
  });
  expandedBlocks.add(item.index);
  renderBlockMode();
  restoreBrownMenuScroll();
}

function installRightBrownMenuStyles(){
  const existing = document.getElementById('brown-right-menu-layout');
  if (existing) existing.remove();
  const style = document.createElement('style');
  style.id = 'brown-right-menu-layout';
  style.textContent = `
body > .brown-index-wrap.brown-letter-mode {
  position:fixed !important;
  background:transparent !important;
  left:auto !important;
  right:18px !important;
  top:20px !important;
bottom:45px !important;
  transform:none !important;
  box-sizing:border-box !important;
  width:72px !important;
  height:auto !important;
  max-height:none !important;
  padding:5px !important;
  display:flex !important;
  flex-direction:column !important;
  flex-wrap:nowrap !important;
  align-items:stretch !important;
  justify-content:flex-start !important;
  gap:6px !important;
  overflow:visible !important;
  z-index:1000 !important;
  border-radius:14px !important;
  pointer-events:auto !important;
  visibility:visible !important;
  opacity:1 !important;
}
/* FULL BROWN BACKGROUND — EXTENDS LEFT */

body > .brown-index-wrap.brown-letter-mode::before {
  content:"";
  position:absolute;
  top:0;
  bottom:0;
  right:0;
  width:90px;
  background:transparent;
  border-radius:0;
  pointer-events:none;
  z-index:-1;
}
body > .brown-index-wrap .function-menu-toggle {
  display:block !important;
  flex:0 0 auto !important;
  width:100% !important;
  min-width:0 !important;
  padding:7px 2px !important;
  font-size:8px !important;
  overflow-wrap:anywhere !important;
  white-space:normal !important;
  }
  body > .brown-index-wrap .function-menu-toggle:first-of-type {
  transform:perspective(500px) rotateX(-8deg) rotateY(-10deg) rotateZ(3deg) scale(1.65) !important;
  transform-origin:center center !important;

  -webkit-transform:perspective(500px) rotateX(-8deg) rotateY(-10deg) rotateZ(3deg) scale(1.65) !important;
  -webkit-transform-origin:center center !important;
}
body > .brown-index-wrap .brown-index-menu {
  display:none !important;
width:100% !important;
margin-left:0 !important;
padding:24px 0 0 10px !important;
  min-width:0 !important;
  flex:1 1 0 !important;
  min-height:0 !important;
  max-height:none !important;
  overflow-x:hidden !important;
  overflow-y:auto !important;
  flex-direction:column !important;
  flex-wrap:nowrap !important;
  align-items:stretch !important;
  justify-content:safe space-between !important;
  gap:6px !important;
  box-sizing:border-box !important;
  scrollbar-width:none;
  -ms-overflow-style:none;
  -webkit-overflow-scrolling:touch;
  overscroll-behavior:contain;
  touch-action:pan-y;
}
body > .brown-index-wrap .brown-index-menu::-webkit-scrollbar { display:none; }
body > .brown-index-wrap.open-function-menu .function-list { display:flex !important; }
body > .brown-index-wrap.open-labelless-menu .labelless-list { display:flex !important; }
body > .brown-index-wrap .brown-letter-section {
  width:100% !important;
  min-width:0 !important;
  flex:0 0 auto !important;
}
/* BROWN BUTTON — NATURAL CORNER FADE */

body > .brown-index-wrap .brown-letter-title {
  position:relative !important;
  isolation:isolate !important;
  overflow:visible !important;
}

body > .brown-index-wrap .brown-letter-title::before {
  content:"";
  position:absolute;

  width:110px;
  height:125px;

  left:-48px;
  bottom:-55px;

  background:radial-gradient(
    ellipse at 70% 25%,
    rgba(58,36,22,.85) 0%,
    rgba(58,36,22,.55) 25%,
    rgba(58,36,22,.25) 48%,
    rgba(58,36,22,0) 75%
  );

  filter:blur(16px);
  pointer-events:none;
  z-index:-1;
}
body > .brown-index-wrap .brown-letter-title {
  display:grid !important;
  place-items:center !important;
  width:90% !important;
  min-width:0 !important;
  aspect-ratio:1 / 1 !important;
  flex:none !important;
margin:0 auto !important;
transform:translateX(0px) !important;
  padding:2px !important;
  border:3px solid #7b4a2a !important;
  border-radius:12px !important;
  background:#3E281A !important;
  color:#ffd6aa !important;
  font-weight:900 !important;
  font-size:30px !important;
  cursor:pointer;
}
body > .brown-index-wrap .brown-letter-section.brown-letter-open .brown-letter-title {
  aspect-ratio:1 / 1 !important;
  min-height:0 !important;
  padding:2px !important;
  border-radius:12px !important;
}
body > .brown-index-wrap .brown-letter-rows {
  display:none !important;
  width:100% !important;
  min-width:0 !important;
}
body > .brown-index-wrap .brown-letter-section.brown-letter-open .brown-letter-rows {
  display:flex !important;
  flex-direction:column !important;
  gap:4px !important;
}
body > .brown-index-wrap .brown-index-chip {
  width:100% !important;
  max-width:100% !important;
  white-space:normal !important;
  overflow-wrap:anywhere !important;
  font-size:9px !important;
  padding:7px 3px !important;
}
body > .brown-index-wrap.brown-letter-mode::after {
  content:"";
  position:absolute;
  left:0;
  right:0;
  bottom:0;
  height:58px;
  background:linear-gradient(to bottom,transparent 0%,rgba(255,255,255,.08) 35%,rgba(255,255,255,.65) 100%);
  opacity:0;
  pointer-events:none;
  transition:opacity .2s ease;
  z-index:5;
}
body > .brown-index-wrap.brown-letter-mode.brown-has-more::after { opacity:1; }
body > .brown-index-wrap.brown-has-more .brown-index-menu {
  -webkit-mask-image:linear-gradient(to bottom,black 0%,black calc(100% - 55px),transparent 100%);
  mask-image:linear-gradient(to bottom,black 0%,black calc(100% - 55px),transparent 100%);
}
/* WIDER BROWN HAZE — LETTERS STAY PUT */

body > .brown-index-wrap .brown-index-menu {
  overflow-x:hidden !important;
}

/* Haze outside the scrolling container */
body > .brown-index-wrap .brown-letter-title::before {
  display:none !important;
}

body > .brown-index-wrap .brown-haze-layer {
  position:absolute;
  inset:0;
  overflow:visible;
  pointer-events:none;
  z-index:0;
}

body > .brown-index-wrap .brown-haze-spot {
  position:absolute;
  width:150px;
  height:145px;
background:radial-gradient(
  ellipse at 70% 25%,
  rgba(164,156,145,1) 0%,
  rgba(164,156,145,.75) 25%,
  rgba(164,156,145,.35) 48%,
  rgba(164,156,145,0) 75%
);
  filter:blur(24px);
  pointer-events:none;
}


body > .brown-index-wrap .brown-index-menu,
body > .brown-index-wrap .function-menu-toggle {
  position:relative;
  z-index:1;
}

/* BROWN GLOW — RENAME & ARRANGE + LABELLESS */
body > .brown-index-wrap .function-menu-toggle {
  box-shadow:0 0 10px rgba(62,40,26,.45) !important;
}

`;
  document.head.appendChild(style);
}
function updateBrownHaze(){
  const wrap = document.querySelector(
    'body > .brown-index-wrap.brown-letter-mode'
  );
  if (!wrap) return;

  const layer = wrap.querySelector('.brown-haze-layer');
  const menu = getActiveBrownMenu();
  if (!layer) return;

  layer.replaceChildren();
  if (!menu) return;

  const wrapRect = wrap.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();

  menu.querySelectorAll('.brown-letter-title').forEach(button => {
    const rect = button.getBoundingClientRect();

    // Only draw haze for buttons visible in the menu.
    if (rect.bottom <= menuRect.top ||
        rect.top >= menuRect.bottom) return;

    const spot = document.createElement('div');
    spot.className = 'brown-haze-spot';

    spot.style.left =
      `${rect.left - wrapRect.left - 25}px`;

    spot.style.top =
      `${rect.bottom - wrapRect.top - 80}px`;

    layer.appendChild(spot);
  });
}
function buildBrownIndexBar(){
  document.querySelectorAll('.brown-index-wrap').forEach(el => el.remove());
  if (!currentParts.length) return;
  installRightBrownMenuStyles();
  const wrap = document.createElement('div');
  wrap.className = 'brown-index-wrap open-function-menu brown-letter-mode';
  const functionToggle = document.createElement('button');
  functionToggle.type = 'button';
  functionToggle.className = 'function-menu-toggle';
functionToggle.textContent = 'rename\n& arrange';
functionToggle.style.whiteSpace = 'pre-line';
 const labellessToggle = document.createElement('input');
labellessToggle.type = 'search';
labellessToggle.className = 'function-menu-toggle';
labellessToggle.id = 'codeSearch';
labellessToggle.placeholder = 'SEARCH';
labellessToggle.autocomplete = 'off';
labellessToggle.autocapitalize = 'none';
labellessToggle.spellcheck = false;
  const functionMenu = document.createElement('div');
  functionMenu.className = 'brown-index-menu function-list';
  const labellessMenu = document.createElement('div');
  labellessMenu.className = 'brown-index-menu labelless-list';
  functionMenu.addEventListener('scroll', () => {
    brownMenuScrollMemory.functions = functionMenu.scrollTop;
    updateBrownMenuFade();
  }, { passive:true });
  labellessMenu.addEventListener('scroll', () => {
    brownMenuScrollMemory.labelless = labellessMenu.scrollTop;
    updateBrownMenuFade();
  }, { passive:true });
  const functionItems = [];
  const labellessItems = [];
  currentParts.forEach((part, index) => {
    if (!part || !part.content) return;
    const content = String(part.content).trim();
    const functionMatches = [...content.matchAll(/function\s+([A-Za-z0-9_$]+)\s*\(/g)];
    if (part.type === 'js' && functionMatches.length){
      functionMatches.forEach(match => {
        functionItems.push({ index, label:match[1] + '()', startText:match[0] });
      });
    }
    if (part.type === 'css'){
      content.split('\n').forEach(line => {
        const selector = getCssSelectorName(line);
        if (selector) functionItems.push({ index, label:selector, startText:line.trim() });
      });
    }
    if (part.type === 'js' && !functionMatches.length && content.length){
      labellessItems.push({ index, label:`js-${index + 1}`, wholeBlock:true });
    }
  });
  functionItems.sort((a,b) => String(a.label).localeCompare(String(b.label)));
  labellessItems.sort((a,b) => String(a.label).localeCompare(String(b.label)));
  makeBrownLetterSections(functionItems, functionMenu);
  makeBrownLetterSections(labellessItems, labellessMenu);
  functionToggle.addEventListener('click', e => {
  e.preventDefault();
  e.stopPropagation();

  const view = document.querySelector('#codeView') ||
               document.querySelector('.code-view');

  if (!view) {
    console.warn('Code view not found');
    return;
  }

  const isHidden = view.dataset.renameHidden === 'true';
    // PARTS POPUP — LOAD SEPARATE HTML FILE

let partsFrame = document.getElementById('rename-parts-frame');

if (!partsFrame) {
  partsFrame = document.createElement('iframe');
  partsFrame.id = 'rename-parts-frame';
  partsFrame.src = './parts.html';
  partsFrame.title = 'The Parts';

  Object.assign(partsFrame.style, {
    position: 'fixed',
    top: '70px',
    left: '12px',
    width: 'calc(100% - 117px)',
    height: 'calc(100% - 160px)',
    border: 'none',
    background: 'transparent',
    zIndex: '900',
    display: 'none'
  });

  document.body.appendChild(partsFrame);
}

partsFrame.style.display = isHidden ? 'none' : 'block';

  view.style.transition = 'opacity 0.8s ease';

  if (isHidden) {
    view.style.opacity = '1';
    view.style.pointerEvents = '';
    view.dataset.renameHidden = 'false';

functionToggle.style.color = '';

  } else {
    view.style.opacity = '0';
    view.style.pointerEvents = 'none';
    view.dataset.renameHidden = 'true';

functionToggle.style.color = '#FFCC33';

  }
});

  const hazeLayer = document.createElement('div');
hazeLayer.className = 'brown-haze-layer';
wrap.appendChild(hazeLayer);
  wrap.appendChild(functionToggle);
  wrap.appendChild(labellessToggle);
  wrap.appendChild(functionMenu);
  wrap.appendChild(labellessMenu);
  document.body.appendChild(wrap);
  restoreBrownMenuScroll();
  requestAnimationFrame(updateBrownMenuFade);
  requestAnimationFrame(updateBrownHaze);
requestAnimationFrame(updateBrownLetterSelection);
}

function showRenameArrangeSection(item){
  const part = currentParts[item.index];
  if (!part || typeof part.content !== 'string') return;

  const keys = getBrownItemLineKeys(item);
  if (!keys.length) return;

  const lines = part.content.split('\n');

  let preview = document.getElementById('rename-arrange-preview');

  if (!preview){
    preview = document.createElement('div');
    preview.id = 'rename-arrange-preview';
    document.body.appendChild(preview);
  }
    const previewOpen = document.getElementById('rename-arrange-preview');

  if (previewOpen && previewOpen.dataset.itemKey ===
      `${item.index}:${item.label}`) {
    previewOpen.remove();
    return;
  }

  const rows = keys.map(key => {
    const lineNumber = Number(key.split(':')[1]);
    const line = lines[lineNumber - 1] ?? '';

    return `
      <div class="code-line" data-line="${lineNumber}">
        <span class="line-number-box">${lineNumber}</span>
        <pre>${renderCodeHTML(line)}</pre>
      </div>
    `;
  }).join('');

  preview.innerHTML = `<div class="code-lines">${rows}</div>`;
  preview.dataset.itemKey = `${item.index}:${item.label}`;
  Object.assign(preview.style, {
    position: 'fixed',
    top: '70px',
    left: '12px',
    right: '105px',
    bottom: '90px',
    overflowY: 'auto',
    overflowX: 'auto',
    zIndex: '5',
    background: 'transparent',
    pointerEvents: 'auto'
  });
}


/* REPLACE & ERASE — MULTI BLUE LETTERS */

function updateBrownLetterSelection(){
  document.querySelectorAll(
    '.brown-letter-section'
  ).forEach(section => {

    const letter = section.querySelector(
      '.brown-letter-title'
    );

    const chips = section.querySelectorAll(
      '.brown-index-chip'
    );

    const selected = [...chips].some(chip => {
      const item = chip.brownItem;
      if (!item) return false;

      return getBrownItemLineKeys(item).some(
        key => selectedLines.has(key)
      );
    });

    if (letter){
      letter.classList.toggle(
        'brown-letter-blue',
        selected
      );
    }
  });
}


/* REPLACE & ERASE — A-Z TWO COLUMN MENU */

(function(){

  const style = document.createElement('style');
  style.id = 'brown-az-grid-style';

  style.textContent = `
    body > .brown-index-wrap.brown-letter-mode {
      width: 120px !important;
      right: 8px !important;
      gap: 4px !important;
    }

    body > .brown-index-wrap .brown-index-menu {
      padding: 3px 0 !important;
      gap: 4px !important;
    }

    body > .brown-index-wrap .function-list {
      display: none !important;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-auto-rows: min-content;
      align-content: start;
      justify-content: stretch !important;
      column-gap: 5px !important;
      row-gap: 5px !important;
    }

    body > .brown-index-wrap.open-function-menu
    .function-list {
      display: grid !important;
    }

    body > .brown-index-wrap .brown-letter-section {
      width: 100% !important;
      min-width: 0 !important;
    }

    body > .brown-index-wrap .brown-letter-title {
      width: 100% !important;
      aspect-ratio: 1 / 1 !important;
      font-size: 19px !important;
      border-width: 2px !important;
      border-radius: 9px !important;
      padding: 1px !important;
      box-shadow: none !important;
    }

    body > .brown-index-wrap
    .brown-letter-section.brown-letter-empty
    .brown-letter-title {
      background: #514942 !important;
      border-color: #625b54 !important;
      color: #928981 !important;
      opacity: .65 !important;
      pointer-events: none !important;
    }

    body > .brown-index-wrap
    .brown-letter-section.brown-letter-open {
      grid-column: span 3;
    }

    body > .brown-index-wrap
    .brown-letter-section.brown-letter-open
    .brown-letter-rows {
      width: 100% !important;
    }

    body > .brown-index-wrap
    .function-menu-toggle.brown-labelless-bottom {
      order: 5 !important;
      transform: none !important;
      font-size: 10px !important;
      padding: 8px 3px !important;
    }

    body > .brown-index-wrap .function-list {
      order: 2 !important;
    }

    body > .brown-index-wrap .labelless-list {
      order: 3 !important;
    }

    body > .brown-index-wrap
    .function-menu-toggle:first-of-type {
      order: 1 !important;
    }
  `;

  document.head.appendChild(style);

  const originalBuild = buildBrownIndexBar;

  buildBrownIndexBar = function(){

    originalBuild.apply(this, arguments);

    const wrap = document.querySelector(
      'body > .brown-index-wrap.brown-letter-mode'
    );

    if (!wrap) return;

    const menu = wrap.querySelector('.function-list');
    const labelless = wrap.querySelectorAll(
      '.function-menu-toggle'
    )[1];

    if (!menu || !labelless) return;

    // Add missing alphabet letters.
    const existing = new Set(
      [...menu.querySelectorAll(
        '.brown-letter-title'
      )].map(el => el.dataset.letter)
    );

    for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ?'){

      if (existing.has(letter)) continue;

      const section = document.createElement('div');
      section.className =
        'brown-letter-section brown-letter-empty';

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'brown-letter-title';
      button.disabled = true;
      button.dataset.letter = letter;

      const span = document.createElement('span');
      span.textContent = letter;
      span.style.transform = 'translateX(1.9px)';

      button.appendChild(span);
      section.appendChild(button);
      menu.appendChild(section);
    }

    // Alphabetical ordering.
    [...menu.querySelectorAll(
      '.brown-letter-section'
    )].sort((a,b) => {

      const aLetter =
        a.querySelector('.brown-letter-title')
        ?.dataset.letter || '';

      const bLetter =
        b.querySelector('.brown-letter-title')
        ?.dataset.letter || '';

if (aLetter === '?') return 1;
if (bLetter === '?') return -1;

return aLetter.localeCompare(bLetter);

    }).forEach(section => menu.appendChild(section));

    // Move LABELLESS below A-Z.
    labelless.classList.add('brown-labelless-bottom');

    wrap.appendChild(labelless);

    // Refresh haze and fade.
    requestAnimationFrame(() => {
      updateBrownMenuFade();
      updateBrownHaze();
    });
  };

})();


/* A-Z GRID — FORCE TWO COLUMNS */

(function(){

  const style = document.createElement('style');
  style.id = 'brown-az-two-column-fix';

  style.textContent = `
    body > .brown-index-wrap.open-function-menu
    .brown-index-menu.function-list {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      grid-auto-flow: row !important;
      grid-auto-rows: min-content !important;
      align-content: start !important;
      justify-content: stretch !important;
row-gap: 0px !important;
column-gap: 2px !important;
    }

    body > .brown-index-wrap
    .function-list .brown-letter-section {
      width: 100% !important;
      min-width: 0 !important;
    }

  body > .brown-index-wrap
.function-list .brown-letter-title {
  width: 100% !important;
  aspect-ratio: 1 / 1 !important;
  font-size: 19px !important;
}
  `;

  document.head.appendChild(style);

})();
/* REPLACE & ERASE — TRUE BROWN SQUARES */

(function(){

  const style = document.createElement('style');

  style.textContent = `

    body > .brown-index-wrap
    .function-list .brown-letter-title {

width: 28px !important;
height: 28px !important;

min-width: 28px !important;
min-height: 28px !important;

max-width: 28px !important;
max-height: 28px !important;

      box-sizing: border-box !important;
      padding: 0 !important;
      margin: 0 auto !important;

      border-width: 2px !important;
      border-radius: 8px !important;

      font-size: 17px !important;
      line-height: 1 !important;

    }

  `;

  document.head.appendChild(style);

})();

/* BROWN SQUARES — GRID WIDTH FIX */

(function(){

  const style = document.createElement('style');

  style.textContent = `

body > .brown-index-wrap.open-function-menu
.brown-index-menu.function-list {

  grid-template-columns: repeat(3, 28px) !important;

  column-gap: 2px !important;
  row-gap: 9px !important;

  width: 88px !important;
  min-width: 88px !important;

  padding: 3px 0 !important;
  align-self: flex-end !important;

  transform: translateX(8px) !important;
}

  `;

  document.head.appendChild(style);

})();

/* =========================================
   REPLACE & ERASE — THE PARTS CONNECTION
   ========================================= */

(function(){

  let selectedRenameItem = null;
  let selectedSource = null;
  let selectionId = 0;


/* SEND INFORMATION TO THE PARTS IFRAME */

  function sendToParts(data){

    const frame = document.getElementById(
      "rename-parts-frame"
    );

    if (!frame || !frame.contentWindow) return;

    frame.contentWindow.postMessage(
      data,
      location.origin
    );

  }


/* DISPLAY THE SELECTED CODE */

  function displaySelectedPart(){

    const item = selectedRenameItem;

    if (!item) return;

    const part = currentParts[item.index];

    if (!part) return;

    const keys = getBrownItemLineKeys(item);

    if (!keys.length) return;

    const lines = part.content.split("\n");

    const code = keys.map(key => {

      const number = Number(
        key.split(":")[1]
      );

      return lines[number - 1] ?? "";

    }).join("\n");

    const info = getBrownRenameInfo(item);

    selectedSource = part.content;

    sendToParts({

      type: "SHOW_PART",

      selectionId: selectionId,

      name: info
        ? info.prefix + info.oldName
        : item.label,

      code: code,

      canRename: Boolean(info)

    });

  }


/* OVERRIDE THE OLD SEPARATE PREVIEW */

  showRenameArrangeSection = function(item){

    const oldPreview = document.getElementById(
      "rename-arrange-preview"
    );

    if (oldPreview) oldPreview.remove();

    selectedRenameItem = item;
    selectionId++;

    displaySelectedPart();

  };


/* PRESERVE RENAME MODE AFTER MENU REFRESH */

  const previousBuild = buildBrownIndexBar;

  buildBrownIndexBar = function(){

    previousBuild.apply(this, arguments);

    const view = document.querySelector(
      "#codeView"
    );

    if (view?.dataset.renameHidden !== "true") {
      return;
    }

    const button = document.querySelector(
      ".brown-index-wrap .function-menu-toggle"
    );

    if (button) {
      button.style.color = "#FFCC33";
    }

  };


/* RECEIVE MESSAGES FROM THE PARTS PAGE */

  window.addEventListener("message", event => {

    const frame = document.getElementById(
      "rename-parts-frame"
    );

    if (!frame) return;
    if (event.source !== frame.contentWindow) return;
    if (event.origin !== location.origin) return;

    const data = event.data;

    if (!data) return;


/* IFRAME FINISHED LOADING */

    if (data.type === "PARTS_READY") {

      displaySelectedPart();

      return;

    }


/* SAVE THE NEW NAME */

    if (data.type !== "RENAME_PART") return;

    if (frame.style.display === "none") return;

    if (!selectedRenameItem) return;

    if (data.selectionId !== selectionId) return;

    const item = selectedRenameItem;

    const part = currentParts[item.index];

    const info = getBrownRenameInfo(item);

    if (!part || !info) return;


/* PROTECT AGAINST OUTDATED CODE */

    if (part.content !== selectedSource) {

      sendToParts({

        type: "RENAME_STATUS",

        message: "Code changed. Select the part again."

      });

      return;

    }


/* VALIDATE THE NEW NAME */

    const newName = String(data.newName || "")
      .trim()
      .replace(/^[.#]/, "");

    if (!/^[A-Za-z_][A-Za-z0-9_-]*$/.test(newName)) {

      sendToParts({

        type: "RENAME_STATUS",

        message: "Enter a valid name."

      });

      return;

    }

    if (newName === info.oldName) return;


/* USE THE EXISTING RENAME ENGINE */

    renameBrownItemInCode(

      item,

      info.prefix + newName

    );


/* FIND THE UPDATED BROWN BUTTON */

    const updatedLabel = item.label.replace(

      info.prefix + info.oldName,

      info.prefix + newName

    );

    const updatedChip = [

      ...document.querySelectorAll(
        ".brown-index-chip"
      )

    ].find(chip => {

      return chip.brownItem?.index === item.index &&
        chip.brownItem?.label === updatedLabel;

    });


/* REFRESH THE ISOLATED CODE */

    if (updatedChip) {

      selectedRenameItem = updatedChip.brownItem;

      selectionId++;

      displaySelectedPart();

    } else {

      selectedRenameItem = null;

      sendToParts({
        type: "CLEAR_PART"
      });

    }

    sendToParts({

      type: "RENAME_STATUS",

      message: "Name updated."

    });

  });

})();

/* FINAL BUILD — HIDE BROWN SECTIONS */

(function(){

  const style = document.createElement('style');

  style.id = 'brown-final-build-visibility';

  style.textContent = `

    body.unified-mode > .brown-index-wrap.brown-letter-mode {
      display: none !important;
    }

  `;

  document.head.appendChild(style);

})();

/* REPLACE & ERASE — SEARCH FIELD */

(function(){

  const style = document.createElement('style');

  style.textContent = `

    body > .brown-index-wrap #codeSearch {

      display:block !important;
      flex:0 0 auto !important;
position:relative !important;
z-index:0 !important;
      width:88px !important;
      min-width:88px !important;

      height:28px !important;
      min-height:28px !important;

      border-radius:6px !important;
      align-self:flex-end !important;
      padding:0 4px !important;
      order:5 !important;

      background:#d2cec6 !important;
      color:#625c54 !important;

      border:2px solid #f8f7f4 !important;
      box-shadow:0 3px 0 rgba(0,0,0,.18) !important;

      font-size:16px !important;
      text-align:center !important;

      box-sizing:border-box !important;
      outline:none !important;

      transform:none !important;
      -webkit-appearance:none !important;
      appearance:none !important;

      touch-action:auto !important;
      user-select:text !important;
      -webkit-user-select:text !important;

    }

    #codeSearch::placeholder {
      color:#625c54 !important;
      font-size:10px;
      opacity:1 !important;
    }

  `;

  document.head.appendChild(style);

})();

/* =========================================
   REPLACE & ERASE — STARTUP COLOR REVEAL
   ========================================= */

(function(){

  let startupPlayed = false;

  const previousBuild = buildBrownIndexBar;

  buildBrownIndexBar = function(){

    previousBuild.apply(this, arguments);

    if (startupPlayed) return;

    if (document.body.classList.contains(
      'unified-mode'
    )) return;

    const squares = [...document.querySelectorAll(
      '.function-list .brown-letter-title:not(:disabled)'
    )];

    if (!squares.length) return;

    startupPlayed = true;

    if (window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches) return;

for (let i = squares.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [squares[i], squares[j]] = [squares[j], squares[i]];
}

squares.forEach((square, index) => {

      const originalStyle = getComputedStyle(square);

      const colors = {

        background: originalStyle.backgroundColor,
        border: originalStyle.borderColor,
        text: originalStyle.color,
        opacity: originalStyle.opacity

      };

      const overlay = document.createElement('span');

      Object.assign(overlay.style, {

        position: 'absolute',
        inset: '-2px',
        display: 'grid',
        placeItems: 'center',
        boxSizing: 'border-box',

        background: '#514942',
        border: '2px solid #625b54',
        borderRadius: '8px',
        color: '#928981',

        font: 'inherit',
        pointerEvents: 'none',
        zIndex: '2'

      });

      overlay.textContent = square.textContent;

      square.appendChild(overlay);

      square.animate([

        { opacity: .65 },
        { opacity: colors.opacity }

      ], {

        duration: 350,
        delay: 200 + index * 110,
        easing: 'ease-out',
        fill: 'backwards'

      });

      const reveal = overlay.animate([

        { opacity: 1 },
        { opacity: 0 }

      ], {

        duration: 350,
        delay: 200 + index * 110,
        easing: 'ease-out',
        fill: 'both'

      });

      reveal.onfinish = () => {

        overlay.remove();

      };

    });

  };

})();
