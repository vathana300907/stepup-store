
// ==========================================
// SHARED HELPERS
// LocalStorage + JSON
// Validation (Regex)
// Formatting (Date / Money)
// Small UI Helpers
// ==========================================


// ---------- STORAGE KEYS ----------
const KEYS = {
    products: 'stepup_products',
    cart: 'stepup_cart',
    orders: 'stepup_orders',
    msgs: 'stepup_messages'
};


// ---------- DOM SELECTORS ----------
const $ = (s, r = document) => r.querySelector(s);

const $$ = (s, r = document) =>
    [...r.querySelectorAll(s)];


// ==========================================
// LOCAL STORAGE (JSON)
// ==========================================

// ---------- Load Data ----------
function load(key, fallback) {
    try {
        const raw = localStorage.getItem(key);

        return raw
            ? JSON.parse(raw)
            : fallback;

    } catch (err) {
        console.error('Cannot read', key, err);

        return fallback;
    }
}


// ---------- Save Data ----------
function save(key, value) {
    try {
        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch (err) {
        toast(
            'Could not save data (storage full or blocked)',
            'error'
        );

        return false;
    }
}


// ---------- Get Data ----------
const getProducts = () =>
    load(KEYS.products, []);

const getCart = () =>
    load(KEYS.cart, []);

const getOrders = () =>
    load(KEYS.orders, []);


// ---------- Initialize Sample Data ----------
(function seed() {

    // First visit: fill localStorage with sample data

    if (localStorage.getItem(KEYS.products) === null) {
        save(KEYS.products, DEFAULT_PRODUCTS);
    }

    if (localStorage.getItem(KEYS.orders) === null) {
        save(KEYS.orders, makeSampleOrders());
    }

})();


// ==========================================
// FORM VALIDATION (REGEX)
// ==========================================

const RX = {

    // Name: Khmer / English letters, 2-50 characters
    name: /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]{1,49}$/u,

    // Cambodian phone number
    phone: /^(\+855|0)[1-9]\d{7,8}$/,

    // Email validation
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,

    // Promotion code
    promo: /^[A-Z0-9]{4,12}$/,

    // Money validation
    money: /^\d{1,4}(\.\d{1,2})?$/,

    // Product title: 2-30 characters
    title: /^[\p{L}\p{N}\s'-]{2,30}$/u

};


// ---------- Show / Clear Error ----------
function setErr(input, msg) {

    input.classList.toggle('bad', !!msg);

    const e = input
        .closest('.f')
        ?.querySelector('.err');

    if (e) {
        e.textContent = msg || '';
    }

    return !msg;
}


// ---------- Clean Phone Number ----------
const cleanPhone = v =>
    v.replace(/[\s-]/g, '');


// ==========================================
// DATA FORMATTING
// ==========================================


// ---------- Currency Formatting ----------
const money = n =>
    '$' + Number(n).toFixed(2);


// ---------- Date Formatting ----------
const fmtDate = d =>
    new Date(d).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });


// ---------- Add Days to Date ----------
const addDays = (d, n) => {

    const x = new Date(d);

    x.setDate(x.getDate() + n);

    return x;
};


// ---------- Time Ago ----------
function timeAgo(d) {

    const days = Math.floor(
        (Date.now() - new Date(d)) / 864e5
    );

    return days <= 0
        ? 'Today'
        : days === 1
            ? 'Yesterday'
            : days + ' days ago';
}


// ---------- HTML Escape ----------
const esc = s =>
    String(s).replace(
        /[&<>"']/g,
        c => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[c])
    );


// ==========================================
// PRODUCT SORTING
// ==========================================

const SORTS = {

    // Newest products first
    newest: (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt),

    // Lowest price first
    price_asc: (a, b) =>
        a.price - b.price,

    // Highest price first
    price_desc: (a, b) =>
        b.price - a.price,

    // Sort alphabetically
    name: (a, b) =>
        a.name.localeCompare(b.name),

    // Highest rating first
    rating: (a, b) =>
        b.rating - a.rating

};


// ---------- Star Rating ----------
const stars = r =>
    `<span class="star">&#9733;</span> ${r}`;


// ==========================================
// UI HELPERS
// ==========================================


// ---------- Toast Notification ----------
let toastTimer;

function toast(msg, type = '') {

    let t = $('#toast');

    if (!t) {

        t = document.createElement('div');

        t.id = 'toast';

        document.body.append(t);
    }

    t.textContent = msg;

    t.className = 'show ' + type;

    clearTimeout(toastTimer);

    toastTimer = setTimeout(
        () => t.className = '',
        2500
    );

}


// ==========================================
// SHOPPING BAG
// ==========================================

// ---------- Update Bag Quantity ----------
function updateBag() {

    // Calculate total quantity using reduce()

    const n = getCart().reduce(
        (s, i) => s + i.qty,
        0
    );

    const b = $('#bagBtn');

    if (b) {

        b.textContent = n
            ? `Bag (${n})`
            : 'Bag';

    }

}


// ---------- Initialize Bag on Page Load ----------
document.addEventListener(
    'DOMContentLoaded',
    updateBag
);
