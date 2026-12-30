import type { CvProfileKey } from "../../lib/cv-builder";

/** Builds the chosen CV as a .docx in the browser; `docx` loads on first use. */

const menu = document.querySelector<HTMLDetailsElement>("[data-download-cv]");
const status = menu?.querySelector<HTMLElement>("[data-status]");

if (menu && status) {
  const buttons = [...menu.querySelectorAll<HTMLButtonElement>("[data-profile]")];

  /** Closing hides the focused button, so focus goes back to the control that opened it. */
  const close = () => {
    menu.open = false;
    menu.querySelector("summary")?.focus();
  };

  const download = async (profile: CvProfileKey) => {
    for (const button of buttons) button.disabled = true;
    status.textContent = "Preparing the file…";
    try {
      const { generateCvBlob } = await import("../../lib/cv-builder");
      const url = URL.createObjectURL(await generateCvBlob(profile));
      const link = document.createElement("a");
      link.href = url;
      link.download = `cv-${profile}.docx`;
      link.click();
      URL.revokeObjectURL(url);
      status.textContent = "";
      // Leave focus alone if the reader moved on while the file was built.
      const active = document.activeElement;
      if (active === document.body || menu.contains(active)) close();
      else menu.open = false;
    } catch (error) {
      status.textContent = "That did not work. Try again.";
      menu.open = true; // The message is inside, and the menu may have been closed.
      console.error("CV generation failed:", error);
    } finally {
      for (const button of buttons) button.disabled = false;
    }
  };

  menu.hidden = false;
  for (const button of buttons) {
    button.addEventListener("click", () => void download(button.dataset.profile as CvProfileKey));
  }

  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target as Node)) menu.open = false;
  });
  menu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.open) return;
    close();
  });
}
