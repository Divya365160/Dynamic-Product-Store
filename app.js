
import { fetchProducts } from "./api.js";

const productContainer = document.getElementById("productContainer");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const status = document.getElementById("status");

let allProducts = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Create cart section
const cartSection = document.createElement("section");
cartSection.className = "cart-section";

cartSection.innerHTML = `
    <h2>Shopping Cart 🛒</h2>
    <p id="cartCount">Cart Items: 0</p>
    <div id="cartItems"></div>
    <h3 id="cartTotal">Total: $0.00</h3>
`;

productContainer.parentElement.insertBefore(
    cartSection,
    productContainer
);

// Add product to cart
function addToCart(product) {
    const existingItem = cart.find(
        item => item.id === product.id
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    displayCart();

    alert("Product added to cart!");
}

// Save cart
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

// Display cart
function displayCart() {
    const cartItems = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        count += item.quantity;

        const div = document.createElement("div");

        div.innerHTML = `
            <p>${item.title}</p>
            <p>Price: $${item.price.toFixed(2)}</p>
            <p>Quantity: ${item.quantity}</p>
            <button class="remove-btn">Remove</button>
            <hr>
        `;

        div.querySelector(".remove-btn").addEventListener(
            "click",
            () => {
                cart = cart.filter(
                    product => product.id !== item.id
                );
                saveCart();
                displayCart();
            }
        );

        cartItems.appendChild(div);
    });

    cartCount.textContent = `Cart Items: ${count}`;
    cartTotal.textContent = `Total: $${total.toFixed(2)}`;
}

// Load products
async function loadProducts() {
    try {
        status.textContent = "Loading products...";

        allProducts = await fetchProducts();

        localStorage.setItem(
            "products",
            JSON.stringify(allProducts)
        );

        showCategories();
        displayProducts(allProducts);

        status.textContent = "";

    } catch (error) {
        status.textContent =
            "Unable to load products. Please try again.";
        console.error(error);
    }
}

// Show categories
function showCategories() {
    categoryFilter.innerHTML =
        '<option value="all">All Categories</option>';

    const categories = [
        ...new Set(
            allProducts.map(product => product.category)
        )
    ];

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

// Display products
function displayProducts(products) {
    productContainer.innerHTML = "";

    if (products.length === 0) {
        status.textContent = "No products found!";
        return;
    }

    status.textContent = "";

    products.forEach(product => {
        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="Product">
            <h3></h3>
            <p></p>
            <p class="price">$${product.price.toFixed(2)}</p>
            <p>⭐ ${product.rating.rate}</p>
            <button class="add-cart-btn">Add to Cart 🛒</button>
        `;

        card.querySelector("h3").textContent = product.title;
        card.querySelector("h3").nextElementSibling.textContent =
            product.category;

        card.querySelector(".add-cart-btn").addEventListener(
            "click",
            () => addToCart(product)
        );

        productContainer.appendChild(card);
    });
}

// Search, filter and sort
function filterProducts() {
    let filtered = [...allProducts];

    const searchValue =
        searchInput.value.toLowerCase();

    const selectedCategory = categoryFilter.value;

    filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(searchValue)
    );

    if (selectedCategory !== "all") {
        filtered = filtered.filter(product =>
            product.category === selectedCategory
        );
    }

    if (sortFilter.value === "low") {
        filtered.sort((a, b) => a.price - b.price);
    }

    if (sortFilter.value === "high") {
        filtered.sort((a, b) => b.price - a.price);
    }

    displayProducts(filtered);
}

// Event listeners
searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);
sortFilter.addEventListener("change", filterProducts);

// Start
displayCart();
loadProducts();
