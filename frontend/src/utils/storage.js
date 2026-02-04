const CART_KEY = 'bookella_cart';
const WISHLIST_KEY = 'bookella_wishlist';

// Cart functions
export const getCart = () => JSON.parse(localStorage.getItem(CART_KEY) || '[]');

export const setCart = (items) => localStorage.setItem(CART_KEY, JSON.stringify(items));

export const addToCart = (book, qty = 1) => {
    const items = getCart();
    const bookId = book.id || book._id;
    const idx = items.findIndex((i) => (i.id || i._id) === bookId);

    if (idx >= 0) {
        items[idx].quantity += qty;
    } else {
        items.push({
            ...book,
            id: bookId,
            quantity: qty
        });
    }
    setCart(items);
    return items;
};

export const removeFromCart = (bookId) => {
    const items = getCart();
    const filtered = items.filter((i) => (i.id || i._id) !== bookId);
    setCart(filtered);
    return filtered;
};

export const updateCartItem = (bookId, quantity) => {
    const items = getCart();
    const idx = items.findIndex((i) => (i.id || i._id) === bookId);
    if (idx >= 0) {
        items[idx].quantity = quantity;
        setCart(items);
    }
    return items;
};

export const clearCart = () => {
    localStorage.removeItem(CART_KEY);
};

// Wishlist functions
export const getWishlist = () => JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');

export const setWishlist = (items) => localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));

export const toggleWishlist = (book) => {
    const items = getWishlist();
    const bookId = book.id || book._id;
    const idx = items.findIndex((i) => (i.id || i._id) === bookId);

    if (idx >= 0) {
        items.splice(idx, 1);
    } else {
        items.push({...book, id: bookId });
    }
    setWishlist(items);
    return idx < 0; // Returns true if added, false if removed
};

export const isInWishlist = (bookId) => {
    const items = getWishlist();
    return items.some((i) => (i.id || i._id) === bookId);
};