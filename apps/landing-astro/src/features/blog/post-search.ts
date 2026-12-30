/** Filters the posts already on the page as you type; "/" focuses the field. */

const box = document.querySelector<HTMLElement>("[data-search]");
const input = box?.querySelector("input");
const noMatch = document.querySelector<HTMLElement>("[data-no-match]");
const posts = [...document.querySelectorAll<HTMLElement>("[data-post]")].map((element) => ({
  element,
  text: element.textContent?.toLowerCase() ?? "",
}));

if (box && input && noMatch) {
  const filter = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const { element, text } of posts) {
      const isMatch = words.every((word) => text.includes(word));
      element.hidden = !isMatch;
      if (isMatch) matches++;
    }
    noMatch.hidden = matches > 0;
  };

  box.hidden = false;
  input.addEventListener("input", filter);
  // The browser can restore a typed value when coming back to the page.
  window.addEventListener("pageshow", filter);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.activeElement === input) return;
    event.preventDefault();
    input.focus();
  });
}
