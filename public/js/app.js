window.App = (() => {
  let csrfToken = null;
  async function getCsrf() {
    if (csrfToken) return csrfToken;
    const response = await fetch("/api/csrf-token", { credentials: "same-origin" });
    const data = await response.json();
    csrfToken = data.csrfToken;
    return csrfToken;
  }
  async function api(url, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const headers = { ...(options.headers || {}) };
    if (options.body && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
    if (!["GET", "HEAD", "OPTIONS"].includes(method)) headers["X-CSRF-Token"] = await getCsrf();
    const response = await fetch(url, { ...options, method, headers, credentials: "same-origin" });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && !location.pathname.includes("login") && !location.pathname.includes("register")) {
      location.href = "/login.html";
    }
    if (!response.ok) throw new Error(data.message || "Request failed.");
    if (data.csrfToken) csrfToken = data.csrfToken;
    return data;
  }
  function message(element, text, success = false) {
    if (!element) return;
    element.textContent = text;
    element.classList.toggle("success", success);
  }
  function date(value) {
    return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  }
  async function currentUser() {
    try { return (await api("/api/me")).user; } catch (_) { return null; }
  }
  async function setupHeader() {
    const user = await currentUser();
    const login = document.getElementById("loginLink");
    const register = document.getElementById("registerLink");
    const dashboard = document.getElementById("dashboardLink");
    const logout = document.getElementById("logoutBtn");
    if (user) {
      if (login) login.hidden = true;
      if (register) register.hidden = true;
      if (dashboard) dashboard.hidden = false;
      if (logout) logout.hidden = false;
    }
    if (logout) logout.addEventListener("click", async () => {
      try { await api("/api/auth/logout", { method: "POST", body: "{}" }); location.href = "/"; }
      catch (err) { alert(err.message); }
    });
    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
    return user;
  }
  return { api, message, date, currentUser, setupHeader };
})();
document.addEventListener("DOMContentLoaded", () => App.setupHeader());
