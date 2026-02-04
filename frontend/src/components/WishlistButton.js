import {
    useEffect,
    useState,
} from 'react';

import api from '../utils/api';
import {
    isInWishlist,
    toggleWishlist,
} from '../utils/storage';

export default function WishlistButton({ book }) {
    const [active, setActive] = useState(false);
    const [loading, setLoading] = useState(false);
    const token = localStorage.getItem('token');

    useEffect(() => {
        // Check local storage first
        const bookId = book.id || book._id;
        const localActive = isInWishlist(bookId);
        setActive(localActive);

        // If logged in, sync with server
        if (token) {
            api.get('/users/wishlist')
                .then((res) => {
                    const serverWishlist = res.data || [];
                    const inServer = serverWishlist.some((item) =>
                        (item.book ? .id || item.bookId || item.id) === bookId
                    );
                    setActive(inServer);
                })
                .catch(() => {
                    // If API fails, use local state
                    setActive(localActive);
                });
        }
    }, [book, token]);

    const toggle = async() => {
        const bookId = book.id || book._id;

        if (!token) {
            // Not logged in - use local storage only
            toggleWishlist(book);
            setActive(!active);
            return;
        }

        setLoading(true);
        try {
            if (active) {
                // Remove from wishlist
                await api.delete(`/users/wishlist/${bookId}`);
            } else {
                // Add to wishlist
                await api.post('/users/wishlist', { bookId });
            }
            setActive(!active);
            toggleWishlist(book); // Also update local storage
        } catch (error) {
            console.error('Wishlist toggle error:', error);
            // Still update local storage on error
            toggleWishlist(book);
            setActive(!active);
        } finally {
            setLoading(false);
        }
    };

    return ( <
        button onClick = { toggle }
        disabled = { loading }
        className = { `text-sm px-3 py-1 rounded border transition-colors disabled:opacity-50 ${
        active
          ? 'bg-pink-500 text-white border-pink-500 hover:bg-pink-600'
          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
      }` }
        title = { active ? 'Remove from wishlist' : 'Add to wishlist' } > { loading ? '...' : active ? '❤️ Wishlisted' : '🤍 Wishlist' } <
        /button>
    );
}