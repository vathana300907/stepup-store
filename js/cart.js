
// ==========================================
// SHOPPING BAG & CHECKOUT PAGE
// Update Quantity / Size
// Remove Products
// Apply Promo Code
// Checkout with Validation
// Save Order to LocalStorage
// ==========================================


// ---------- Promo Code ----------
let promo = null;


// ==========================================
// GET CART ITEMS
// ==========================================

// Get products from LocalStorage and match with Cart
const lines = () => {

    const ps = getProducts();

    return getCart()
        .map(i => ({
            ...i,
            p: ps.find(p => p.id === i.id)
        }))
        .filter(l => l.p);

};


// ==========================================
// CALCULATE TOTALS
// ==========================================

function totals() {

    // Calculate Subtotal using reduce()
    const subtotal = lines().reduce(
        (s, l) => s + l.p.price * l.qty,
        0
    );

    // Calculate Discount
    const discount = promo
        ? subtotal * PROMOS[promo]
        : 0;

    // Calculate Shipping Fee
    const shipping =
        subtotal === 0 || subtotal - discount >= 60
            ? 0
            : 3;

    // Return All Calculations
    return {
        subtotal,
        discount,
        shipping,
        total: subtotal - discount + shipping
    };

}


// ==========================================
// RENDER SHOPPING BAG
// ==========================================

function render() {

    const ls = lines();
    const t = totals();

    // Show / Hide Empty Bag
    $('#empty').hidden = ls.length > 0;
    $('#bagArea').hidden = ls.length === 0;


    // ---------- Display Cart Items ----------
    $('#items').innerHTML = ls
        .map((l, n) => `

            <article class="line">

                <!-- Product Image -->

                <div
                    class="im"
                    style="background:${l.p.bg}"
                >

                    <img
                        src="../images/${esc(l.p.image)}"
                        alt="${esc(l.p.name)}"
                    >

                </div>


                <!-- Product Information -->

                <div style="flex:1">

                    <span class="badge">
                        ${esc(l.p.category)}
                    </span>

                    <h3 style="font-size:1.4rem;margin:.4rem 0">
                        ${esc(l.p.name)}
                    </h3>

                    <p class="mut" style="font-size:.9rem">

                        ${money(l.p.price)} each

                        &middot; Size

                        <select data-size="${n}">

                            ${SIZES
                                .map(s => `
                                    <option ${s === l.size ? 'selected' : ''}>
                                        ${s}
                                    </option>
                                `)
                                .join('')
                            }

                        </select>

                    </p>


                    <!-- Quantity Controls -->

                    <div
                        class="qty"
                        style="margin-top:.6rem"
                    >

                        <button
                            data-dec="${n}"
                            aria-label="Less"
                        >
                            &minus;
                        </button>

                        <b>${l.qty}</b>

                        <button
                            data-inc="${n}"
                            aria-label="More"
                        >
                            +
                        </button>

                        <!-- Remove Button -->

                        <button
                            class="btn sm red"
                            data-del="${n}"
                            style="width:auto;height:auto;border-radius:999px;color:#fff;margin-left:.6rem"
                        >
                            Remove
                        </button>

                    </div>

                </div>


                <!-- Product Total Price -->

                <b style="font-size:1.5rem">
                    ${money(l.p.price * l.qty)}
                </b>

            </article>

        `)
        .join('');


    // ==========================================
    // ORDER SUMMARY
    // ==========================================

    $('#sum').innerHTML = `

        <li>
            <span>Items</span>

            <b>
                ${ls.reduce((s, l) => s + l.qty, 0)}
            </b>
        </li>

        <li>
            <span>Subtotal</span>

            <b>
                ${money(t.subtotal)}
            </b>
        </li>

        ${
            t.discount
                ? `
                    <li>
                        <span>Discount (${promo})</span>

                        <b>
                            -${money(t.discount)}
                        </b>
                    </li>
                `
                : ''
        }

        <li>
            <span>Shipping</span>

            <b>
                ${t.shipping ? money(t.shipping) : 'Free'}
            </b>
        </li>

    `;


    // ---------- Final Total ----------
    $('#total').textContent = money(t.total);


    // ---------- Update Bag Quantity ----------
    updateBag();

}


// ==========================================
// CHANGE CART DATA
// ==========================================

function change(n, fn) {

    const c = getCart();

    // Execute Cart Update Function
    fn(c, c[n]);

    // Save Updated Cart
    save(KEYS.cart, c);

    // Refresh Shopping Bag
    render();

}


// ==========================================
// QUANTITY & REMOVE MANAGEMENT
// ==========================================

$('#items').addEventListener('click', e => {

    const b = e.target.closest('button');

    if (!b) return;

    const d = b.dataset;
    const ls = lines();


    // ---------- Increase Quantity ----------
    if (d.inc !== undefined) {

        const l = ls[d.inc];

        if (l.qty >= l.p.stock) {

            return toast(
                'No more stock available',
                'error'
            );

        }

        change(
            d.inc,
            (c, i) => i.qty++
        );

    }


    // ---------- Decrease Quantity ----------
    if (d.dec !== undefined) {

        change(
            d.dec,
            (c, i) => {
                if (i.qty > 1) i.qty--;
            }
        );

    }


    // ---------- Remove Product ----------
    if (d.del !== undefined) {

        change(
            d.del,
            (c, i) => c.splice(+d.del, 1)
        );

    }

});


// ==========================================
// CHANGE PRODUCT SIZE
// ==========================================

$('#items').addEventListener('change', e => {

    if (e.target.dataset.size === undefined) return;

    change(
        e.target.dataset.size,
        (c, i) => {

            // Update Selected Size
            i.size = +e.target.value;


            // Check Duplicate Product + Size
            const twin = c.find(x =>
                x !== i &&
                x.id === i.id &&
                x.size === i.size
            );


            // Merge Quantity if Duplicate Exists
            if (twin) {

                twin.qty += i.qty;

                c.splice(
                    c.indexOf(i),
                    1
                );

            }

        }
    );

});


// ==========================================
// CLEAR SHOPPING BAG
// ==========================================

$('#clear').onclick = () => {

    if (
        confirm('Remove everything from your bag?')
    ) {

        save(KEYS.cart, []);

        render();

    }

};


// ==========================================
// CHECKOUT PROCESS
// ==========================================

$('#checkout').addEventListener('submit', e => {

    e.preventDefault();


    // ---------- Get Form Data ----------
    const f = e.target.elements;

    const ls = lines();


    // ==========================================
    // CUSTOMER INFORMATION VALIDATION
    // ==========================================

    const ok = [

        // Validate Customer Name
        setErr(
            f.name2,

            RX.name.test(f.name2.value.trim())
                ? ''
                : 'Enter your full name (letters only)'
        ),


        // Validate Phone Number
        setErr(
            f.phone,

            RX.phone.test(cleanPhone(f.phone.value))
                ? ''
                : 'Phone like 012345678 or +85512345678'
        ),


        // Validate Email
        setErr(
            f.email,

            !f.email.value.trim() ||
            RX.email.test(f.email.value.trim())
                ? ''
                : 'Enter a valid email or leave empty'
        ),


        // Validate City / Province
        setErr(
            f.city,

            f.city.value.trim().length >= 2
                ? ''
                : 'Enter your city / province'
        ),


        // Validate Address
        setErr(
            f.address,

            f.address.value.trim().length >= 8
                ? ''
                : 'Address must be at least 8 characters'
        )

    ].every(Boolean);


    // Stop if Validation Fails
    if (!ok) {

        return toast(
            'Please fix the highlighted fields',
            'error'
        );

    }


    // ==========================================
    // CONFIRM ORDER
    // ==========================================

    if (
        !confirm(
            'Place this order for ' +
            money(totals().total) +
            '?'
        )
    ) return;


    // ==========================================
    // SAVE ORDER
    // ==========================================

    try {

        // ---------- Get Latest Product Data ----------
        const ps = getProducts();


        // ---------- Re-check Stock ----------
        ls.forEach(l => {

            if (l.qty > l.p.stock) {

                throw new Error(
                    `${l.p.name}: only ${l.p.stock} left`
                );

            }

        });


        // ---------- Reduce Product Stock ----------
        ls.forEach(l => {

            ps.find(
                p => p.id === l.p.id
            ).stock -= l.qty;

        });


        // ---------- Get Order Information ----------
        const t = totals();

        const orders = getOrders();


        // ==========================================
        // CREATE NEW ORDER OBJECT
        // ==========================================

        const order = {

            id: 'ORD-' + (1000 + orders.length + 1),

            createdAt: new Date().toISOString(),


            // Customer Information
            customer: {

                name: f.name2.value.trim(),

                phone: cleanPhone(f.phone.value),

                email: f.email.value.trim(),

                city: f.city.value.trim(),

                address: f.address.value.trim()

            },


            // Payment Method
            payment: $('input[name=pay]:checked').value,


            // Ordered Products
            items: ls.map(l => ({

                id: l.p.id,

                name: l.p.name,

                image: l.p.image,

                size: l.size,

                qty: l.qty,

                price: l.p.price

            })),


            // Order Price Information
            ...t,


            // Initial Order Status
            status: 'Pending'

        };


        // ---------- Add Order to Orders Array ----------
        orders.push(order);


        // ---------- Save Orders and Products ----------
        if (
            !save(KEYS.orders, orders) ||
            !save(KEYS.products, ps)
        ) {

            throw new Error('Could not save order');

        }


        // ---------- Clear Shopping Bag ----------
        save(KEYS.cart, []);


        // ==========================================
        // ORDER SUCCESS MESSAGE
        // ==========================================

        $('#bagArea').hidden = true;

        $('#done').hidden = false;


        $('#done').innerHTML = `

            <h1 style="font-size:3rem">
                ORDER PLACED
            </h1>


            <p style="font-size:1.2rem">

                Thank you,

                <b>
                    ${esc(order.customer.name)}
                </b>!

            </p>


            <p>

                Order

                <b>${order.id}</b>

                &middot;

                ${fmtDate(order.createdAt)}

                <br>


                Total

                <b>${money(order.total)}</b>

                (${esc(order.payment)})

                <br>


                Estimated delivery:

                <b>
                    ${fmtDate(addDays(order.createdAt, 3))}
                </b>

            </p>


            ${
                order.payment === 'ABA Pay'
                    ? `
                        <img
                            src="../images/ABA.png"
                            alt="ABA KHQR"
                            style="max-width:16rem"
                        >
                    `
                    : ''
            }


            <a class="btn" href="index.html#shop">
                Continue shopping
            </a>

        `;


        // ---------- Update Shopping Bag ----------
        updateBag();


    } catch (err) {

        // Show Error Message
        toast(err.message, 'error');

    }

});


// ==========================================
// INITIALIZE SHOPPING BAG PAGE
// ==========================================

render();
