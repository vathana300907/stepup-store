
// ==========================================
// PRODUCT DETAIL PAGE
// Read Product by URL (?id=)
// Choose Size + Quantity
// Add to Bag / Buy Now
// Show Related Products
// ==========================================


// ---------- Get Product ID from URL ----------
const id = new URLSearchParams(location.search).get('id');


// ---------- Find Product ----------
const all = getProducts();

const p = all.find(x => x.id === id);


// ---------- Main Product Container ----------
const root = $('#product');


// ==========================================
// CHECK PRODUCT
// ==========================================

if (!p) {

    // Product Not Found

    root.innerHTML = `
        <div class="empty">
            <h2>CHOOSE A PAIR FIRST</h2>

            <a class="btn" href="index.html#shop">
                Go to shop
            </a>
        </div>
    `;

} else {

    // ==========================================
    // PRODUCT INFORMATION
    // ==========================================

    document.title = p.name + ' | STEPUP';


    // ---------- Related Products ----------
    const like = all
        .filter(x =>
            x.category === p.category &&
            x.id !== p.id
        )
        .slice(0, 3);


    // ==========================================
    // DISPLAY PRODUCT DETAILS
    // ==========================================

    root.innerHTML = `

        <!-- Breadcrumb Navigation -->

        <p class="mut" style="font-size:.9rem">

            <a href="index.html">Home</a> /

            <a href="index.html#shop">Shop</a> /

            ${esc(p.name)}

        </p>


        <div class="detail">

            <!-- Product Image -->

            <div
                class="big"
                style="background:${p.bg}"
            >

                <img
                    src="../images/${esc(p.image)}"
                    alt="${esc(p.name)}"
                    style="width:100%;max-width:36rem;margin:auto"
                >

            </div>


            <!-- Product Information and Form -->

            <form id="addForm" novalidate>

                <div>

                    <span class="badge">
                        ${esc(p.category)}
                    </span>

                    <h1 style="font-size:3rem;margin-top:.75rem">
                        ${esc(p.name)}
                    </h1>

                    <p class="mut" style="margin-top:.5rem">
                        ${stars(p.rating)}
                        (${p.reviews} reviews)
                    </p>

                    <p class="price" style="margin-top:1rem">
                        ${money(p.price)}
                    </p>

                    <p
                        class="mut"
                        style="margin-top:1rem;max-width:28rem"
                    >
                        ${esc(p.description)}
                    </p>


                    <!-- Stock Status -->

                    <p
                        style="margin-top:.75rem;font-weight:600;color:${p.stock <= 5 ? '#c0392b' : '#2e7d32'}"
                    >

                        ${
                            p.stock === 0
                                ? 'Sold out'
                                : p.stock <= 5
                                    ? 'Only ' + p.stock + ' left'
                                    : 'In stock'
                        }

                    </p>

                </div>


                <!-- Select Shoe Size -->

                <fieldset
                    class="f"
                    style="border:0;padding:0;margin:0"
                >

                    <legend
                        style="font-weight:700;margin-bottom:.75rem"
                    >
                        Select size (EU)
                    </legend>

                    <div class="chips">

                        ${SIZES.map(s => `
                            <label class="chip">

                                <input
                                    type="radio"
                                    name="size"
                                    value="${s}"
                                >

                                <span>${s}</span>

                            </label>
                        `).join('')}

                    </div>

                    <small
                        class="err"
                        id="sizeErr"
                    ></small>

                </fieldset>


                <!-- Quantity Selection -->

                <div>

                    <p style="font-weight:700;margin-bottom:.5rem">
                        Quantity
                    </p>

                    <div class="qty">

                        <button
                            type="button"
                            id="minus"
                            aria-label="Less"
                        >
                            &minus;
                        </button>

                        <b id="q">1</b>

                        <button
                            type="button"
                            id="plus"
                            aria-label="More"
                        >
                            +
                        </button>

                    </div>

                </div>


                <!-- Add to Bag / Buy Now Buttons -->

                <div
                    style="display:flex;gap:.75rem;flex-wrap:wrap"
                >

                    <button
                        class="btn"
                        data-go="0"
                        ${p.stock === 0 ? 'disabled' : ''}
                    >
                        Add to bag
                    </button>

                    <button
                        class="btn ghost"
                        data-go="1"
                        ${p.stock === 0 ? 'disabled' : ''}
                    >
                        Buy now
                    </button>

                </div>

            </form>

        </div>


        <!-- You May Also Like -->

        <h2 style="font-size:2rem;margin-top:5rem">
            YOU MAY ALSO LIKE
        </h2>

        <div class="like">

            ${like.map(x => `

                <a
                    href="buy.html?id=${encodeURIComponent(x.id)}"
                    style="background:${x.bg}"
                >

                    <img
                        src="../images/${esc(x.image)}"
                        alt="${esc(x.name)}"
                    >

                    ${esc(x.name)}

                    <br>

                    <span class="mut">
                        ${money(x.price)}
                    </span>

                </a>

            `).join('')}

        </div>

    `;


    // ==========================================
    // QUANTITY MANAGEMENT
    // ==========================================

    let qty = 1;

    const q = $('#q');


    // ---------- Decrease Quantity ----------
    $('#minus').onclick = () => {

        qty = Math.max(1, qty - 1);

        q.textContent = qty;

    };


    // ---------- Increase Quantity ----------
    $('#plus').onclick = () => {

        qty = Math.min(p.stock, qty + 1);

        q.textContent = qty;

    };


    // ==========================================
    // ADD TO BAG / BUY NOW
    // ==========================================

    let go = 0;


    // ---------- Identify Button ----------
    $$('#addForm .btn').forEach(b => {

        b.addEventListener('click', () => {

            go = +b.dataset.go;

        });

    });


    // ==========================================
    // SUBMIT PRODUCT FORM
    // ==========================================

    $('#addForm').addEventListener('submit', e => {

        e.preventDefault();


        // ---------- Check Selected Size ----------
        const size = $('input[name=size]:checked');

        $('#sizeErr').textContent = size
            ? ''
            : 'Please select a size';

        if (!size) return;


        // ---------- Get Shopping Cart ----------
        const cart = getCart();


        // Find Existing Product with Same Size
        const line = cart.find(i =>
            i.id === p.id &&
            i.size === +size.value
        );


        // Calculate Total Quantity
        const total = (line ? line.qty : 0) + qty;


        // ---------- Check Available Stock ----------
        if (total > p.stock) {

            toast(
                `Only ${p.stock} in stock`,
                'error'
            );

            return;

        }


        // ---------- Add / Update Cart ----------
        if (line) {

            line.qty = total;

        } else {

            cart.push({
                id: p.id,
                size: +size.value,
                qty
            });

        }


        // ---------- Save Cart to LocalStorage ----------
        if (!save(KEYS.cart, cart)) return;


        // ---------- Update Bag Quantity ----------
        updateBag();


        // ---------- Redirect or Show Notification ----------
        if (go) {

            location.href = 'cart.html';

        } else {

            toast(`${p.name} added to bag`);

        }

    });

}
