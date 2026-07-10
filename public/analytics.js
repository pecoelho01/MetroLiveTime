const localHosts = new Set(["localhost", "127.0.0.1", "::1"]);

if (!localHosts.has(window.location.hostname)) {
  const analyticsScript = document.createElement("script");
  analyticsScript.defer = true;
  analyticsScript.src = "/_vercel/insights/script.js";
  document.head.append(analyticsScript);
}
