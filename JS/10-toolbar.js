// 10-toolbar.js
// Shows the REPLACE / AND / ERASE tools and the type toolbar.
// Handles bottom buttons, copy button, type buttons, and toolbar swipes.

const typePanelColors = {
  head: ["rgba(120,90,170,.20)", "rgba(120,90,170,.09)", "rgba(120,90,170,.16)"],
  html: ["rgba(180,135,20,.20)", "rgba(180,135,20,.09)", "rgba(180,135,20,.16)"],
  css: ["rgba(0,150,135,.20)", "rgba(0,150,135,.09)", "rgba(0,150,135,.16)"],
  js: ["rgba(190,120,0,.20)", "rgba(190,120,0,.09)", "rgba(190,120,0,.16)"],
  svg: ["rgba(90,60,150,.20)", "rgba(90,60,150,.09)", "rgba(90,60,150,.16)"],
  hidden: ["rgba(0,0,0,.09)", "rgba(0,0,0,.035)", "rgba(0,0,0,.10)"]
};

function setPanelColor(type){
  const c = typePanelColors[type] || ["rgba(142,103,58,.20)", "rgba(92,65,35,.10)", "rgba(105,73,38,.13)"];
  document.documentElement.style.setProperty("--type-bg-1", c[0]);
  document.documentElement.style.setProperty("--type-bg-2", c[1]);
  document.documentElement.style.setProperty("--type-border", c[2]);
}

function buildSelectedLineTools(){
  const old = document.querySelector(".selected-line-tools");
  if (old) old.remove();

  const tools = document.createElement("div");
  tools.className = "selected-line-tools";
  tools.innerHTML = `
    <button type="button" class="selected-replace-btn">REPLACE</button>
    <button type="button" class="selected-and-btn">AND</button>
    <button type="button" class="selected-erase-btn">ERASE</button>
  `;

  tools.querySelector(".selected-replace-btn").addEventListener("click", e => {
    e.stopPropagation();
    pasteIntoSelectedLines();
  });

  tools.querySelector(".selected-and-btn").addEventListener("click", e => {
    e.stopPropagation();
    addBetweenSelectedLines();
  });

  tools.querySelector(".selected-erase-btn").addEventListener("click", e => {
    e.stopPropagation();
    eraseSelectedLines();
  });

  document.body.appendChild(tools);
  updateSelectedLineTools();
}

function updateSelectedLineTools(){
  const tools = document.querySelector(".selected-line-tools");
  if (!tools) return;

  tools.classList.toggle("show-selected-tools", selectedLines.size > 0);

const undoBtn = document.getElementById("replace-erase-undo-button");
const redoBtn = document.getElementById("replace-erase-redo-button");

if (undoBtn) {
  undoBtn.style.visibility = selectedLines.size > 0 ? "hidden" : "";
}

if (redoBtn) {
  redoBtn.style.visibility = selectedLines.size > 0 ? "hidden" : "";
}

let copyBtn = document.getElementById("replace-erase-copy-button");

if (!copyBtn) {
  copyBtn = document.createElement("button");
  copyBtn.id = "replace-erase-copy-button";
  copyBtn.type = "button";
  copyBtn.textContent = "COPY";

  copyBtn.style.cssText = `
    position: fixed;
    right: 18px;
    bottom: 18px;
    z-index: 999999;
    width: 88px;
    height: 46px;
    padding: 0;
    border: 2px solid #fff;
    border-radius: 6px;
    color: #111;
    background: #deded7;
    font: 900 12px Arial, sans-serif;
    box-shadow: 0 4px 0 rgba(0,0,0,.55);
  `;

copyBtn.addEventListener("pointerdown", e => {
  e.stopPropagation();
});

copyBtn.addEventListener("click", async e => {
  e.stopPropagation();

  if (!selectedLines.size) return;

  const groups = getSelectedLineGroups();
  const output = [];

  Object.keys(groups)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach(blockIndex => {
      const part = currentParts[blockIndex];
      if (!part) return;

      const lines = part.content.split("\n");

      groups[blockIndex].forEach(lineNumber => {
        output.push(lines[lineNumber - 1]);
      });
    });

  try {
    await navigator.clipboard.writeText(
      output.join("\n")
    );

    copyBtn.textContent = "COPIED";

    setTimeout(() => {
      copyBtn.textContent = "COPY";
    }, 1200);

  } catch (err) {
    alert("Copy failed.");
  }
});

  document.body.appendChild(copyBtn);
}

copyBtn.style.display =
  selectedLines.size > 0 ? "block" : "none";

  const andBtn = tools.querySelector(".selected-and-btn");
  if (!andBtn) return;

  const selected = [...selectedLines].map(key => {
    const [block, line] = key.split(":").map(Number);
    return { block, line };
  });

  const canAnd =
    selected.length === 2 &&
    selected[0].block === selected[1].block &&
    Math.abs(selected[0].line - selected[1].line) === 1;

  andBtn.disabled = !canAnd;
  andBtn.classList.toggle("and-ready", canAnd);
}

function buildTypeToolbar(){
  const bar = document.createElement("div");
  bar.className = "type-toolbar";

  ["head", "html", "css", "js", "svg", "hidden"].forEach(type => {
    const button = document.createElement("button");
    button.className = `type-tool type-tool-${type}`;
    button.dataset.type = type;
    button.textContent = type === "hidden" ? "SRC" : type.toUpperCase();
    button.classList.toggle("active-tool", activeType === type);

    const count = currentParts.filter(part => part && part.type === type).length;

    if (!count){
      button.classList.add("type-tool-empty");
      button.disabled = true;
    }

    button.addEventListener("click", e => {
      e.stopPropagation();

      const indexes = currentParts
        .map((part, index) => part && part.type === type ? index : null)
        .filter(index => index !== null);

      if (!indexes.length) return;

      /*
        A type tap is a command:
        select that type, open its blocks, and center the first one.
      */
      expandedBlocks.clear();
      indexes.forEach(index => expandedBlocks.add(index));
      activeType = type;
      setPanelColor(type);

      renderBlockMode();
    });

    bar.appendChild(button);
  });

  
const oldBar = document.querySelector(".type-toolbar");
if (oldBar) oldBar.remove();

document.body.appendChild(bar);
}

function enableToolbarSwipe(){
  const bar = document.querySelector(".type-toolbar");
  if (!bar) return;

  let startX = 0;
  let dx = 0;
  let dragging = false;
  let swipeStarted = false;
  let litButton = null;

  function clearSwipeLight(){
    if (litButton){
      litButton.classList.remove("swipe-lit");
      litButton = null;
    }
  }

  function updateSwipeLight(x, y){
    const element = document.elementFromPoint(x, y);
    const button = element && element.closest(".type-tool");

    const nextButton =
      button && bar.contains(button) ? button : null;

    if (nextButton === litButton) return;

    clearSwipeLight();

    if (nextButton){
      nextButton.classList.add("swipe-lit");
      litButton = nextButton;
    }
  }

  bar.addEventListener("pointerdown", e => {
    closeOtherEditors();
    startX = e.clientX;
    dx = 0;
    dragging = true;
    swipeStarted = false;
    clearSwipeLight();
    bar.setPointerCapture(e.pointerId);
  });

  bar.addEventListener("pointermove", e => {
    if (!dragging) return;

    dx = e.clientX - startX;

    if (!swipeStarted && Math.abs(dx) > 10){
      swipeStarted = true;
    }

    if (swipeStarted){
      updateSwipeLight(e.clientX, e.clientY);
    }
  });

  bar.addEventListener("pointerup", () => {
    if (!dragging) return;

    dragging = false;
    clearSwipeLight();

if (dx > 70) copyFinalBuild();
    if (dx < -70) undoLastChange();
  });

  bar.addEventListener("pointercancel", () => {
    dragging = false;
    clearSwipeLight();
  });
}
