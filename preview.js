(function () {
  "use strict";

  const key = "campus-food-league-food-v1";
  const root = document.getElementById("foodPreview");
  const tiers = {
    explorer: { name: "Dorm Explorer", icon: "🌱", description: "New to campus ordering", mission: "First bite", detail: "Complete your first simulated order." },
    regular: { name: "Regular Orderer", icon: "🔥", description: "Orders with friends often", mission: "Combo challenge", detail: "Complete a simulated order with at least two items." },
    captain: { name: "League Captain", icon: "🏆", description: "Organises squad meals", mission: "Host a squad meal", detail: "Join a squad and complete a squad-mode order." }
  };
  const restaurants = [
    { id: "dosa", name: "Dosa Corner", icon: "🥞", eta: 25, menu: [
      { id: "dosa", name: "Masala Dosa", price: 110 },
      { id: "idli", name: "Idli Platter", price: 85 }
    ] },
    { id: "biryani", name: "Biryani House", icon: "🍛", eta: 35, menu: [
      { id: "veg", name: "Veg Biryani", price: 165 },
      { id: "rice", name: "Paneer Rice Bowl", price: 145 }
    ] },
    { id: "burger", name: "Burger Block", icon: "🍔", eta: 20, menu: [
      { id: "burger", name: "Classic Burger", price: 120 },
      { id: "fries", name: "Loaded Fries", price: 95 }
    ] }
  ];
  const fresh = () => ({ tier: "", hostel: "Maple", floor: "1", restaurant: "", cart: [], coupon: false, mode: "solo", review: false, history: [], active: null });
  let demo = fresh();
  let storageAvailable = true;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved && Array.isArray(saved.cart) && Array.isArray(saved.history) &&
          (!saved.tier || Object.hasOwn(tiers, saved.tier))) return saved;
    } catch (error) {
      storageAvailable = false;
    }
    return fresh();
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(demo)); }
    catch (error) { storageAvailable = false; }
  }
  function restaurant() { return restaurants.find(item => item.id === demo.restaurant); }
  function cartRows() {
    const selected = restaurant();
    if (!selected) return [];
    return demo.cart.map(row => {
      const dish = selected.menu.find(item => item.id === row.id);
      return dish && row.quantity > 0 ? { ...row, name: dish.name, unit: dish.price + (row.variant === "Large" ? 40 : 0) } : null;
    }).filter(Boolean);
  }
  function amounts() {
    const subtotal = cartRows().reduce((total, row) => total + row.unit * row.quantity, 0);
    const discount = demo.coupon && subtotal >= 150 ? 20 : 0;
    return { subtotal, discount, total: subtotal - discount };
  }
  function missionComplete(tier) {
    if (tier === "explorer") return demo.history.length > 0;
    if (tier === "regular") return demo.history.some(order => order.items >= 2);
    return demo.history.some(order => order.mode === "squad");
  }
  function panel(content, extra = "") {
    return '<div class="preview-panel ' + extra + '">' + content + '</div>';
  }
  function button(action, label, extra = "", attributes = "") {
    return '<button type="button" data-preview="' + action + '" class="' + extra + '" ' + attributes + '>' + label + '</button>';
  }
  function onboarding() {
    const cards = Object.entries(tiers).map(([id, tier]) =>
      button("tier", '<span class="preview-icon">' + tier.icon + '</span><b>' + tier.name + '</b><small>' + tier.description + '</small>',
        "preview-tier " + (demo.tier === id ? "selected" : ""), 'data-id="' + id + '" aria-pressed="' + (demo.tier === id) + '"')).join("");
    const select = (id, values, current) => '<select id="' + id + '">' + values.map(value =>
      '<option ' + (value === current ? "selected" : "") + '>' + value + '</option>').join("") + '</select>';
    return panel('<div class="preview-kicker">01 · Campus setup</div><h2>Choose your student profile</h2><p>Switch profiles anytime to explore each mission.</p><div class="preview-tiers">' + cards +
      '</div><div class="preview-fields"><div class="field"><label for="previewHostel">Demo hostel</label>' +
      select("previewHostel", ["Maple", "Cedar", "River"], demo.hostel) +
      '</div><div class="field"><label for="previewFloor">Floor</label>' +
      select("previewFloor", ["1", "2", "3", "4"], demo.floor) + '</div></div><div class="notice">Campus selection is simulated. No student verification or account connection occurs.</div>');
  }
  function mission() {
    if (!demo.tier) return "";
    const tier = tiers[demo.tier];
    const complete = missionComplete(demo.tier);
    return panel('<div class="preview-kicker">Your mission</div><h2>' + tier.mission +
      '</h2><p>' + tier.detail + '</p><div class="preview-actions"><span class="pill orange">' +
      (complete ? "Completed" : "In progress") + '</span><span class="pill">' + demo.history.length +
      ' demo orders delivered</span><button class="secondary" data-page="squads">View leaderboard</button></div>');
  }
  function discovery() {
    const cards = restaurants.map(item => '<div class="card"><div class="preview-icon">' + item.icon +
      '</div><h3>' + item.name + '</h3><p><span class="pill orange">OPEN · demo</span> · ' + item.eta + ' min</p>' +
      button("restaurant", demo.restaurant === item.id ? "Viewing menu" : "View menu", "secondary", 'data-id="' + item.id + '"') + '</div>').join("");
    let html = panel('<div class="preview-kicker">02 · Discovery</div><h2>Campus restaurants</h2><p>Sample menus and estimated delivery times.</p><div class="preview-restaurants">' + cards + '</div>');
    const selected = restaurant();
    if (selected) {
      const rows = selected.menu.map(dish => '<div class="preview-menu-row"><div><b>' + dish.name +
        '</b><div class="tiny">Regular ₹' + dish.price + ' · Large +₹40</div></div><div class="preview-actions">' +
        '<select aria-label="Size for ' + dish.name + '" id="size-' + dish.id + '"><option>Regular</option><option>Large</option></select>' +
        button("add", "Add", "", 'data-id="' + dish.id + '"') + '</div></div>').join("");
      html += panel('<h2>' + selected.name + ' menu</h2>' + rows);
    }
    return html;
  }
  function cart() {
    const rows = cartRows();
    if (!rows.length) return "";
    const totals = amounts();
    const lines = rows.map((row, index) => '<div class="preview-menu-row"><div><b>' + row.name + ' · ' + row.variant +
      '</b><div class="tiny">₹' + row.unit + ' each</div></div><div class="preview-actions">' +
      button("minus", "−", "secondary", 'aria-label="Remove one ' + row.name + '" data-index="' + index + '"') +
      '<b>' + row.quantity + '</b>' + button("plus", "+", "secondary", 'aria-label="Add one ' + row.name + '" data-index="' + index + '"') + '</div></div>').join("");
    const squad = window.LeaguePreviewBridge.hasSquad();
    return panel('<div class="preview-kicker">03 · Basket</div><h2>' + restaurant().name + '</h2>' +
      '<div class="preview-actions">' + button("solo", "Solo", demo.mode === "solo" ? "" : "secondary") +
      button("squad", "Squad", demo.mode === "squad" ? "" : "secondary", squad ? "" : "disabled") + '</div>' +
      (squad ? "" : '<p class="tiny">Join or create a squad to use squad mode and earn demo points.</p>') +
      lines + '<div class="milestone"><span>Subtotal</span><b>₹' + totals.subtotal + '</b></div>' +
      '<div class="preview-actions">' + button("coupon", demo.coupon ? "Remove demo coupon" : "Apply demo ₹20 coupon", "secondary") +
      '</div><div class="tiny">Demo coupon applies at ₹150 or above.</div>' +
      '<div class="milestone"><span>Demo total' + (totals.discount ? " · ₹20 saved" : "") + '</span><b>₹' + totals.total + '</b></div>' +
      '<div class="tiny">XP preview · ' + (demo.mode === "squad" ? "+20 league points on delivery" : "0 league points in solo mode") + '</div>' +
      (demo.active && demo.active.stage < 2 ? '<div class="notice">Finish the current simulated delivery before confirming another order.</div>' :
      demo.review ? '<div class="notice"><b>Review simulated order</b><p>' + demo.hostel + ' hostel · Floor ' + demo.floor +
        ' · ₹' + totals.total + ' demo total. No payment or real order will occur.</p><div class="preview-actions">' +
        button("confirm", "Confirm demo order") + button("back", "Back", "secondary") + '</div></div>' :
        button("review", "Review demo order")) , "preview-cart");
  }
  function tracking() {
    if (!demo.active) return "";
    const order = demo.active;
    const stages = ["Confirmed", "Preparing", "Delivered"];
    const timeline = stages.map((stage, index) => '<span class="preview-step ' + (index <= order.stage ? "done" : "") + '">' + stage + '</span>').join("");
    return panel('<div class="preview-kicker">04 · Order tracker</div><h2>Simulated order</h2><p>' + order.restaurant +
      ' · ₹' + order.total + ' demo total · ' + (order.mode === "squad" ? "Squad" : "Solo") + '</p><div class="preview-timeline">' + timeline +
      '</div>' + (order.stage < 2 ? button("advance", "Advance demo delivery") :
        '<div class="notice"><b>Delivery complete</b><p>' + order.points + ' league points earned in this simulation.</p></div>' +
        button("new", "Start another demo order", "secondary")), "preview-tracker");
  }
  function render() {
    if (demo.mode === "squad" && !window.LeaguePreviewBridge.hasSquad()) demo.mode = "solo";
    root.innerHTML = onboarding() + mission() + (demo.tier ? discovery() + cart() + tracking() :
      panel('<h2>Choose a profile to explore menus</h2><p>The journey uses fictional restaurants, prices and delivery events.</p>')) +
      '<div class="notice">Interactive concept preview · No live Swiggy connection, payment or real food order.' +
      (storageAvailable ? "" : " Browser storage is unavailable.") + '</div>' +
      '<div class="preview-actions">' + button("reset", "Reset food preview", "secondary") + '</div>' +
      (cartRows().length ? '<div class="preview-cart-bar"><b>Demo basket · ₹' + amounts().total + '</b>' +
        button("jump-cart", "View basket") + '</div>' : '');
  }
  function addDish(id) {
    const dish = restaurant() && restaurant().menu.find(item => item.id === id);
    if (!dish) return;
    const variant = document.getElementById("size-" + id).value;
    const row = demo.cart.find(item => item.id === id && item.variant === variant);
    if (row) row.quantity += 1;
    else demo.cart.push({ id, variant, quantity: 1 });
    demo.review = false;
    demo.coupon = false;
  }
  function act(action, target) {
    const id = target.dataset.id;
    if (action === "jump-cart") {
      root.querySelector(".preview-cart").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (action === "tier" && Object.hasOwn(tiers, id)) demo.tier = id;
    if (action === "restaurant" && restaurants.some(item => item.id === id)) {
      if (demo.restaurant !== id && demo.cart.length && !window.confirm("Switch restaurants and clear this demo basket?")) return;
      if (demo.restaurant !== id) {
        demo.cart = []; demo.coupon = false; demo.review = false;
      }
      demo.restaurant = id;
    }
    if (action === "add") addDish(id);
    if (action === "plus" || action === "minus") {
      const row = cartRows()[Number(target.dataset.index)];
      const stored = row && demo.cart.find(item => item.id === row.id && item.variant === row.variant);
      if (stored) stored.quantity += action === "plus" ? 1 : -1;
      demo.cart = demo.cart.filter(item => item.quantity > 0);
      demo.review = false;
    }
    if (action === "solo" || action === "squad" && window.LeaguePreviewBridge.hasSquad()) {
      demo.mode = action; demo.review = false;
    }
    if (action === "coupon") { demo.coupon = !demo.coupon; demo.review = false; }
    if (action === "review" && cartRows().length) demo.review = true;
    if (action === "back") demo.review = false;
    if (action === "confirm" && demo.review && cartRows().length && (!demo.active || demo.active.stage === 2)) {
      demo.active = {
        id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9),
        restaurant: restaurant().name, total: amounts().total, mode: demo.mode,
        items: cartRows().reduce((total, row) => total + row.quantity, 0), stage: 0, points: 0
      };
      demo.cart = []; demo.coupon = false; demo.review = false;
    }
    if (action === "advance" && demo.active && demo.active.stage < 2) {
      demo.active.stage += 1;
      if (demo.active.stage === 2) {
        if (demo.active.mode === "squad") demo.active.points = window.LeaguePreviewBridge.settle(demo.active.id);
        demo.history.push({ id: demo.active.id, items: demo.active.items, mode: demo.active.mode });
      }
    }
    if (action === "new" && demo.active && demo.active.stage === 2) demo.active = null;
    if (action === "reset" && window.confirm("Reset food preview missions, basket and demo order history? League points remain until you reset the league.")) demo = fresh();
    save();
    render();
    if (action === "confirm" || action === "advance") {
      const tracker = root.querySelector(".preview-tracker");
      if (tracker) tracker.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  root.addEventListener("click", event => {
    const target = event.target.closest("[data-preview]");
    if (target && !target.disabled) act(target.dataset.preview, target);
  });
  root.addEventListener("change", event => {
    if (event.target.id === "previewHostel") demo.hostel = event.target.value;
    if (event.target.id === "previewFloor") demo.floor = event.target.value;
    save();
  });
  document.addEventListener("click", event => {
    const target = event.target.closest("button");
    if (target && target.dataset.page === "food") render();
  });
  window.addEventListener("league-preview-reset", () => {
    demo = fresh();
    save();
    render();
  });
  demo = load();
  render();
})();
