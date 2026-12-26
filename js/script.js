
let API = `https://6b2ce45a8ba0cd654a3f606e.mockapi.io/products`;

let productsBox = document.querySelector(".products");
let searchInput = document.querySelector("#searchInput");
let allProducts = [];

let cart = JSON.parse(localStorage.getItem("cart")) || [];

// PRODUCTS

function render(data, box = productsBox) {
    if (!box) return;

    box.innerHTML = "";

    data.forEach(item => {
        box.innerHTML += `
            <div class="product_card">
                <div class="product_img">
                    <img src="${item.image}" alt="${item.name}">
                </div>

                <div class="product_info">
                    <h3>${item.name}</h3>
                    <p><span>${item.price}</span> so'm</p>

                    <button onclick='AddToCart("${item.id}")'>
                        Savatga qo‘shish
                    </button>
                </div>
            </div>
        `;
    });
}

async function getProducts() {
    try {
        let res = await fetch(API);

        if (!res.ok) {
            throw new Error("API dan ma'lumot kelmadi");
        }

        let data = await res.json();

        allProducts = data;

        render(allProducts);

    } catch (err) {
        console.log(err);
    }
}

if (productsBox) {
    getProducts();
}

// SEARCH

if (searchInput) {
    searchInput.addEventListener("input", () => {
        let filtered = allProducts.filter(item =>
            item.name.toLowerCase().includes(searchInput.value.toLowerCase())
        );

        render(filtered);
    });
}

// SLIDER

let slides = document.querySelectorAll(".slide");
let dots = document.querySelectorAll(".dot");
let index = 0;

if (slides.length > 0 && dots.length > 0) {
    setInterval(() => {
        slides[index].classList.remove("active");
        dots[index].classList.remove("active");

        index = (index + 1) % slides.length;

        slides[index].classList.add("active");
        dots[index].classList.add("active");
    }, 7000);
}

// CATEGORY

let catalogLinks = document.querySelectorAll(".catalog a");

catalogLinks.forEach(link => {
    link.addEventListener("click", () => {
        let category = link.dataset.category;

        if (category === "all") {
            render(allProducts);
        } else {
            let filtered = allProducts.filter(item =>
                item.category.toLowerCase() === category
            );

            render(filtered);
        }
    });
});

// CART

let cartBox = document.querySelector(".cart_products");
let cartTotal = document.querySelector(".cart_total span");
let finalTotal = document.querySelector(".final_total");

function renderCart() {
    localStorage.setItem("cart", JSON.stringify(cart));

    if (!cartBox) return;

    cartBox.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        cartBox.innerHTML = `
            <h3 class="empty_cart">
                Savatingiz hozircha bo‘sh!
            </h3>
        `;
    }

    cart.forEach(item => {
        total += Number(item.price) * item.quantity;

        cartBox.innerHTML += `
            <div class="cart_item">
                <img src="${item.image}" alt="${item.name}">

                <h3>${item.name}</h3>

                <p>${item.price} so'm</p>

                <button data-action="minus" data-id="${item.id}">−</button>

                <span>${item.quantity}</span>

                <button data-action="plus" data-id="${item.id}">+</button>

                <button data-action="delete" data-id="${item.id}">
                    O'chirish
                </button>
            </div>
        `;
    });

    if (cartTotal) {
        cartTotal.textContent = total.toLocaleString("uz-UZ");
    }

    if (finalTotal) {
        finalTotal.textContent = total.toLocaleString("uz-UZ") + " so'm";
    }
}

// CART BUTTONS

if (cartBox) {
    cartBox.addEventListener("click", function(e) {
        let button = e.target.closest("button");

        if (!button) return;

        let id = button.dataset.id;
        let action = button.dataset.action;

        if (action === "plus") {
            changeQuantity(id, 1);
        }

        if (action === "minus") {
            changeQuantity(id, -1);
        }

        if (action === "delete") {
            removeFromCart(id);
        }
    });
}

// ADD TO CART

function AddToCart(id) {
    let product = allProducts.find(item =>
        String(item.id) === String(id)
    );

    if (!product) return;

    let found = cart.find(item =>
        String(item.id) === String(id)
    );

    if (found) {
        found.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    renderCart();
}

// CHANGE QUANTITY

function changeQuantity(id, amount) {
    let product = cart.find(item =>
        String(item.id) === String(id)
    );

    if (!product) return;

    product.quantity += amount;

    if (product.quantity <= 0) {
        cart = cart.filter(item =>
            String(item.id) !== String(id)
        );
    }

    renderCart();
}

// REMOVE FROM CART

function removeFromCart(id) {
    cart = cart.filter(item =>
        String(item.id) !== String(id)
    );

    renderCart();
}

renderCart();

// CHECKOUT

let checkoutForm = document.querySelector(".checkout_form");

if (checkoutForm) {
    checkoutForm.addEventListener("submit", function(e) {
        e.preventDefault();

        if (cart.length === 0) {
            alert("Savatingiz bo'sh!");
            return;
        }

        let customerName = document.querySelector(".customer_name").value;
        let customerPhone = document.querySelector(".customer_phone").value;
        let customerAddress = document.querySelector(".customer_address").value;
        let paymentType = document.querySelector(".payment_type").value;

        let order = {
            id: Date.now(),
            name: customerName,
            phone: customerPhone,
            address: customerAddress,
            payment: paymentType,
            products: [...cart],
            total: cart.reduce((sum, item) => {
                return sum + Number(item.price) * item.quantity;
            }, 0)
        };

        let orders = JSON.parse(localStorage.getItem("orders")) || [];

        orders.push(order);

        localStorage.setItem("orders", JSON.stringify(orders));

        cart = [];

        localStorage.setItem("cart", JSON.stringify(cart));

        renderCart();

        checkoutForm.reset();

        alert("Buyurtmangiz muvaffaqiyatli qabul qilindi!");
    });
}
