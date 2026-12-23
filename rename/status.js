
/* status/status.js */

function setupStatus() {
  if (!status) return;

  status.addEventListener("click", e => {
    e.stopPropagation();

    statusWasPressed = true;

    status.classList.remove("status-faded");
    status.classList.toggle("status-green");
  });
}

function fadeStatusAfterPaste() {
  const privacyData = document.getElementById("privacy-data");

  if (privacyData) {
    privacyData.classList.add("status-faded");
  }

  if (statusWasPressed && status) {
    status.classList.add("status-faded");
  }
}
