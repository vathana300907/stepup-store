
// ==========================================
// STEPUP - HOME PAGE
// Product Grid
// Search / Filter / Sort
// Customer Reviews
// Contact Form
// Summary Cards
// Hidden Admin Access
// ==========================================


// ==========================================
// PRODUCT CARD
// ==========================================

// Create Product Card HTML

const card = p => `

    <article class="card">

        <!-- Product Image -->

        <div
            class="pic"
            style="background:${p.bg}"
        >

            <!-- Product Badge -->

            ${
                p.badge
                    ? `
                        <span class="tag ${p.badge}">
                            ${esc(p.badge)}
                        </span>
                    `
                    : ''
            }


            <!-- Sold Out Badge -->

            ${
                p.stock === 0
                    ? `
                        <span
                            class="tag"
                            style="left:auto;right:1rem"
                        >
                            Sold out
                        </span>
                    `
                    : ''
            }


            <img
                src="../images/${esc(p.image)}"
                alt="${esc(p.name)}"
            >

        </div>


        <!-- Product Information -->

        <div class="meta">

            <div>

                <h3>${esc(p.name)}</h3>

                <small>
                    ${esc(p.category)}
                    &middot;
                    ${stars(p.rating)}
                </small>

            </div>

            <b>
                ${money(p.price).replace('.00', '')}
            </b>

        </div>


        <!-- Buy Now Button -->

        <a
            class="btn"
            href="buy.html?id=${encodeURIComponent(p.id)}"
        >
            Buy now
        </a>

    </article>

`;


// ==========================================
// PRODUCT SHOP
// ==========================================


// ---------- Render Product Grid ----------
function renderShop() {

    const q = $('#q').value.trim().toLowerCase();

    const cat = $('#cat').value;

    const sort = $('#sort').value;


    // Search + Filter + Sort Products
    const list = getProducts()

        .filter(p =>
            (cat === 'All' || p.category === cat) &&
            (
                p.name + ' ' + p.category
            )
                .toLowerCase()
                .includes(q)
        )

        .sort(SORTS[sort]);


    // Display Product Count
    $('#count').textContent =
        `${list.length} shoe${list.length === 1 ? '' : 's'} found`;


    // Display Product Cards
    $('#grid').innerHTML =

        list.map(card).join('') ||

        '<p class="mut">No shoes match your search.</p>';

}


// ==========================================
// CATEGORY FILTER
// ==========================================

// Create Category Options

$('#cat').innerHTML = ['All', ...CATS]

    .map(c => `<option>${c}</option>`)

    .join('');


// ---------- Search / Filter / Sort Events ----------
['q', 'cat', 'sort'].forEach(id => {

    $('#' + id).addEventListener(
        'input',
        renderShop
    );

});


// ---------- Initial Product Rendering ----------
renderShop();


// ==========================================
// PRODUCT THUMBNAILS
// ==========================================

// Display Product Images

$('#thumbs').innerHTML = getProducts()

    .map(p => `

        <a
            href="buy.html?id=${encodeURIComponent(p.id)}"
            title="${esc(p.name)}"
        >

            <img
                src="../images/${esc(p.image)}"
                alt="${esc(p.name)}"
            >

        </a>

    `)

    .join('');


// ==========================================
// CUSTOMER REVIEWS
// ==========================================

// Display Customer Reviews

$('#reviews').innerHTML = REVIEWS

    .map(r => `

        <figure
            class="rev"
            style="margin:0"
        >

            <div>

                <!-- Star Rating -->

                <div class="star">
                    &#9733;&#9733;&#9733;&#9733;&#9733;
                </div>


                <!-- Review Text -->

                <p
                    style="margin-top:.75rem;font-size:1.1rem;color:#e5e5e5"
                >
                    &ldquo;${esc(r.text)}&rdquo;
                </p>

            </div>


            <!-- Customer Information -->

            <figcaption class="who">

                <img
                    src="../images/${r.img}"
                    alt="${esc(r.name)}"
                >

                ${esc(r.name)}

            </figcaption>

        </figure>

    `)

    .join('');


// ==========================================
// PROMOTION CODE
// ==========================================

// Copy Promotion Code to Clipboard

$('#claim').addEventListener(
    'click',
    async () => {

        try {

            await navigator.clipboard.writeText(
                'STEPUP20'
            );

            toast(
                'Code STEPUP20 copied. Use it in your bag!'
            );

        } catch (err) {

            toast(
                'Your code: STEPUP20'
            );

        }

    }
);


// ==========================================
// CONTACT FORM
// ==========================================

// Validate and Save Customer Message

$('#contactForm').addEventListener(
    'submit',
    e => {

        e.preventDefault();


        // ---------- Get Form Data ----------
        const f = e.target.elements;


        // ---------- Validate Inputs ----------
        const ok = [

            // Validate Customer Name
            setErr(
                f.cname,

                RX.name.test(f.cname.value.trim())
                    ? ''
                    : 'Enter a valid name (letters only)'
            ),


            // Validate Email
            setErr(
                f.cemail,

                RX.email.test(f.cemail.value.trim())
                    ? ''
                    : 'Enter a valid email'
            ),


            // Validate Message
            setErr(
                f.cmsg,

                f.cmsg.value.trim().length >= 10
                    ? ''
                    : 'Message must be at least 10 characters'
            )

        ].every(Boolean);


        // Stop if Validation Fails
        if (!ok) return;


        // ---------- Get Existing Messages ----------
        const msgs = load(
            KEYS.msgs,
            []
        );


        // ---------- Add New Message ----------
        msgs.push({

            id: Date.now(),

            name: f.cname.value.trim(),

            email: f.cemail.value.trim(),

            message: f.cmsg.value.trim(),

            createdAt: new Date().toISOString()

        });


        // ---------- Save Message ----------
        if (save(KEYS.msgs, msgs)) {

            e.target.reset();

            toast(
                'Message sent. We reply within a day.'
            );

        }

    }
);


// ==========================================
// SUMMARY DASHBOARD CARDS
// ==========================================

// Display Catalogue / Stock / Bag Summary

function renderCards() {

    const ps = getProducts();

    const cart = getCart();


    // Calculate Total Bag Items
    const items = cart.reduce(
        (s, i) => s + i.qty,
        0
    );


    // Calculate Total Bag Price
    const total = cart.reduce(
        (s, i) => {

            const p = ps.find(
                x => x.id === i.id
            );

            return s + (
                p
                    ? p.price * i.qty
                    : 0
            );

        },
        0
    );


    // Display Summary Cards
    $('#cards').innerHTML = [

        ['Shoes in catalogue', ps.length],

        [
            'Pairs in stock',
            ps.reduce((s, p) => s + p.stock, 0)
        ],

        ['Bag items', items],

        ['Bag total', money(total)]

    ]

        .map(([k, v]) => `

            <div>

                <small class="mut">
                    ${k}
                </small>

                <b>${v}</b>

            </div>

        `)

        .join('');

}


// ---------- Initialize Summary Cards ----------
renderCards();


// ==========================================
// HIDDEN ADMIN ACCESS
// ==========================================

// Open Admin Page using URL Hash
// Example: index.html#admin

function checkAdminHash() {

    if (location.hash === '#admin') {

        location.replace('admin.html');

    }

}


// ---------- Check Admin Access ----------
checkAdminHash();


// ---------- Listen for URL Hash Changes ----------
window.addEventListener(
    'hashchange',
    checkAdminHash
);
