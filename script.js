// Product list
const products = [
  { id:"a1", name:"Phoenix Feather Potion", price:18, emoji:"🪶",
    desc:"A warming draught — heals minor burns.",
    stock:3, special:"Only a few feathers remain." },

  { id:"a2", name:"Spell Scroll: Whisperwind", price:12, emoji:"📜",
    desc:"Cast a breeze that carries secrets.", stock:null },

  { id:"a3", name:"Enchanted Crystal (Lumin)", price:22, emoji:"🔮",
    desc:"Soft light & illusion of confidence.", stock:null },

  { id:"a4", name:"Vial of Nightshade Tea", price:9, emoji:"🫖",
    desc:"Bitter brew — inspires cunning.", stock:null }
];

// Cart state
const state = {
  items:{},
  subtotal:0,
  discount:0,
  coupon:null
};

const grid = document.getElementById("productGrid");

// Format currency
const currency = n => n.toFixed(2);

// Render products
function renderProducts(){
  grid.innerHTML = "";
  products.forEach(p=>{
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="item-head">
        <div class="orb">${p.emoji}</div>
        <div>
          <div class="item-title">${p.name}</div>
          <div class="price">${currency(p.price)} ✦</div>
        </div>
      </div>

      <div class="details">${p.desc}</div>
      <div class="hover-extra">${p.stock ? p.special : "Standard supply"}</div>

      <div class="actions">
        <button class="add" data-id="${p.id}">Add to Cart</button>
        <div class="muted" style="color:#9aa4b2;font-size:13px;margin-left:auto">
          ${p.stock ? "In stock: "+p.stock : ""}
        </div>
      </div>
    `;

    if(p.stock === 0){
      card.classList.add("soldout");
      card.querySelector(".add").disabled = true;
    }

    grid.appendChild(card);
  });
}
renderProducts();

// Add to cart
grid.addEventListener("click", e=>{
  const btn = e.target.closest("button.add");
  if(!btn) return;

  const id = btn.dataset.id;
  const p = products.find(x=>x.id===id);

  // handle stock
  if(p.stock !== null){
    if(p.stock <= 0) return;
    p.stock -= 1;
  }

  state.items[id] = (state.items[id]||0) + 1;
  state.subtotal += p.price;

  btn.textContent = state.items[id] === 1 ? "Added!" : `Added (+${state.items[id]})`;

  const card = btn.closest(".card");

  const stockEl = card.querySelector(".muted");
  if(p.stock !== null){
    if(p.stock > 0){
      stockEl.textContent = "In stock: " + p.stock;
    } else {
      stockEl.textContent = "Sold Out: Reborn Next Moon Cycle";
      btn.disabled = true;
      card.classList.add("soldout");
    }
  }

  document.getElementById("cartMessage").textContent =
    `Mystic whispers: "${p.name}" Shhhhh !!`;

  updateCart();
});

// Coupon codes
const coupons = {
  "FIRE10": subtotal => ({ discount: subtotal*0.10, msg:"Flame discount — 10% off!" }),
  "ICE25": subtotal => subtotal >= 50 ? 
      ({ discount: subtotal*0.25, msg:"Glacial boon — 25% off!" }) : null
};

const couponInput = document.getElementById("couponInput");

couponInput.addEventListener("input", e=>{
  const code = e.target.value.trim().toUpperCase();

  if(code === ""){
    state.discount = 0;
    state.coupon = null;
    document.getElementById("couponHint").textContent = "No coupon applied";
    updateCart();
    return;
  }

  if(coupons[code]){
    const res = coupons[code](state.subtotal);

    if(res === null){
      state.discount = 0;
      state.coupon = null;
      document.getElementById("couponHint").textContent =
        "The stars are not aligned for this coupon.";
      showWarning("ICE25 activates only above 50 ✦ subtotal");
    } else {
      state.discount = res.discount;
      state.coupon = code;
      document.getElementById("couponHint").textContent = res.msg;
    }
  } else {
    state.discount = 0;
    state.coupon = null;
    document.getElementById("couponHint").textContent = "Invalid code";
    showWarning("That incantation fails...");
  }

  updateCart();
});

// Warning popup
function showWarning(msg){
  let w = document.createElement("div");
  w.className = "warn";
  w.textContent = msg;
  document.body.appendChild(w);

  setTimeout(()=>{ w.style.opacity="0"; },2500);
  setTimeout(()=>{ w.remove(); },3300);
}

// Update cart UI
function updateCart(){
  let itemCount = Object.values(state.items).reduce((a,b)=>a+b,0);

  document.getElementById("itemCount").textContent = itemCount;
  document.getElementById("subtotal").textContent = currency(state.subtotal) + " ✦";
  document.getElementById("discount").textContent =
      (state.discount>0? "-" : "") + currency(state.discount) + " ✦";

  let total = Math.max(0, state.subtotal - state.discount);
  document.getElementById("total").textContent = currency(total) + " ✦";
}
