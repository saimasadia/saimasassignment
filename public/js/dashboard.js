document.addEventListener("DOMContentLoaded", async () => {
  const user = await App.currentUser();
  if (!user) { location.href = "/login.html"; return; }
  document.getElementById("welcomeName").textContent = "Hi, " + user.name;
  const adminPanel = document.getElementById("adminPanel");
  const userPanel = document.getElementById("userPanel");
  const title = document.getElementById("dashboardTitle");
  if (user.role === "admin") {
    title.textContent = "Administrator dashboard";
    adminPanel.hidden = false;
    await loadAdminEvents();
    setupEventForm();
  } else {
    title.textContent = "My registrations";
    userPanel.hidden = false;
    await loadMyRegistrations();
  }

  async function loadMyRegistrations() {
    const target = document.getElementById("myRegistrations");
    try {
      const { registrations } = await App.api("/api/registrations/mine");
      target.replaceChildren();
      if (!registrations.length) { target.innerHTML = '<p class="empty">You have not registered for an event yet. <a href="/">Browse events</a>.</p>'; return; }
      registrations.forEach((reg) => {
        if (!reg.event) return;
        const card = document.createElement("article"); card.className = "event-card";
        const heading = document.createElement("h3"); heading.textContent = reg.event.title;
        const date = document.createElement("p"); date.className = "event-meta"; date.textContent = App.date(reg.event.date);
        const venue = document.createElement("p"); venue.className = "event-meta"; venue.textContent = reg.event.venue;
        const cancel = document.createElement("button"); cancel.className = "btn btn-danger"; cancel.textContent = "Cancel registration";
        cancel.addEventListener("click", async () => {
          if (!confirm("Cancel this event registration?")) return;
          try { await App.api("/api/registrations/" + reg._id, { method: "DELETE" }); await loadMyRegistrations(); }
          catch (err) { alert(err.message); }
        });
        card.append(heading, date, venue, cancel); target.append(card);
      });
    } catch (err) { target.textContent = err.message; }
  }

  async function loadAdminEvents() {
    const target = document.getElementById("adminEventList");
    try {
      const { events } = await App.api("/api/events");
      if (!events.length) { target.textContent = "No events created yet."; return; }
      const table = document.createElement("table"); table.className = "data-table";
      const thead = document.createElement("thead"); thead.innerHTML = "<tr><th>Event</th><th>Date</th><th>Venue</th><th>Seats left</th><th>Actions</th></tr>";
      const tbody = document.createElement("tbody");
      events.forEach((event) => {
        const tr = document.createElement("tr");
        [event.title, App.date(event.date), event.venue, `${event.seatsAvailable} / ${event.seatLimit}`].forEach((value) => {
          const td = document.createElement("td"); td.textContent = value; tr.append(td);
        });
        const actions = document.createElement("td"); actions.className = "table-actions";
        const edit = document.createElement("button"); edit.className = "btn btn-light btn-small"; edit.textContent = "Edit";
        edit.addEventListener("click", () => fillForm(event));
        const del = document.createElement("button"); del.className = "btn btn-danger btn-small"; del.textContent = "Delete";
        del.addEventListener("click", async () => {
          if (!confirm("Delete this event and all its registrations?")) return;
          try { await App.api("/api/events/" + event._id, { method: "DELETE" }); await loadAdminEvents(); }
          catch (err) { alert(err.message); }
        });
        actions.append(edit, del); tr.append(actions); tbody.append(tr);
      });
      table.append(thead, tbody); target.replaceChildren(table);
    } catch (err) { target.textContent = err.message; }
  }

  function fillForm(event) {
    const form = document.getElementById("eventForm");
    form.elements.eventId.value = event._id;
    form.elements.title.value = event.title;
    const d = new Date(event.date); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    form.elements.date.value = d.toISOString().slice(0, 16);
    form.elements.venue.value = event.venue;
    form.elements.seatLimit.value = event.seatLimit;
    form.elements.description.value = event.description || "";
    document.getElementById("eventFormTitle").textContent = "Edit event";
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function setupEventForm() {
    const form = document.getElementById("eventForm");
    const msg = document.getElementById("adminMessage");
    document.getElementById("resetEventForm").addEventListener("click", () => {
      form.reset(); form.elements.eventId.value = "";
      document.getElementById("eventFormTitle").textContent = "Add an event";
      App.message(msg, "");
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      const id = values.eventId; delete values.eventId;
      values.seatLimit = Number(values.seatLimit);
      const endpoint = id ? "/api/events/" + id : "/api/events";
      try {
        const result = await App.api(endpoint, { method: id ? "PUT" : "POST", body: JSON.stringify(values) });
        App.message(msg, result.message, true);
        form.reset(); form.elements.eventId.value = "";
        document.getElementById("eventFormTitle").textContent = "Add an event";
        await loadAdminEvents();
      } catch (err) { App.message(msg, err.message); }
    });
  }
});
