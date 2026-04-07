const foodItems = [
  {
    id: "pizza-margherita",
    name: "Margherita Pizza",
    category: "Veg",
    price: 9.99,
    image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "paneer-butter-masala",
    name: "Paneer Butter Masala",
    category: "Veg",
    price: 11.49,
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "chicken-biryani",
    name: "Chicken Biryani",
    category: "Non-Veg",
    price: 12.99,
    image: "https://images.unsplash.com/photo-1701579231305-d84d8af9a3fd?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "grilled-salmon-bowl",
    name: "Grilled Salmon Bowl",
    category: "Non-Veg",
    price: 14.5,
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "chocolate-lava-cake",
    name: "Chocolate Lava Cake",
    category: "Desserts",
    price: 6.49,
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "strawberry-cheesecake",
    name: "Strawberry Cheesecake",
    category: "Desserts",
    price: 6.99,
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80"
  }
];

const foodGrid = document.getElementById("foodGrid");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const spinner = document.getElementById("spinner");
const emptyState = document.getElementById("emptyState");
const checkoutForm = document.getElementById("checkoutForm");
const addressInput = document.getElementById("address");
const phoneInput = document.getElementById("phone");
const formMessage = document.getElementById("formMessage");

const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const cartCloseBtn = document.getElementById("cartCloseBtn");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const clearCartBtn = document.getElementById("clearCartBtn");
const goToCheckoutBtn = document.getElementById("goToCheckoutBtn");

let activeFilter = "All";
let searchTerm = "";

const cart = new Map(); // id -> qty

function formatMoney(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);
}

function renderFoodCards(items) {
  foodGrid.innerHTML = items
    .map(
      (item) => `
        <article class="food-card">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
          <div class="food-content">
            <h4>${item.name}</h4>
            <p class="meta">${item.category}</p>
            <div class="food-actions">
              <p class="price">${formatMoney(item.price)}</p>
              <button class="add-btn" type="button" data-action="add" data-id="${item.id}">
                <i class="fa-solid fa-plus"></i> Add
              </button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function getCartSummary() {
  let count = 0;
  let total = 0;

  for (const [id, qty] of cart.entries()) {
    const item = foodItems.find((x) => x.id === id);
    if (!item) continue;
    count += qty;
    total += item.price * qty;
  }

  return { count, total };
}

function renderCart() {
  const { count, total } = getCartSummary();
  cartCount.textContent = String(count);
  cartTotalEl.textContent = formatMoney(total);

  if (count === 0) {
    cartItemsEl.innerHTML = `<p class="cart-empty">Your cart is empty. Add something tasty!</p>`;
    return;
  }

  const rows = [];
  for (const [id, qty] of cart.entries()) {
    const item = foodItems.find((x) => x.id === id);
    if (!item) continue;
    rows.push(`
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        <div>
          <p class="title">${item.name}</p>
          <p class="sub">${formatMoney(item.price)} • <span class="qty">x${qty}</span></p>
        </div>
        <div class="cart-item-actions">
          <button class="mini-btn" type="button" data-action="inc" data-id="${id}">+</button>
          <button class="mini-btn" type="button" data-action="dec" data-id="${id}">-</button>
          <button class="mini-btn" type="button" data-action="remove" data-id="${id}">Remove</button>
        </div>
      </div>
    `);
  }
  cartItemsEl.innerHTML = rows.join("");
}

function openCart() {
  cartOverlay.classList.remove("hidden");
  cartDrawer.classList.remove("hidden");
  cartOverlay.setAttribute("aria-hidden", "false");
  renderCart();
}

function closeCart() {
  cartOverlay.classList.add("hidden");
  cartDrawer.classList.add("hidden");
  cartOverlay.setAttribute("aria-hidden", "true");
}

function applyFilters() {
  const filtered = foodItems.filter((item) => {
    const matchesCategory = activeFilter === "All" || item.category === activeFilter;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  renderFoodCards(filtered);
  emptyState.classList.toggle("hidden", filtered.length > 0);
}

searchInput.addEventListener("input", (event) => {
  searchTerm = event.target.value.trim().toLowerCase();
  applyFilters();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    applyFilters();
  });
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const addressValue = addressInput.value.trim();
  const phoneValue = phoneInput.value.trim();

  formMessage.classList.remove("success", "error");

  if (!addressValue || !phoneValue) {
    formMessage.textContent = "Please enter both address and phone number.";
    formMessage.classList.add("error");
    return;
  }

  const { count, total } = getCartSummary();
  if (count === 0) {
    formMessage.textContent = "Your cart is empty. Add items before placing the order.";
    formMessage.classList.add("error");
    return;
  }

  formMessage.textContent = `Order placed successfully (${count} item${count === 1 ? "" : "s"}) — Total ${formatMoney(total)}.`;
  formMessage.classList.add("success");
  checkoutForm.reset();
  cart.clear();
  renderCart();
  closeCart();
});

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    spinner.classList.add("hidden");
    applyFilters();
    renderCart();
  }, 900);
});

foodGrid.addEventListener("click", (event) => {
  const card = event.target.closest(".food-card");
  if (!card) return;

  const button = event.target.closest("button[data-action='add']");
  const explicitId = button?.dataset.id;
  const cardId = card.querySelector("button[data-action='add']")?.dataset.id;
  const id = explicitId || cardId;
  if (!id) return;

  cart.set(id, (cart.get(id) ?? 0) + 1);
  renderCart();
});

cartBtn.addEventListener("click", () => {
  openCart();
});

cartCloseBtn.addEventListener("click", () => {
  closeCart();
});

cartOverlay.addEventListener("click", () => {
  closeCart();
});

clearCartBtn.addEventListener("click", () => {
  cart.clear();
  renderCart();
});

goToCheckoutBtn.addEventListener("click", () => {
  closeCart();
  document.getElementById("address").scrollIntoView({ behavior: "smooth", block: "start" });
  addressInput.focus();
});

cartItemsEl.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;
  const currentQty = cart.get(id) ?? 0;

  if (action === "inc") cart.set(id, currentQty + 1);
  if (action === "dec") {
    const next = currentQty - 1;
    if (next <= 0) cart.delete(id);
    else cart.set(id, next);
  }
  if (action === "remove") cart.delete(id);

  renderCart();
});
