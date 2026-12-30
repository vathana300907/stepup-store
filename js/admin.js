
// ==========================================
// ADMIN PAGE
// Product CRUD (Search / Filter / Sort)
// Order Management + Dashboard Statistics
// ==========================================

// ---------- Dashboard Statistics ----------
function stats() {
    const ps = getProducts();
    const os = getOrders();

    const revenue = os
        .filter(o => o.status !== 'Cancelled')
        .reduce((s, o) => s + o.total, 0);

    $('#stats').innerHTML = [
        ['Products', ps.length],
        ['Pairs in stock', ps.reduce((s, p) => s + p.stock, 0)],
        ['Orders', os.length],
        ['Revenue', money(revenue)]
    ]
        .map(([k, v]) => `
            <div>
                <small class="mut">${k}</small>
                <b>${v}</b>
            </div>
        `)
        .join('');
}


// ==========================================
// PRODUCTS MANAGEMENT
// ==========================================

// ---------- Render Products ----------
function renderProducts() {
    const q = $('#pq').value.trim().toLowerCase();
    const c = $('#pc').value;

    const list = getProducts()
        .filter(p =>
            (c === 'All' || p.category === c) &&
            p.name.toLowerCase().includes(q)
        )
        .sort(SORTS[$('#ps').value]);

    $('#prow').innerHTML = list
        .map(p => `
            <tr>
                <td>
                    <img src="../images/${esc(p.image)}" alt="">
                </td>

                <td>
                    <b>${esc(p.name)}</b>
                </td>

                <td>${esc(p.category)}</td>

                <td>${money(p.price)}</td>

                <td style="color:${p.stock <= 5 ? '#c0392b' : 'inherit'}">
                    ${p.stock}
                </td>

                <td>${fmtDate(p.createdAt)}</td>

                <td class="acts">
                    <button class="btn sm ghost" data-edit="${esc(p.id)}">
                        Edit
                    </button>

                    <button class="btn sm red" data-del="${esc(p.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `)
        .join('') || `
            <tr>
                <td colspan="7">No products found</td>
            </tr>
        `;

    stats();
}


// ---------- Product Form Setup ----------
const dlg = $('#dlg');
const pf = $('#pform').elements;

// Product Images
$('#pimg').innerHTML = Array.from(
    { length: 16 },
    (_, i) => `<option>shoe${i + 1}.png</option>`
).join('');

// Product Categories
$('#pcat').innerHTML = CATS
    .map(c => `<option>${c}</option>`)
    .join('');

// Filter Categories
$('#pc').innerHTML = ['All', ...CATS]
    .map(c => `<option>${c}</option>`)
    .join('');


// ---------- Open Add / Edit Form ----------
function openForm(p) {
    $('#pform').reset();

    $$('#pform .bad').forEach(i => setErr(i, ''));

    $('#dtitle').textContent = p
        ? 'Edit product'
        : 'Add product';

    pf.pid.value = p ? p.id : '';

    if (p) {
        Object.assign(pf, {});

        [
            pf.pname.value,
            pf.pcat.value,
            pf.pprice.value,
            pf.pstock.value,
            pf.pimg.value,
            pf.pbadge.value,
            pf.pdesc.value
        ] = [
            p.name,
            p.category,
            p.price,
            p.stock,
            p.image,
            p.badge,
            p.description
        ];
    }

    dlg.showModal();
}


// ---------- Add Button ----------
$('#add').onclick = () => openForm(null);


// ---------- Cancel Button ----------
$('#cancel').onclick = () => dlg.close();


// ---------- Submit Product Form ----------
$('#pform').addEventListener('submit', e => {
    e.preventDefault();

    const ps = getProducts();
    const editing = pf.pid.value;
    const name = pf.pname.value.trim();

    // Check Duplicate Product Name
    const dup = ps.some(p =>
        p.name.toLowerCase() === name.toLowerCase() &&
        p.id !== editing
    );

    // Validate Form Inputs
    const ok = [
        setErr(
            pf.pname,
            !RX.title.test(name)
                ? 'Name: 2-30 letters or numbers'
                : dup
                    ? 'This name already exists'
                    : ''
        ),

        setErr(
            pf.pprice,
            RX.money.test(pf.pprice.value) && +pf.pprice.value > 0
                ? ''
                : 'Price like 89 or 89.50'
        ),

        setErr(
            pf.pstock,
            /^\d{1,4}$/.test(pf.pstock.value)
                ? ''
                : 'Stock must be a whole number'
        ),

        setErr(
            pf.pdesc,
            pf.pdesc.value.trim().length >= 10
                ? ''
                : 'Description needs 10+ characters'
        )
    ].every(Boolean);

    if (!ok) return;

    // Collect Product Data
    const data = {
        name,
        category: pf.pcat.value,
        price: +pf.pprice.value,
        stock: +pf.pstock.value,
        image: pf.pimg.value,
        badge: pf.pbadge.value,
        description: pf.pdesc.value.trim()
    };

    // UPDATE Existing Product
    if (editing) {
        Object.assign(
            ps.find(p => p.id === editing),
            data
        );
    }

    // CREATE New Product
    else {
        ps.push({
            ...data,

            id: name.toLowerCase()
                .replace(/[^a-z0-9]+/g, '-') +
                '-' + Date.now().toString(36),

            rating: 4.5,
            reviews: 0,
            bg: COLORS[ps.length % COLORS.length],
            createdAt: new Date().toISOString()
        });
    }

    // Save Product Data
    if (save(KEYS.products, ps)) {
        dlg.close();

        renderProducts();

        toast(
            editing
                ? 'Product updated'
                : 'Product added'
        );
    }
});


// ---------- Edit / Delete Product ----------
$('#prow').addEventListener('click', e => {
    const b = e.target.closest('button');

    if (!b) return;

    const ps = getProducts();

    // Edit Product
    if (b.dataset.edit) {
        openForm(
            ps.find(p => p.id === b.dataset.edit)
        );
    }

    // Delete Product
    if (
        b.dataset.del &&
        confirm('Delete this product?')
    ) {
        save(
            KEYS.products,
            ps.filter(p => p.id !== b.dataset.del)
        );

        renderProducts();

        toast('Product deleted');
    }
});


// ---------- Product Search / Filter / Sort ----------
['pq', 'pc', 'ps'].forEach(i => {
    $('#' + i).addEventListener('input', renderProducts);
});


// ==========================================
// ORDERS MANAGEMENT
// ==========================================

// ---------- Order Status Options ----------
$('#ost').innerHTML = ['All', ...STATUSES]
    .map(s => `<option>${s}</option>`)
    .join('');


// ---------- Render Orders ----------
function renderOrders() {
    const q = $('#oq').value.trim().toLowerCase();
    const st = $('#ost').value;
    const range = +$('#orange').value;

    const list = getOrders()
        .filter(o =>
            (st === 'All' || o.status === st) &&

            (
                o.id +
                o.customer.name +
                o.customer.phone
            )
                .toLowerCase()
                .includes(q) &&

            (
                !range ||
                Date.now() - new Date(o.createdAt) <=
                range * 864e5
            )
        )
        .sort((a, b) =>
            new Date(b.createdAt) -
            new Date(a.createdAt)
        );

    $('#orow').innerHTML = list
        .map(o => `
            <tr>
                <td>
                    <b>${esc(o.id)}</b>
                </td>

                <td>
                    ${fmtDate(o.createdAt)}
                    <br>
                    <small class="mut">
                        ${timeAgo(o.createdAt)}
                    </small>
                </td>

                <td>
                    ${esc(o.customer.name)}
                    <br>

                    <small class="mut">
                        ${esc(o.customer.phone)}
                        &middot;
                        ${esc(o.customer.city)}
                    </small>
                </td>

                <td>
                    ${o.items
                        .map(i =>
                            `${esc(i.name)} (${i.size}) x${i.qty}`
                        )
                        .join('<br>')
                    }
                </td>

                <td>${money(o.total)}</td>

                <td>
                    <select data-status="${esc(o.id)}">
                        ${STATUSES
                            .map(s => `
                                <option ${s === o.status ? 'selected' : ''}>
                                    ${s}
                                </option>
                            `)
                            .join('')
                        }
                    </select>
                </td>

                <td>
                    <button
                        class="btn sm red"
                        data-odel="${esc(o.id)}"
                    >
                        Delete
                    </button>
                </td>
            </tr>
        `)
        .join('') || `
            <tr>
                <td colspan="7">No orders found</td>
            </tr>
        `;

    stats();
}


// ---------- Update Order Status ----------
$('#orow').addEventListener('change', e => {
    if (!e.target.dataset.status) return;

    const os = getOrders();

    os.find(
        o => o.id === e.target.dataset.status
    ).status = e.target.value;

    save(KEYS.orders, os);

    renderOrders();

    toast('Status updated');
});


// ---------- Delete Order ----------
$('#orow').addEventListener('click', e => {
    const id = e.target.dataset.odel;

    if (
        !id ||
        !confirm('Delete order ' + id + '?')
    ) return;

    save(
        KEYS.orders,
        getOrders().filter(o => o.id !== id)
    );

    renderOrders();
});


// ---------- Order Search / Filter ----------
['oq', 'ost', 'orange'].forEach(i => {
    $('#' + i).addEventListener('input', renderOrders);
});


// ==========================================
// RESET ALL DATA
// ==========================================

$('#reset').onclick = () => {
    if (
        confirm('Reset all data back to the sample data?')
    ) {
        Object.values(KEYS).forEach(k => {
            localStorage.removeItem(k);
        });

        location.reload();
    }
};


// ==========================================
// INITIALIZE ADMIN PAGE
// ==========================================

renderProducts();
renderOrders();
