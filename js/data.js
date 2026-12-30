
// ==========================================
// STEPUP - SAMPLE DATA & CONFIGURATION
// Product Data
// Categories / Sizes / Statuses
// Promo Codes / Colors
// Customer Reviews
// Sample Orders
// ==========================================


// ==========================================
// GENERAL CONFIGURATION
// ==========================================


// ---------- Available Shoe Sizes ----------
const SIZES = [
    38, 39, 40, 41, 42, 43, 44
];


// ---------- Product Categories ----------
const CATS = [
    'Running',
    'Casual',
    'Lifestyle',
    'Training'
];


// ---------- Order Statuses ----------
const STATUSES = [
    'Pending',
    'Confirmed',
    'Shipped',
    'Delivered',
    'Cancelled'
];


// ---------- Promotion Codes ----------
const PROMOS = {
    STEPUP20: 0.2,  // 20% discount
    WELCOME10: 0.1  // 10% discount
};


// ---------- Product Background Colors ----------
const COLORS = [
    '#e0f2fe',
    '#fef3c7',
    '#e7e5e4',
    '#e4e4e7',
    '#ffedd5',
    '#d1fae5',
    '#ffe4e6',
    '#e2e8f0',
    '#ede9fe',
    '#ecfccb',
    '#fff7ed',
    '#d1d5db',
    '#fce7f3',
    '#cffafe',
    '#fef9c3',
    '#ccfbf1'
];


// ==========================================
// RAW PRODUCT DATA
// ==========================================

// Data Structure:
// [id, name, category, price, badge,
//  description, rating, reviews, stock]

const RAW = [

    [
        'urban-flex',
        'Urban Flex',
        'Running',
        89,
        'New',
        'Lightweight running shoe with a breathable knit upper and soft foam cushioning.',
        4.8,
        128,
        24
    ],

    [
        'street-runner',
        'Street Runner',
        'Casual',
        75,
        '',
        'A neutral everyday sneaker that pairs with jeans, shorts or work trousers.',
        4.7,
        96,
        30
    ],

    [
        'classic-walk',
        'Classic Walk',
        'Lifestyle',
        69,
        'Sale',
        'Clean lifestyle sneaker with a flexible sole made for long city walks.',
        4.6,
        74,
        18
    ],

    [
        'action-pro',
        'Action Pro',
        'Training',
        95,
        '',
        'Supportive training shoe with a stable heel and a grippy rubber outsole.',
        4.8,
        110,
        12
    ],

    [
        'city-jog',
        'City Jog',
        'Running',
        85,
        'Best seller',
        'Our best seller: responsive cushioning and a secure fit for fast city runs.',
        4.9,
        215,
        40
    ],

    [
        'motion-lite',
        'Motion Lite',
        'Running',
        99,
        'New',
        'Ultra-light running shoe with extra rebound in the midsole.',
        4.8,
        58,
        15
    ],

    [
        'sweet-prime',
        'Sweet Prime',
        'Lifestyle',
        79,
        '',
        'Soft tones and a cushioned insole for all-day comfort.',
        4.5,
        41,
        22
    ],

    [
        'everyday-comfort',
        'Everyday Comfort',
        'Casual',
        72,
        'Best seller',
        'Dark, durable and easy to style. Built for work, school and weekends.',
        4.8,
        167,
        35
    ],

    [
        'cloud-runner',
        'Cloud Runner',
        'Running',
        92,
        'New',
        'Soft cloud-like cushioning for long, easy runs.',
        4.7,
        63,
        20
    ],

    [
        'trail-blazer',
        'Trail Blazer',
        'Training',
        98,
        '',
        'Rugged grip and a stable fit for outdoor workouts.',
        4.6,
        52,
        3
    ],

    [
        'cream-classic',
        'Cream Classic',
        'Lifestyle',
        65,
        'Sale',
        'Warm tones that go with every outfit.',
        4.7,
        88,
        26
    ],

    [
        'midnight-pro',
        'Midnight Pro',
        'Training',
        105,
        'New',
        'Dark, sharp and supportive for intense sessions.',
        4.9,
        47,
        10
    ],

    [
        'coral-breeze',
        'Coral Breeze',
        'Casual',
        74,
        '',
        'Bright and breathable for warm Phnom Penh days.',
        4.5,
        39,
        28
    ],

    [
        'sky-walker',
        'Sky Walker',
        'Lifestyle',
        82,
        '',
        'Light walker with a cushioned all-day sole.',
        4.6,
        55,
        17
    ],

    [
        'desert-sand',
        'Desert Sand',
        'Casual',
        70,
        'Best seller',
        'Earthy tones and a durable sole for everyday wear.',
        4.8,
        142,
        33
    ],

    [
        'forest-trek',
        'Forest Trek',
        'Training',
        89,
        '',
        'Deep trainer with extra ankle support.',
        4.7,
        61,
        14
    ]

];


// ==========================================
// DEFAULT PRODUCTS
// ==========================================

// Convert RAW Array into Product Objects

const DEFAULT_PRODUCTS = RAW.map((r, i) => ({

    id: r[0],

    name: r[1],

    category: r[2],

    price: r[3],

    badge: r[4],

    description: r[5],

    rating: r[6],

    reviews: r[7],

    stock: r[8],

    image: `shoe${i + 1}.png`,

    bg: COLORS[i],

    createdAt: new Date(
        Date.now() - i * 3 * 864e5
    ).toISOString()

}));


// ==========================================
// CUSTOMER REVIEWS
// ==========================================

const REVIEWS = [

    {
        name: 'Vathana K.',
        img: 'customer1.png',
        text: 'Very comfortable and the design is amazing. I wear them every single day.'
    },

    {
        name: 'Dara M.',
        img: 'customer2.jpg',
        text: 'Light, soft and clean looking. Delivery was fast and the sizing was right.'
    },

    {
        name: 'Vannda P.',
        img: 'customer3.jpg',
        text: 'Best sneakers I bought this year. Great price for the quality.'
    }

];


// ==========================================
// SAMPLE ORDER GENERATOR
// ==========================================

// Generate realistic sample orders
// Order dates are calculated relative to today

function makeSampleOrders() {


    // ---------- Create Sample Order ----------
    const mk = (
        n,
        daysAgo,
        name,
        phone,
        city,
        status,
        pay,
        lines
    ) => {

        // Get Product Information
        const items = lines.map(
            ([id, size, qty]) => {

                const p = DEFAULT_PRODUCTS.find(
                    x => x.id === id
                );

                return {

                    id,

                    name: p.name,

                    image: p.image,

                    size,

                    qty,

                    price: p.price

                };

            }
        );


        // Calculate Subtotal
        const subtotal = items.reduce(
            (s, i) => s + i.price * i.qty,
            0
        );


        // Calculate Shipping Fee
        const shipping = subtotal >= 60
            ? 0
            : 3;


        // Return Order Object
        return {

            id: 'ORD-' + (1000 + n),

            createdAt: new Date(
                Date.now() - daysAgo * 864e5
            ).toISOString(),


            // Customer Information
            customer: {

                name,

                phone,

                email: '',

                city,

                address:
                    'Street ' + (100 + n * 7) +
                    ', House ' + (10 + n)

            },


            // Payment Method
            payment: pay,


            // Ordered Products
            items,


            // Order Price
            subtotal,

            discount: 0,

            shipping,

            total: subtotal + shipping,


            // Order Status
            status

        };

    };


    // ==========================================
    // DEFAULT ORDERS
    // ==========================================

    return [

        // Order 1
        mk(
            1,
            12,
            'Vathana Keo',
            '012345678',
            'Phnom Penh',
            'Delivered',
            'Cash on delivery',
            [
                ['urban-flex', 41, 1]
            ]
        ),


        // Order 2
        mk(
            2,
            9,
            'Dara Mony',
            '098765432',
            'Siem Reap',
            'Delivered',
            'ABA Pay',
            [
                ['city-jog', 42, 2],
                ['desert-sand', 40, 1]
            ]
        ),


        // Order 3
        mk(
            3,
            6,
            'Sokha Chan',
            '077112233',
            'Battambang',
            'Shipped',
            'Card',
            [
                ['midnight-pro', 43, 1]
            ]
        ),


        // Order 4
        mk(
            4,
            3,
            'Srey Neang Lim',
            '015223344',
            'Phnom Penh',
            'Confirmed',
            'ABA Pay',
            [
                ['cream-classic', 38, 1],
                ['sweet-prime', 39, 1]
            ]
        ),


        // Order 5
        mk(
            5,
            1,
            'Rithy Sok',
            '069445566',
            'Kampot',
            'Pending',
            'Cash on delivery',
            [
                ['everyday-comfort', 42, 1]
            ]
        ),


        // Order 6
        mk(
            6,
            0,
            'Vannda Phan',
            '010556677',
            'Phnom Penh',
            'Pending',
            'Card',
            [
                ['action-pro', 41, 1]
            ]
        )

    ];

}
