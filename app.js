(function () {
  "use strict";

  const key = "campus-food-league-demo-v1";
  const byId = id => document.getElementById(id);
  let state = League.fresh();
  let persistent = true;
  let pending = null;
  let toastTimer;

  function notice(message) {
    byId("storageNotice").textContent = message;
    byId("storageNotice").hidden = false;
  }

  function read() {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return League.fresh();
      const saved = JSON.parse(raw);
      if (League.valid(saved)) return saved;
      notice("Saved demo data could not be read. A fresh campus is displayed.");
    } catch (error) {
      if (error instanceof SyntaxError) {
        notice("Saved demo data could not be read. A fresh campus is displayed.");
      } else {
        persistent = false;
        notice("Browser storage is unavailable. Changes last for this session only.");
      }
    }
    return League.fresh();
  }

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      persistent = true;
    } catch (error) {
      persistent = false;
      notice("Browser storage is unavailable. Changes last for this session only.");
    }
  }

  function toast(message) {
    const element = byId("toast");
    element.textContent = message;
    element.style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { element.style.display = "none"; }, 3200);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showPage(id) {
    document.querySelectorAll(".page").forEach(page => page.classList.toggle("active", page.id === id));
    document.querySelectorAll(".nav").forEach(button => {
      const active = button.dataset.page === id;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function squadRow(squad, index, compact) {
    const row = element("div", "squad");
    const left = element("div", "squad-left");
    left.append(element("b", "rank", "#" + (index + 1)), element("div", "avatar", squad.emoji));
    const details = element("div");
    details.append(element("div", "squad-name", squad.name));
    details.append(element("div", "tiny", squad.members + " / 10 members" + (compact ? "" : " · Captain " + squad.captain)));
    left.append(details);
    row.append(left);
    if (compact) {
      row.append(element("b", "", squad.points + " pts"));
    } else {
      const right = element("div", "toolbar");
      right.append(element("b", "", squad.points + " pts"));
      if (state.profile && state.profile.squadId === squad.id) {
        right.append(element("span", "pill orange", "Your squad"));
      } else {
        const button = element("button", "secondary", squad.members >= 10 ? "Full" : "Join squad");
        button.disabled = Boolean(state.profile) || squad.members >= 10;
        button.dataset.action = "join";
        button.dataset.id = squad.id;
        right.append(button);
      }
      row.append(right);
    }
    return row;
  }

  function renderChallenge() {
    const card = byId("challengeCard");
    card.replaceChildren();
    const heading = element("div", "challenge");
    heading.append(element("div", "challenge-emoji", "🍔"));
    const details = element("div");
    details.append(element("h3", "", "Lunch Rush League"),
      element("p", "", "Coordinate a squad lunch. Mark completion yourself to earn 50 demo points once."));
    heading.append(details);
    card.append(heading);
    const squad = state.profile && state.squads.find(item => item.id === state.profile.squadId);
    const actions = element("div", "toolbar");
    actions.style.marginTop = "16px";
    if (!squad) {
      const button = element("button", "", "Find a squad");
      button.dataset.page = "squads";
      actions.append(button);
    } else if (squad.challenge === "completed") {
      actions.append(element("span", "pill orange", "Squad challenge completed"));
    } else {
      const button = element("button", "", squad.challenge === "joined" ? "Mark demo complete · +50" : "Join challenge");
      button.dataset.action = squad.challenge === "joined" ? "complete-challenge" : "join-challenge";
      actions.append(button);
    }
    card.append(actions, element("div", "notice", "Self-reported demo activity. No order or attendance verification takes place."));
  }

  function render() {
    const counts = League.totals(state);
    const percent = Math.min(100, counts.members);
    byId("memberCount").textContent = counts.members;
    byId("squadCount").textContent = counts.squads;
    byId("squadBadge").textContent = counts.squads + " active squads";
    byId("milestoneCount").textContent = counts.members + " / 100";
    byId("campusBar").style.width = percent + "%";
    byId("campusProgress").setAttribute("aria-valuenow", percent);
    byId("remaining").textContent = counts.members >= 100 ? "Goal reached" : (100 - counts.members) + " to go";
    byId("challengeMilestone").textContent = counts.members + " / 100";
    byId("challengeBar").style.width = percent + "%";
    byId("rewardStatus").textContent = counts.members >= 100 ? "Demo goal reached. Reward remains illustrative." : "Campus goal in progress.";
    byId("yourPoints").textContent = state.profile ? state.profile.points : 0;
    const current = state.profile && state.squads.find(squad => squad.id === state.profile.squadId);
    byId("profileStatus").textContent = current ? state.profile.name + " · " + current.name : "No squad selected yet";
    byId("challengeSummary").textContent = counts.participating + " of " + counts.squads + " squads enrolled or completed";
    const sorted = [...state.squads].sort((first, second) => second.points - first.points || first.id - second.id);
    byId("topSquads").replaceChildren(...sorted.slice(0, 4).map((squad, index) => squadRow(squad, index, true)));
    byId("squadList").replaceChildren(...sorted.map((squad, index) => squadRow(squad, index, false)));
    renderChallenge();
  }

  function refreshBeforeChange() {
    if (persistent) state = read();
  }

  function change(operation, message) {
    refreshBeforeChange();
    operation();
    save();
    render();
    toast(message);
  }

  function openEntry(mode, id) {
    refreshBeforeChange();
    render();
    if (state.profile) {
      toast("Your demo profile already belongs to a squad.");
      return;
    }
    const squad = mode === "join" && state.squads.find(item => item.id === id);
    if (mode === "join" && (!squad || squad.members >= 10)) {
      toast("This squad is unavailable.");
      return;
    }
    pending = { mode, id };
    byId("entryForm").reset();
    byId("formError").textContent = "";
    byId("createFields").hidden = mode !== "create";
    byId("squadName").required = mode === "create";
    byId("modalTitle").textContent = mode === "create" ? "Create your squad" : "Join " + squad.name;
    byId("modalSubtitle").textContent = mode === "create" ? "Set up a demo roster of 4–10 members." : "Your profile adds one member to this squad.";
    byId("submitEntry").textContent = mode === "create" ? "Create squad" : "Join squad";
    byId("modal").showModal();
    byId("studentName").focus();
  }

  byId("entryForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!pending) return;
    try {
      const name = byId("studentName").value;
      if (pending.mode === "create") {
        change(() => League.create(state, name, byId("squadName").value, Number(byId("squadMembers").value)), "Squad created.");
      } else {
        change(() => League.join(state, name, pending.id), "Squad joined.");
      }
      byId("modal").close();
      showPage("squads");
    } catch (error) {
      byId("formError").textContent = error.message;
    }
  });
  byId("cancel").addEventListener("click", () => byId("modal").close());
  byId("modal").addEventListener("close", () => { pending = null; });

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    if (button.dataset.page) {
      showPage(button.dataset.page);
      return;
    }
    const action = button.dataset.action;
    try {
      if (action === "create" || action === "join") openEntry(action, Number(button.dataset.id));
      if (action === "join-challenge" || action === "complete-challenge") {
        const complete = action === "complete-challenge";
        change(() => League.challenge(state, complete ? "complete" : "join"),
          complete ? "Challenge complete. 50 demo points added." : "Challenge joined.");
      }
      if (action === "reset" && window.confirm("Reset this browser's Campus Food League demo?")) {
        state = League.fresh();
        save();
        render();
        window.dispatchEvent(new Event("league-preview-reset"));
        showPage("home");
        toast("Demo reset.");
      }
    } catch (error) {
      toast(error.message);
      render();
    }
  });

  window.LeaguePreviewBridge = {
    hasSquad: () => Boolean(state.profile),
    settle: orderId => {
      refreshBeforeChange();
      const points = League.settleOrder(state, orderId);
      save();
      render();
      return points;
    }
  };

  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) {
      state = read();
      render();
    }
  });
  state = read();
  render();
})();
