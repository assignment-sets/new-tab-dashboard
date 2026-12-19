const copyStatus = document.getElementById("copy-status");

document.querySelectorAll("[data-copy-text]").forEach((btn) => {
  let timer = 0;
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copyText || "";
    const label = btn.querySelector(".copy-label");
    try {
      await navigator.clipboard.writeText(text);
      btn.classList.add("is-copied");
      if (label) label.textContent = "Copied";
      if (copyStatus) copyStatus.textContent = `Copied ${text}`;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        btn.classList.remove("is-copied");
        if (label) label.textContent = "Copy";
      }, 1800);
    } catch {
      const address = document.querySelector(".contact-email-link");
      if (address) window.getSelection()?.selectAllChildren(address);
      if (label) label.textContent = "Copy manually";
      if (copyStatus) copyStatus.textContent = `Copy failed. Select ${text} manually.`;
    }
  });
});
