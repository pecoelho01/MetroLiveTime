const storedTheme = window.localStorage.getItem("metro-theme");
const systemTheme = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
const initialTheme = storedTheme === "dark" || storedTheme === "light" ? storedTheme : systemTheme;

document.documentElement.dataset.theme = initialTheme;
document.documentElement.style.colorScheme = initialTheme;
document.querySelector("#themeColor")?.setAttribute("content", initialTheme === "dark" ? "#000000" : "#f5f7f8");

document.querySelectorAll("[data-network]").forEach((button) => {
  button.addEventListener("click", () => {
    window.location.assign(button.dataset.network === "porto" ? "/porto" : "/lisboa");
  });
});
