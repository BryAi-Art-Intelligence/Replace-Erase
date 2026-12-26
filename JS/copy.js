(function () {
  "use strict";

  function initCopy() {
    if (document.getElementById("replace-erase-copy-button")) return;

    const button = document.createElement("button");
    button.id = "replace-erase-copy-button";
    button.type = "button";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy selected lines");
    document.body.appendChild(button);

    function update() {
      const active = typeof selectedLines !== "undefined" && selectedLines.size > 0;
      document.body.classList.toggle("re-copy-active", active);
      if (!active) button.textContent = "Copy";
    }

    let feedbackTimer;
    button.addEventListener("pointerdown", e => e.preventDefault());
    button.addEventListener("click", async e => {
      e.stopPropagation();
      if (typeof selectedLines === "undefined" || !selectedLines.size) return;

      const groups = getSelectedLineGroups();
      const output = [];
      Object.keys(groups).map(Number).sort((a, b) => a - b).forEach(index => {
        const part = currentParts[index];
        if (!part) return;
        const lines = part.content.split("\n");
        groups[index].forEach(number => {
          if (number >= 1 && number <= lines.length) output.push(lines[number - 1]);
        });
      });
      if (!output.length) return;

      try {
        await navigator.clipboard.writeText(output.join("\n"));
        button.textContent = "Copied";
      } catch (error) {
        button.textContent = "Failed";
      }
      clearTimeout(feedbackTimer);
      feedbackTimer = setTimeout(() => { button.textContent = "Copy"; }, 1200);
    });

    // Read the live selection, even when the main app replaces its Set.
    update();
    setInterval(update, 80);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCopy);
  } else {
    initCopy();
  }
}());
