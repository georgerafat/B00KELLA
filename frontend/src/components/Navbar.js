import {
    useEffect,
    useState,
} from 'react';

import {
    Link,
    useNavigate,
} from 'react-router-dom';

import { getCart } from '../utils/storage';
import Logo from './Logo';

export default function Navbar() {
    const [query, setQuery] = useState('');
    const [user, setUser] = useState(null);
    const [cartCount, setCartCount] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        // Check if user is logged in
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        if (token && userData) {
            try {
                setUser(JSON.parse(userData));
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }

        // Update cart count
        const updateCartCount = () => {
            const cart = getCart();
            setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
        };
        updateCartCount();

        // Listen for storage changes (cart updates)
        window.addEventListener('storage', updateCartCount);
        const interval = setInterval(updateCartCount, 1000);

        return () => {
            window.removeEventListener('storage', updateCartCount);
            clearInterval(interval);
        };
    }, []);

    const onSearch = (e) => {
        e.preventDefault();
        navigate(`/?q=${encodeURIComponent(query)}`);
    };

    const toggleTheme = () => {
        const root = document.documentElement;
        root.classList.toggle('dark');
        localStorage.setItem('theme', root.classList.contains('dark') ? 'dark' : 'light');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate('/');
    };

    return ( <
            nav className = "sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur border-b border-gray-200 dark:border-gray-800" >
            <
            div className = "container mx-auto px-4 py-3 flex items-center gap-3" >
            <
            Link to = "/"
            className = "hover:scale-105 transition-transform duration-300" >
            <
            Logo / >
            <
            /Link>

            <
            form onSubmit = { onSearch }
            className = "flex-1 max-w-2xl" >
            <
            input value = { query }
            onChange = {
                (e) => setQuery(e.target.value)
            }
            className = "w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder = "Search books, authors..." /
            >
            <
            /form>

            <
            div className = "flex items-center gap-4" > {
                user ? ( <
                    >
                    <
                    Link to = "/cart"
                    className = "relative hover:underline transition-colors duration-200 text-gray-700 dark:text-gray-300" >
                    Cart {
                        cartCount > 0 && ( <
                            span className = "absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center" > { cartCount > 9 ? '9+' : cartCount } <
                            /span>
                        )
                    } <
                    /Link> <
                    Link to = "/profile"
                    className = "hover:underline transition-colors duration-200 text-gray-700 dark:text-gray-300" > { user.name || 'Profile' } <
                    /Link> {
                    user.role === 'ADMIN' || user.role === 'admin' ? ( <
                        Link to = "/admin"
                        className = "hover:underline transition-colors duration-200 text-blue-600 dark:text-blue-400" >
                        Admin <
                        /Link>
                    ) : null
                } <
                button onClick = { handleLogout }
                className = "text-sm text-red-600 dark:text-red-400 hover:underline" >
                Logout <
                /button> < /
                >
            ): ( <
                >
                <
                Link to = "/cart"
                className = "relative hover:underline transition-colors duration-200 text-gray-700 dark:text-gray-300" >
                Cart {
                    cartCount > 0 && ( <
                        span className = "absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center" > { cartCount > 9 ? '9+' : cartCount } <
                        /span>
                    )
                } <
                /Link> <
                Link to = "/auth"
                className = "hover:underline transition-colors duration-200 text-gray-700 dark:text-gray-300" >
                Login <
                /Link> < /
                >
            )
        } <
        button onClick = { toggleTheme }
    aria - label = "Toggle theme"
    className = "rounded px-3 py-1 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 text-gray-700 dark:text-gray-300" > 🌓
        <
        /button> < /
        div > <
        /div> < /
        nav >
);
}