
const products = [
    {id: 1, name: "Essential Oversized Tee", category: "T-Shirts", price: 25, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600", sizes: ["S","M","L","XL","XXL"], colors: ["Black","White","Grey"]},
    {id: 2, name: "Classic White T-Shirt", category: "T-Shirts", price: 22, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600", sizes: ["S","M","L","XL"], colors: ["White","Black"]},
    {id: 3, name: "Premium Black Hoodie", category: "Hoodies", price: 55, image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600", sizes: ["M","L","XL","XXL"], colors: ["Black","Grey"]},
    {id: 4, name: "Oversized Street Hoodie", category: "Hoodies", price: 60, image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600", sizes: ["S","M","L","XL"], colors: ["Black","White"]},
    {id: 5, name: "Casual Wide Leg Pants", category: "Pants", price: 45, image: "https://images.unsplash.com/photo-1517438476312-10d79c077509?w=600", sizes: ["S","M","L","XL"], colors: ["Black","Grey"]},
    {id: 6, name: "Classic Cargo Pants", category: "Pants", price: 50, image: "https://images.unsplash.com/photo-1517438476312-10d79c077509?w=600", sizes: ["M","L","XL"], colors: ["Black","Beige"]},
    {id: 7, name: "Vintage Blue Jeans", category: "Jeans", price: 65, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600", sizes: ["28","30","32","34","36"], colors: ["Blue","Black"]},
    {id: 8, name: "Baggy Denim Jeans", category: "Jeans", price: 70, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600", sizes: ["28","30","32","34"], colors: ["Blue","Light Blue"]}
];

let cart = [];

function renderProducts(list = products) {
    const container = document.getElementById("products");

    container.innerHTML = list.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>$${product.price}</p>

            <select id="size-${product.id}">
                ${product.sizes.map(size => `<option value="${size}">${size}</option>`).join("")}
            </select>

            <select id="color-${product.id}">
                ${product.colors.map(color => `<option value="${color}">${color}</option>`).join("")}
            </select>

            <button onclick="addToCart(${product.id})">ADD TO BAG</button>
        </div>
    `).join("");
}

function filterProducts(category) {
    if (category === "All") {
        renderProducts();
    } else {
        renderProducts(products.filter(p => p.category === category));
    }
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const size = document.getElementById(`size-${id}`).value;
    const color = document.getElementById(`color-${id}`).value;

    cart.push({...product, size, color});

    updateCart();
    alert("Added to your bag!");
}

function updateCart() {
    const items = document.getElementById("cart-items");
    const total = cart.reduce((sum, item) => sum + item.price, 0);

    document.getElementById("cart-count").textContent = cart.length;
    document.getElementById("cart-total").textContent = total;

    items.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <strong>${item.name}</strong>
            <p>Size: ${item.size} | Color: ${item.color}</p>
            <p>$${item.price}</p>
            <button onclick="removeItem(${index})">REMOVE</button>
        </div>
    `).join("");
}

function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
}

function toggleCart() {
    const box = document.getElementById("cart");
    box.style.display = box.style.display === "block" ? "none" : "block";
}

function checkout() {
    if (cart.length === 0) {
        alert("Your bag is empty!");
        return;
    }

    document.getElementById("cart").style.display = "none";
    document.getElementById("checkout").style.display = "block";
}

function closeCheckout() {
    document.getElementById("checkout").style.display = "none";
}

document.getElementById("checkout-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const button = this.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "SENDING...";

    const order = {
        customer: {
            name: document.getElementById("customer-name").value.trim(),
            email: document.getElementById("customer-email").value.trim(),
            phone: document.getElementById("customer-phone").value.trim(),
            address: document.getElementById("customer-address").value.trim()
        },
        items: cart.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            size: item.size,
            color: item.color,
            quantity: 1
        }))
    };

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(order)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Order failed");
        }

        alert("Order placed successfully! Order ID: " + result.orderId);

        cart = [];
        updateCart();
        this.reset();
        closeCheckout();

    } catch (error) {
        alert("Could not place order: " + error.message);
    } finally {
        button.disabled = false;
        button.textContent = "PLACE ORDER";
    }
});

renderProducts();
updateCart();
