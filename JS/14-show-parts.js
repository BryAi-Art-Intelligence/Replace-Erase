// 14-show-parts.js
// Draws the code pieces, line numbers, toolbar, and views.
// This is what makes the separated code visible and touchable.

function getBlockType(block){
  if (block.classList.contains("type-head")) return "head";
  if (block.classList.contains("type-hidden")) return "hidden";
  if (block.classList.contains("type-html")) return "html";
  if (block.classList.contains("type-css")) return "css";
  if (block.classList.contains("type-js")) return "js";
  if (block.classList.contains("type-svg")) return "svg";
  return null;
}

// Matches the original code-view fade: fully transparent 62px above its bottom.
// Test the actual touch point as well as the button's position, so a tall
// line-number hitbox cannot select a line through the invisible region.
function lineNumberIsVisible(button, y){
  if (!button || !codeView.contains(button)) return false;
  const view = codeView.getBoundingClientRect();
  const rect = button.getBoundingClientRect();
  const fadeBottom = view.bottom - 118;
  const visibleTop = Math.max(view.top, rect.top);
  const visibleBottom = Math.min(fadeBottom, rect.bottom);
  if (visibleBottom <= visibleTop) return false;
  if (typeof y === 'number') return y >= visibleTop && y < visibleBottom;
  return true;
}

// Keep faded-out line-number hitboxes from intercepting toolbar gestures.
// Recalculate after scrolling and after the code is rebuilt.
function updateLineNumberTouchZones(){
  const view = codeView.getBoundingClientRect();
  const cutoff = view.bottom - 118; // approximately 15% opacity in the fade
  codeView.querySelectorAll(".line-number-box").forEach(button => {
    const rect = button.getBoundingClientRect();
    const usable = rect.bottom > view.top && rect.top < cutoff;
    button.style.pointerEvents = usable ? "" : "none";
  });
}


function installLineNumberTouchZones(){
  if (codeView.dataset.lineTouchZonesInstalled === "true") return;
  codeView.dataset.lineTouchZonesInstalled = "true";

  let pending = false;
  let scrollTimer;

  codeView.addEventListener("scroll", () => {

    // Reveal sharp code and hide swipe toolbar
    codeView.classList.add("is-scrolling");

    clearTimeout(scrollTimer);

    scrollTimer = setTimeout(() => {
      codeView.classList.remove("is-scrolling");
      updateLineNumberTouchZones();
    }, 650);

    if (pending) return;
    pending = true;

    requestAnimationFrame(() => {
      pending = false;
      updateLineNumberTouchZones();
    });

  }, { passive:true });

  window.addEventListener("resize", updateLineNumberTouchZones);
}


function enableLineNumberToggle(){
  const buttons = [...codeView.querySelectorAll(".line-number-box")];

  let active = false;
  let mode = "add";
  let pointerId = null;
  let touched = new Set();
let originalSelection = new Set();
let anchorIndex = -1;

  let fingerX = 0;
  let fingerY = 0;
  let scrollFrame = null;

  // AUTO-SCROLL ADJUSTMENTS
  const edgeZone = 55;
  const maxSpeed = 12;
  const bottomCutoff = 118;

function applyButton(button, y){
  if (!lineNumberIsVisible(button, y)) return;

  const currentIndex = buttons.indexOf(button);

  if (currentIndex === -1) return;

  if (anchorIndex === -1){
    anchorIndex = currentIndex;
  }

  const start = Math.min(anchorIndex, currentIndex);
  const end = Math.max(anchorIndex, currentIndex);

  buttons.forEach((btn, index) => {
    const key = `${btn.dataset.block}:${btn.dataset.line}`;

    let selected = originalSelection.has(key);

    if (index >= start && index <= end){
      selected = mode === "add";
    }

    if (selected){
      selectedLines.add(key);
    }else{
      selectedLines.delete(key);
    }

    const row = btn.closest(".code-line");

    if (row){
      row.classList.toggle("selected-line", selected);
    }
  });

  updateSelectedLineTools();
  updateBrownLetterSelection();
}

function buttonFromPoint(x, y){
  return buttons.find(button => {
    const rect = button.getBoundingClientRect();

    return (
      y >= rect.top &&
      y < rect.bottom &&
      lineNumberIsVisible(button, y)
    );
  }) || null;
}

function applyRange(x, startY, endY){
  const view = codeView.getBoundingClientRect();

  const y = Math.max(
    view.top + 1,
    Math.min(
      view.bottom - bottomCutoff - 1,
      endY
    )
  );

  const button = buttonFromPoint(x, y);

  if (button){
    applyButton(button, y);
  }
}

  function autoScroll(){
    scrollFrame = null;

    if (!active) return;

    const view = codeView.getBoundingClientRect();
    const top = view.top;
    const bottom = view.bottom - bottomCutoff;

    let speed = 0;

    if (fingerY > bottom - edgeZone){
      const strength = Math.min(
        1,
        (fingerY - (bottom - edgeZone)) / edgeZone
      );

      speed = Math.max(
        1,
        strength * maxSpeed
      );
    }

    else if (fingerY < top + edgeZone){
      const strength = Math.min(
        1,
        ((top + edgeZone) - fingerY) / edgeZone
      );

      speed = -Math.max(
        1,
        strength * maxSpeed
      );
    }

    if (speed !== 0){
      const selectionY = Math.max(
        top + 1,
        Math.min(bottom - 1, fingerY)
      );

      const previousScroll = codeView.scrollTop;

      codeView.scrollTop += speed;

      const movement =
        codeView.scrollTop - previousScroll;

      if (movement !== 0){
        updateLineNumberTouchZones();

        applyRange(
          fingerX,
          selectionY - movement,
          selectionY
        );
      }
    }

    scrollFrame = requestAnimationFrame(autoScroll);
  }

  function stopSelection(){
    active = false;
    pointerId = null;
    touched = new Set();

    if (scrollFrame !== null){
      cancelAnimationFrame(scrollFrame);
      scrollFrame = null;
    }
  }

buttons.forEach(button => {

    let handledByPointer = false;

    button.addEventListener("pointerdown", e => {

      handledByPointer = false;
      if (active) return;

      if (!lineNumberIsVisible(button, e.clientY)){
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const key =
        `${button.dataset.block}:${button.dataset.line}`;

active = true;
pointerId = e.pointerId;
touched = new Set();

originalSelection = new Set(selectedLines);
anchorIndex = buttons.indexOf(button);

      mode = selectedLines.has(key)
        ? "remove"
        : "add";

      fingerX = e.clientX;
      fingerY = e.clientY;

      button.setPointerCapture(e.pointerId);

applyButton(button, e.clientY);

handledByPointer = true;

scrollFrame = requestAnimationFrame(autoScroll);
    });

    button.addEventListener("pointermove", e => {
      if (!active || e.pointerId !== pointerId){
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const previousY = fingerY;

      fingerX = e.clientX;
      fingerY = e.clientY;

      applyRange(
        fingerX,
        previousY,
        fingerY
      );

      applyButton(
        buttonFromPoint(fingerX, fingerY),
        fingerY
      );
    });

    button.addEventListener("pointerup", e => {
      if (e.pointerId !== pointerId) return;

      stopSelection();

      try{
        button.releasePointerCapture(e.pointerId);
      }catch(err){}
    });

    button.addEventListener("pointercancel", e => {
      if (e.pointerId !== pointerId) return;

      stopSelection();

      try{
        button.releasePointerCapture(e.pointerId);
      }catch(err){}
    });

    button.addEventListener("lostpointercapture", e => {
      if (e.pointerId !== pointerId) return;

      stopSelection();
    });

button.addEventListener("click", e => {
  e.preventDefault();
  e.stopPropagation();

  if (!handledByPointer && lineNumberIsVisible(button)){

    const key =
      `${button.dataset.block}:${button.dataset.line}`;

    const selected = !selectedLines.has(key);

    if (selected){
      selectedLines.add(key);
    }else{
      selectedLines.delete(key);
    }

    button.closest(".code-line")
      ?.classList.toggle("selected-line", selected);

    updateSelectedLineTools();
    updateBrownLetterSelection();
  }

  handledByPointer = false;
});

  });
}

function enableSectionTapSelect(){
  const sections = [...codeView.querySelectorAll(".code-section")];

  sections.forEach(section => {
    section.addEventListener("click", e => {
      if (document.body.classList.contains("unified-mode")) return;
      if (e.target.closest(".block-editor")) return;
      if (e.target.closest(".function-line")) return;
      if (e.target.closest(".line-number-box")) return;
      if (e.target.closest(".selected-line-tools")) return;

      const index = Number(section.dataset.index);
      const block = section.querySelector(".code-block");
      if (!block) return;

      if (e.target.closest(".section-label")) return;

      if (!expandedBlocks.has(index)){
        expandedBlocks.add(index);
        renderBlockMode();
        return;
      }

      if (block.classList.contains("editing-block")) return;
      if (activeType && getBlockType(block) !== activeType) return;

      closeOtherEditors(block);

      codeView.querySelectorAll(".code-block.selected-block").forEach(other => {
        if (other !== block && !other.classList.contains("editing-block")){
          other.classList.remove("selected-block");
        }
      });

      block.classList.add("selected-block");
      block.classList.remove("dragging-block");
      block.style.transform = "";
      block.style.opacity = "";

      clearTextSelection();
    });
  });
}

function cleanSelectedLines(){
  const validKeys = new Set();

  currentParts.forEach((part, blockIndex) => {
    if (!part || typeof part.content !== "string") return;

    const lineCount = part.content.split("\n").length;

    for (let i = 1; i <= lineCount; i++){
      validKeys.add(`${blockIndex}:${i}`);
    }
  });

  selectedLines = new Set([...selectedLines].filter(key => validKeys.has(key)));
}
function enableLineNumberValueDrag(){
  codeView.querySelectorAll(".line-number-box").forEach(button => {
    let startY = 0;
    let startValue = 0;
    let lastValue = 0;
    let blockIndex = 0;
    let lineIndex = 0;
    let lineText = "";
    let changed = false;

    button.addEventListener("pointerdown", e => {
      if (!lineNumberIsVisible(button, e.clientY)) return;
      const row = button.closest(".code-line");
      if (!row) return;

      blockIndex = Number(button.dataset.block);
      lineIndex = Number(button.dataset.line) - 1;

      const part = currentParts[blockIndex];
      if (!part || typeof part.content !== "string") return;

      const lines = part.content.split("\n");
      lineText = lines[lineIndex];

      const match = lineText.match(/:\s*(-?\d+(?:\.\d+)?)(px|rem|em|%)/);
      if (!match) return;

      e.preventDefault();
      e.stopPropagation();

      startY = e.clientY;
      startValue = Number(match[1]);
      lastValue = startValue;

      button.setPointerCapture(e.pointerId);
    });

    button.addEventListener("pointermove", e => {
      if (!button.hasPointerCapture(e.pointerId)) return;

      const row = button.closest(".code-line");
      const part = currentParts[blockIndex];
      if (!row || !part) return;

      const match = lineText.match(/:\s*(-?\d+(?:\.\d+)?)(px|rem|em|%)/);
      if (!match) return;

      const movement = Math.round((startY - e.clientY) / 4);
      const nextValue = Math.max(0, startValue + movement);

      if (nextValue === lastValue) return;
      lastValue = nextValue;
      changed = true;

      const lines = part.content.split("\n");
      lines[lineIndex] = lineText.replace(
        /(:\s*)(-?\d+(?:\.\d+)?)(px|rem|em|%)/,
        `$1${nextValue}$3`
      );

      part.content = lines.join("\n");
      renderBlockMode();
    });

    button.addEventListener("pointerup", e => {
      if (changed) saveUndoState();
      changed = false;

      try {
        button.releasePointerCapture(e.pointerId);
      } catch(err){}
    });
  });
}
function renderBlockMode(animated = false){
  closeOtherEditors();

  document.body.classList.remove("unified-mode");

  scene.classList.add("hidden");
  codeView.classList.remove("hidden");
  codeView.classList.toggle("fade-in-blocks", animated);

  cleanSelectedLines();

  const scrollY = codeView.scrollTop;
  const activeElement = document.activeElement;

  let html = "";

  currentParts.forEach((part, index) => {
    if (!part) return;
    if (
      activeType !== "all" &&
      (!activeType || part.type !== activeType)
    ) return;

    const isExpanded = expandedBlocks.has(index);
    const blockMinClass = isExpanded ? "" : " minimized-block";

    html += `
      <section class="code-section"
        data-type="${part.type}"
        data-section-id="${part.type}-${index}"
        data-index="${index}">
        <div class="section-body">
          <div class="code-block type-${part.type}${blockMinClass}" data-index="${index}">
            ${renderCodeBlockHTML(part.content, index, !isExpanded)}
          </div>
        </div>
      </section>
    `;

    html += `<div class="insert-gap" data-insert-index="${index + 1}"></div>`;
  });

  codeView.innerHTML = html;
  buildBrownIndexBar();

  requestAnimationFrame(() => {
    codeView.scrollTop = scrollY;
    updateLineNumberTouchZones();
    if (activeElement && activeElement.blur) activeElement.blur();
  });

  buildTypeToolbar();
  buildSelectedLineTools();
  enableToolbarSwipe();
  enableInsertGapSwipe();
  enableSectionTapSelect();
  enableLineNumberToggle();
  installLineNumberTouchZones();
  requestAnimationFrame(updateLineNumberTouchZones);
}

function renderSeparatedBlocks(text){
  currentParts = splitCode(text);
  activeType = "all";
  selectedLines = new Set();
  expandedBlocks = new Set(
    currentParts.map((part, index) => index)
  );
  setPanelColor(null);
  renderBlockMode();
}

function renderColorSwatches(line){
  const tokens = String(line).match(
    /#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\)|\b(?:transparent|currentColor|black|white|red|blue|green|yellow|orange|purple|gray|grey)\b/g
  ) || [];

  const uniqueTokens = [...new Set(tokens)];

  return uniqueTokens.map(token => {
    const safeToken = token.replaceAll('"', "&quot;");
    return '<span class="color-swatch" style="background:' + safeToken + '" title="' + safeToken + '" aria-label="Color ' + safeToken + '"></span>';
  }).join("");
}

function renderCodeBlockHTML(text, blockIndex, collapsed = false){
  const lines = String(text).split("\n");

  const visibleLines = colorOnlyMode
    ? lines
        .map((line, index) => ({ line, index }))
        .filter(item => /color|background|border.*color|fill|stroke|shadow|opacity|gradient|filter/i.test(item.line))
    : lines.map((line, index) => ({ line, index }));


  if (collapsed){
    const preview = lines.find(line => line.trim()) || "(empty block)";

    return `
      <div class="collapsed-preview">
        <span>${lines.length} lines</span>
        <pre>${renderCodeHTML(preview.slice(0, 140))}</pre>
      </div>
    `;
  }

  const rows = visibleLines.map(item => {
    const line = item.line;
    const lineNumber = item.index + 1;

const displayNumber = currentParts
  .slice(0, blockIndex)
  .reduce((total, part) => {
    return total + part.content.split("\n").length;
  }, 0) + lineNumber;

    const key = `${blockIndex}:${lineNumber}`;
    const selected = selectedLines.has(key) ? " selected-line" : "";

    return `
      <div class="code-line${selected}${/background(?:-color)?\\s*:/i.test(line) ? " color-background-line" : ""}" data-line="${lineNumber}">
        <button class="line-number-box" data-block="${blockIndex}" data-line="${lineNumber}" type="button">
                  ${displayNumber}
        </button>
        ${colorOnlyMode ? `<span class="color-swatches">${renderColorSwatches(line)}</span>` : ""}
        <pre>${renderCodeHTML(line)}</pre>
      </div>
    `;
  }).join("");

  return `<div class="code-lines">${rows}</div>`;
}

function renderCodeHTML(text){
  let html = escapeHTML(text);

  html = html.replace(
    /(^|\n)(function\s+[A-Za-z0-9_$]+\s*\([^)]*\)\s*\{)/g,
    '$1<span class="function-line" data-select-type="brace">$2</span>'
  );

  html = html.replace(
    /(^|\n)(\s*(?!(?:from|to|\d+%|@media|@supports|@font-face)\b)(?:[.#]?[A-Za-z][A-Za-z0-9_-]*(?:\s*,\s*[.#]?[A-Za-z][A-Za-z0-9_-]*)*|\[[^\n{}]+\]|@keyframes\s+[^\n{}]+|[.#][^\n{}]+)\s*\{\s*)/g,
    '$1<span class="function-line" data-select-type="brace">$2</span>'
  );

  return html;
}

function escapeHTML(text){
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/* CODE — RIGHT EDGE FADE */

(function(){

  const style = document.createElement('style');

  style.textContent = `

    #codeView .code-line pre {


      -webkit-mask-image: linear-gradient(
        to right,
        black 0%,
        black calc(100% - 35px),
        transparent 100%
      );

      mask-image: linear-gradient(
        to right,
        black 0%,
        black calc(100% - 35px),
        transparent 100%
      );

    }

  `;

  document.head.appendChild(style);

})();


/* CODE REVEAL — FREE FOCAL ZOOM */

(function(){

  const HOLD_TIME = 400;
  const MOVE_LIMIT = 8;
  const MIN_ZOOM = 0.35;
  const ZOOM_DISTANCE = 240;

  let timer = null;
  let finger = null;

  let startX = 0;
  let startY = 0;

  let lastX = 0;
  let lastY = 0;

  let activated = false;
  let zooming = false;

  let suppressClickUntil = 0;

  let zoom = 1;
  let anchorRow = null;

  let anchorX = 0;
  let anchorY = 0;

  function setZoom(value){

    zoom = Math.max(
      MIN_ZOOM,
      Math.min(1, value)
    );

    codeView.style.setProperty(
      "--code-reveal-zoom", zoom
    );

  }

  function cancelHold(){

    clearTimeout(timer);
    timer = null;

  }

  function resetHold(){

    cancelHold();

    finger = null;
    activated = false;
    zooming = false;
    anchorRow = null;

  }

  codeView.addEventListener("touchstart", e => {

    if (
      document.body.classList.contains("unified-mode")
    ) return;

    if (e.touches.length !== 1) return;

    if (!e.target.closest(".code-line pre")) return;

    if (e.target.closest(
      ".line-number-box, .block-editor, .brown-index-wrap"
    )) return;

    resetHold();

    suppressClickUntil = 0;

    const touch = e.changedTouches[0];

    finger = touch.identifier;

    startX = touch.clientX;
    startY = touch.clientY;

    lastX = startX;
    lastY = startY;

    anchorRow = e.target.closest(".code-line");

    timer = setTimeout(() => {

      activated = true;

      const revealed = document.body.classList.toggle(
        "code-reveal"
      );

      if (revealed){

        zooming = true;

        if (anchorRow){

          const rect =
            anchorRow.getBoundingClientRect();

          anchorX =
            (startX - rect.left) / zoom;

          anchorY =
            (startY - rect.top) / zoom;

        }

      }else{

        zooming = false;

        setZoom(1);

        codeView.scrollLeft = 0;

      }

      timer = null;

    }, HOLD_TIME);

  }, { passive:true });

  window.addEventListener("touchmove", e => {

    if (finger === null) return;

    const touch = Array.from(e.touches).find(
      t => t.identifier === finger
    );

    if (!touch) return;

    if (activated){

      if (e.cancelable){
        e.preventDefault();
      }

      if (zooming){

        const deltaY =
          touch.clientY - lastY;

        const nextZoom =
          zoom - deltaY / ZOOM_DISTANCE;

        setZoom(nextZoom);

        if (
          anchorRow &&
          anchorRow.isConnected
        ){

          const rect =
            anchorRow.getBoundingClientRect();

          const focalX =
            rect.left + anchorX * zoom;

          const focalY =
            rect.top + anchorY * zoom;

          codeView.scrollLeft +=
            focalX - touch.clientX;

          codeView.scrollTop +=
            focalY - touch.clientY;

        }else{

          codeView.scrollLeft -=
            touch.clientX - lastX;

        }

        lastX = touch.clientX;
        lastY = touch.clientY;

        updateLineNumberTouchZones();

      }

      return;

    }

    const distance = Math.hypot(
      touch.clientX - startX,
      touch.clientY - startY
    );

    if (distance > MOVE_LIMIT){

      resetHold();

    }

  }, { passive:false, capture:true });

  window.addEventListener("touchend", e => {

    if (finger === null) return;

    const ended = Array.from(e.changedTouches).some(
      t => t.identifier === finger
    );

    if (!ended) return;

    if (activated){

      suppressClickUntil = Date.now() + 500;

    }

    resetHold();

  });

  window.addEventListener("touchcancel", resetHold);

  codeView.addEventListener("click", e => {

    if (
      activated ||
      Date.now() < suppressClickUntil
    ){

      e.preventDefault();
      e.stopImmediatePropagation();

      suppressClickUntil = 0;

    }

  }, true);

  codeView.addEventListener("contextmenu", e => {

    if (e.target.closest(".code-line pre")){

      e.preventDefault();

    }

  });

  codeView.addEventListener("scroll", () => {

    if (!activated){

      resetHold();

    }

  }, { passive:true });

  window.addEventListener("blur", resetHold);

})();
