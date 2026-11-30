document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("eventGrid");
  if (!grid) return;
  try {
    const [{ events }, user] = await Promise.all([App.api("/api/events"), App.currentUser()]);
    grid.replaceChildren();
    if (!events.length) { grid.innerHTML = '<p class="empty">No upcoming events yet. Please check again soon.</p>'; return; }
    for (const event of events) {
      const card = document.createElement("article");
      card.className = "event-card";
      const tag = document.createElement("span"); tag.className = "event-tag"; tag.textContent = "UPCOMING EVENT";
      const title = document.createElement("h3"); title.textContent = event.title;
      const desc = document.createElement("p"); desc.className = "event-desc"; desc.textContent = event.description || "Join us for this event.";
      const date = document.createElement("p"); date.className = "event-meta"; date.textContent = "◷ " + App.date(event.date);
      const venue = document.createElement("p"); venue.className = "event-meta"; venue.textContent = "⌖ " + event.venue;
      const bottom = document.createElement("div"); bottom.className = "event-bottom";
      const seats = document.createElement("span"); seats.className = "seats"; seats.textContent = event.seatsAvailable + " seats left";
      let action;
      if (!user) {
        action = document.createElement("a"); action.className = "btn btn-primary btn-small";
        action.href = "/login.html"; action.textContent = "Log in to register";
      } else if (user.role === "admin") {
        action = document.createElement("a"); action.className = "btn btn-light btn-small";
        action.href = "/dashboard.html"; action.textContent = "Manage events";
      } else if (event.seatsAvailable < 1) {
        action = document.createElement("button"); action.className = "btn btn-light btn-small";
        action.textContent = "Fully booked"; action.disabled = true;
      } else {
        action = document.createElement("button"); action.className = "btn btn-primary btn-small";
        action.textContent = "Register";
        action.addEventListener("click", async () => {
          action.disabled = true;
          try {
            const result = await App.api("/api/registrations/" + event._id, { method: "POST", body: "{}" });
            action.textContent = "Registered";
            seats.textContent = Math.max(0, event.seatsAvailable - 1) + " seats left";
            alert(result.message + " You can view it in your dashboard.");
          } catch (err) { alert(err.message); action.disabled = false; }
        });
      }
      bottom.append(seats, action); card.append(tag, title, desc, date, venue, bottom); grid.append(card);
    }
  } catch (err) { grid.textContent = err.message; }
});
