const products = [
  { id: 1, name: "Chaptex Lip Balm", price: 4.5, category: "lip", image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc" },
  { id: 2, name: "Dot & Key Gloss Lip Balm", price: 6.99, category: "lip", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348" },
  { id: 3, name: "Vitamin C Moisturizer", price: 14, category: "skin", image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19" },
  { id: 4, name: "Hydrating Face Cream", price: 12, category: "skin", image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd" }
];

let cartCount = 0;

// Display Products
function displayProducts(list) {
  const container = document.getElementById("product-list");
  container.innerHTML = "";

  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img src="${p.image}">
      <div class="card-body">
        <h3>${p.name}</h3>
        <div class="price">$${p.price}</div>
        <button class="cart-btn">Add to Cart</button>
      </div>
    `;

    card.addEventListener("click", () => {
      getProductDetails("P" + p.id);
    });

    card.querySelector(".cart-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart();
    });

    container.appendChild(card);
  });
}

// Fetch from Neo4j
async function getProductDetails(productId) {
  const session = driver.session();
  const box = document.getElementById("product-details");

  box.innerHTML = "Loading...";

  try {
    const result = await session.run(
      `MATCH (p:Product {id:$id}) RETURN p`,
      { id: productId }
    );

    if (result.records.length === 0) {
      box.innerHTML = "No data found";
      return;
    }

    const p = result.records[0].get("p").properties;

    box.innerHTML = `
      <h2>${p.name}</h2>
      <p><b>Price:</b> $${p.price}</p>
      <p>${p.desc || ""}</p>
    `;
  } catch (err) {
    console.error(err);
    box.innerHTML = "Error loading data";
  } finally {
    await session.close();
  }
}

// Cart
function addToCart() {
  cartCount++;
  document.getElementById("cart-count").innerText = `Cart (${cartCount})`;
}

// Filters
document.getElementById("categoryFilter").addEventListener("change", applyFilters);
document.getElementById("sortFilter").addEventListener("change", applyFilters);

function applyFilters() {
  let filtered = [...products];

  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  if (category !== "all") {
    filtered = filtered.filter(p => p.category === category);
  }

  if (sort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  displayProducts(filtered);
}

window.onload = () => {
  displayProducts(products);
};