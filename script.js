const WHATSAPP_NUMBER = "233598200604"; // country code, no +, no leading 0

document.addEventListener("DOMContentLoaded", () => {
  // Create the drawer automatically if index.html doesn't have it
  if (!document.getElementById("cart-drawer")) {
    document.body.insertAdjacentHTML("beforeend", `
      <aside id="cart-drawer" aria-hidden="true">
        <div class="drawer-head">
          <h2>Your cart</h2>
          <button id="cart-close" aria-label="Close cart">✕</button>
        </div>
        <ul id="cart-items"></ul>
        <div class="drawer-foot">
          <strong>Total: GHC <span id="cart-total">0.00</span></strong>
          <button id="checkout">Checkout</button>
        </div>
      </aside>
      <div id="cart-overlay"></div>`);
  }

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const countEl = document.getElementById("cart-count");
  const list = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("cart-overlay");

  function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    if (countEl) countEl.textContent = cart.reduce((s, i) => s + i.qty, 0);
    renderCart();
  }

  function renderCart() {
    list.innerHTML = "";
    cart.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <span>${item.name}<br><small>GHC ${item.price.toFixed(2)}</small></span>
        <span>
          <button data-action="dec" data-id="${item.id}">−</button>
          ${item.qty}
          <button data-action="inc" data-id="${item.id}">+</button>
          <button data-action="remove" data-id="${item.id}">🗑</button>
        </span>`;
      list.appendChild(li);
    });
    totalEl.textContent = cart
      .reduce((s, i) => s + i.price * i.qty, 0)
      .toFixed(2);
  }

  function toggleCart(open) {
    drawer.classList.toggle("open", open);
    overlay.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", !open);
  }

  // Add to cart
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-to-cart");
    if (!btn) return;
    const card = btn.closest(".card");
    const id = btn.dataset.productId;
    const name = card.querySelector("h3").textContent.trim();
    const price = parseFloat(
      card.querySelector(".price").textContent.replace(/[^\d.]/g, "")
    );
    const existing = cart.find((i) => i.id === id);
    if (existing) existing.qty++;
    else cart.push({ id, name, price, qty: 1 });
    saveCart();
  });

  // + / − / remove
  list.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    if (action === "inc") item.qty++;
    if (action === "dec") item.qty--;
    if (action === "remove" || item.qty <= 0) {
      cart = cart.filter((i) => i.id !== id);
    }
    saveCart();
  });

    // WhatsApp checkout (listens on the whole page, so it can't miss the button)
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#checkout")) return;

    if (cart.length === 0) return alert("Your cart is empty.");

    const lines = cart.map(
      (i) => `• ${i.name} x${i.qty} = GHC ${(i.price * i.qty).toFixed(2)}`
    );
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2);
    const message =
      `Hello, I'd like to order from The Pretty Doll Essentials:\n\n` +
      lines.join("\n") +
      `\n\nTotal: GHC ${total}\n\nPlease confirm availability and delivery.`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    console.log("Opening:", url);
    window.open(url, "_blank") || (window.location.href = url);
  });

  document.getElementById("cart-btn")?.addEventListener("click", () => toggleCart(true));
  document.getElementById("cart-close")?.addEventListener("click", () => toggleCart(false));
  overlay?.addEventListener("click", () => toggleCart(false));

  saveCart();
});

// Live product search
document.addEventListener("input", (e) => {
  if (e.target.id !== "search") return;
  const q = e.target.value.trim().toLowerCase();
  let shown = 0;

  document.querySelectorAll(".card").forEach((card) => {
    const match = card.textContent.toLowerCase().includes(q);
    card.style.display = match ? "" : "none";
    if (match) shown++;
  });

  const msg = document.getElementById("no-results");
  if (msg) msg.style.display = shown ? "none" : "block";
});