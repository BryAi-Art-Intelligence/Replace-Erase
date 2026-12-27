// 4-separator.js
// Splits the pasted code into usable pieces.
// Separates full code into HTML, CSS, JS, SVG, head, and hidden source pieces.

function isStandaloneJS(text){
  const trimmed = text.trim();

  const startsLikeHTML =
    /^<!doctype|^<html|^<head|^<body|^<div|^<style|^<script|^<svg/i.test(trimmed);

  if (startsLikeHTML) return false;

  const withoutOpeningComments = trimmed
    .replace(/^\s*\/\/.*(?:\n|$)/gm, "")
    .replace(/^\s*\/\*[\s\S]*?\*\/\s*/g, "")
    .trim();

  const startsLikeJS =
    /^(const|let|var|function|async function|class)\b/.test(withoutOpeningComments);

  const hasJSStructure =
    /\bfunction\s+[A-Za-z0-9_$]+\s*\(/.test(trimmed) ||
    /\bconst\s+[A-Za-z0-9_$]+\s*=/.test(trimmed) ||
    /\blet\s+[A-Za-z0-9_$]+\s*=/.test(trimmed) ||
    /\bvar\s+[A-Za-z0-9_$]+\s*=/.test(trimmed) ||
    /\bclass\s+[A-Za-z0-9_$]+\b/.test(trimmed) ||
    /\b(document|window|console)\s*\./.test(trimmed) ||
    /=>/.test(trimmed) ||
    /addEventListener\s*\(/.test(trimmed) ||
    /querySelector\s*\(/.test(trimmed);

  return hasJSStructure && startsLikeJS;
}

function isStandaloneCSS(text){
  const trimmed = text.trim();

  const startsLikeHTML =
    /^<!doctype|^<html|^<head|^<body|^<div|^<style|^<script|^<svg/i.test(trimmed);

  const hasJSStructure =
    /\bfunction\s+[A-Za-z0-9_$]+\s*\(/.test(trimmed) ||
    /\bdocument\.getElementById\b/.test(trimmed) ||
    /\bconst\s+[A-Za-z0-9_$]+\s*=/.test(trimmed) ||
    /\blet\s+[A-Za-z0-9_$]+\s*=/.test(trimmed) ||
    /\bvar\s+[A-Za-z0-9_$]+\s*=/.test(trimmed);

  const hasCSSBlock =
    /[.#a-zA-Z0-9_*:\-\s,[\]="'>]+?\s*\{[\s\S]*?\}/.test(trimmed);

  const hasCSSProp =
    /^[a-z-]+\s*:\s*[^;]+;?$/i.test(trimmed);

  const hasCSSOpenBlock =
    /^[.#]?[a-zA-Z0-9_-]+\s*\{\s*$/i.test(trimmed);

  const hasAtRule =
    /^@(media|keyframes|supports|font-face)\b/i.test(trimmed);

  return !startsLikeHTML && !hasJSStructure && (
    hasCSSBlock ||
    hasCSSProp ||
    hasCSSOpenBlock ||
    hasAtRule
  );
}

function splitCode(text){
  text = removePasteJunk(text);

  if (isStandaloneJS(text)) return [{ type:"js", content:text.trim() }];
  if (isStandaloneCSS(text)) return [{ type:"css", content:text.trim() }];

  const parts = [];
  const headMatch = text.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);

  if (headMatch){
    let headContent = headMatch[1];
    let extractedFromHead = "";

    headContent = headContent.replace(
      /<style\b[^>]*>[\s\S]*?<\/style>|<script\b[^>]*>[\s\S]*?<\/script>|<svg\b[\s\S]*?<\/svg>/gi,
      match => {
        extractedFromHead += "\n" + match + "\n";
        return "";
      }
    );

    const cleanHead = headContent.trim();
    if (cleanHead) parts.push({ type:"head", content:cleanHead });

    text = text.replace(headMatch[0], "\n" + extractedFromHead + "\n");
  }

  const regex =
    /(<style\b[^>]*>[\s\S]*?<\/style>)|(<script\b[^>]*>[\s\S]*?<\/script>)|(<svg\b[\s\S]*?<\/svg>)/gi;

  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null){
    const before = text.slice(lastIndex, match.index).trim();
    if (before) pushCleanHTML(parts, before);

    const full = match[0];

    if (/^<style/i.test(full)){
      parts.push({
        type:"css",
        content:full.replace(/<style\b[^>]*>/i, "").replace(/<\/style>/i, "").trim()
      });
    } else if (/^<script/i.test(full)){
      if (/\bsrc\s*=/.test(full)){
        parts.push({ type:"hidden", content:full.trim() });
      } else {
        parts.push({
          type:"js",
          content:full.replace(/<script\b[^>]*>/i, "").replace(/<\/script>/i, "").trim()
        });
      }
    } else if (/^<svg/i.test(full)){
      parts.push({ type:"svg", content:full.trim() });
    }

    lastIndex = regex.lastIndex;
  }

  const after = text.slice(lastIndex).trim();
  if (after) pushCleanHTML(parts, after);

  return parts;
}

// Multiple paste mode — paste at the bottom of 2-start-page.js
(() => {
  let collecting = false;
  let queue = [];
  let opening = false;
  const originalBuild = buildStartUI;
  const originalLoad = beginCodeLoad;
  const originalSplit = splitCode;

  buildStartUI = function (...args) {
    collecting = false;
    queue = [];
    opening = false;
    return originalBuild.apply(this, args);
  };

  beginCodeLoad = function (text) {
    if (opening) return;
    if (!collecting) {
      opening = true;
      return originalLoad(text);
    }
    if (!String(text).trim()) return;
    queue.push(String(text));
    if (pasteBox) pasteBox.textContent = '';
    const hint = stack.querySelector('.paste-hint');
    if (hint) hint.textContent = `${queue.length} collected — tap & when done`;
  };

  document.addEventListener('click', function (event) {
    const amp = event.target.closest('.ghost-amp');
    if (!amp || !stack.contains(amp) || opening) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const hint = stack.querySelector('.paste-hint');
    if (!collecting) {
      collecting = true;
      amp.textContent = '&';
      if (hint) hint.textContent = 'Paste multiple parts — tap & when done';
      return;
    }
    collecting = false;
    amp.textContent = 'and';
    if (!queue.length) {
      if (hint) hint.textContent = 'Tap here, then paste code or picture';
      return;
    }
    const batch = queue.slice();
    queue = [];
    opening = true;
    const combined = batch.join('\n\n');
    // The existing loader calls splitCode after its fade animation.
    // Intercept that one call and split each original paste independently.
    splitCode = function (text) {
      if (text !== combined) return originalSplit(text);
      splitCode = originalSplit;
      return batch.flatMap(part => originalSplit(part));
    };
    originalLoad(combined);
  }, true);
})();
