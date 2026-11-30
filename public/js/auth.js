document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const form = loginForm || registerForm;
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const msg = document.getElementById("formMessage");
    const values = Object.fromEntries(new FormData(form).entries());
    const endpoint = loginForm ? "/api/auth/login" : "/api/auth/register";
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    App.message(msg, "Please wait...");
    try {
      const result = await App.api(endpoint, { method: "POST", body: JSON.stringify(values) });
      App.message(msg, result.message, true);
      setTimeout(() => location.href = "/dashboard.html", 500);
    } catch (err) { App.message(msg, err.message); }
    finally { button.disabled = false; }
  });
});
