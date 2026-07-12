const storedTheme = window.localStorage.getItem("metro-theme");
const systemTheme = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
const initialTheme = storedTheme === "dark" || storedTheme === "light" ? storedTheme : systemTheme;

document.documentElement.dataset.theme = initialTheme;
document.documentElement.style.colorScheme = initialTheme;

document.querySelectorAll("[data-network]").forEach((button) => {
  button.addEventListener("click", () => {
    window.location.assign(button.dataset.network === "porto" ? "/porto" : "/lisboa");
  });
});
