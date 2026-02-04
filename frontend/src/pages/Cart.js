import {
  useEffect,
  useState,
} from 'react';

import { useNavigate } from 'react-router-dom';

import api from '../utils/api';
import {
  getCart,
  removeFromCart,
  setCart,
  updateCartItem,
} from '../utils/storage';

export default function Cart() {
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const [points, setPoints] = useState(0);
    const [availablePoints, setAvailablePoints] = useState(0);
    const [couponCode, setCouponCode] = useState('');
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [checkingOut, setCheckingOut] = useState(false);

    useEffect(() => {
        const cartItems = getCart();
        setItems(cartItems);

        // Get user points if logged in
        const token = localStorage.getItem('token');
        if (token) {
            api.get('/users/points')
                .then((res) => {
                    setAvailablePoints(res.data.total || 0);
                })
                .catch(() => {});
        }
    }, []);

    const subtotal = items.reduce((sum, i) => {
        const price = i.discountPrice || i.price;
        return sum + price * i.quantity;
    }, 0);

    const discount = couponDiscount;
    const pointsDiscount = Math.min(points * 5, subtotal - discount); // 1 point = 5 EGP
    const total = Math.max(0, subtotal - discount - pointsDiscount);

    const applyCoupon = async() => {
        if (!couponCode.trim()) return;
        setLoading(true);
        setMessage('');
        try {
            const res = await api.get(`/coupons/code/${couponCode.trim()}`);
            const coupon = res.data;

            if (subtotal < (coupon.minPurchase || 0)) {
                setMessage(`Minimum purchase of ${coupon.minPurchase} EGP required`);
                return;
            }

            let discountAmount = 0;
            if (coupon.type === 'PERCENTAGE') {
                discountAmount = (coupon.value / 100) * subtotal;
                if (coupon.maxDiscount) {
                    discountAmount = Math.min(discountAmount, coupon.maxDiscount);
                }
            } else {
                discountAmount = Math.min(coupon.value, subtotal);
            }

            setCouponDiscount(discountAmount);
            setMessage(`Coupon applied! Discount: ${discountAmount.toFixed(2)} EGP`);
        } catch (e) {
            setMessage(e.response ? .data ? .message || 'Invalid or expired coupon');
            setCouponDiscount(0);
        } finally {
            setLoading(false);
        }
    };

    const checkout = async() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth');
            return;
        }

        if (items.length === 0) {
            setMessage('Your cart is empty');
            return;
        }

        setCheckingOut(true);
        setMessage('');

        try {
            const books = items.map((i) => ({
                bookId: i.id || i._id,
                quantity: i.quantity,
            }));

            const res = await api.post('/orders', {
                books,
                pointsUsed: points,
                couponCode: couponCode.trim() || undefined,
            });

            setMessage(`Order created successfully! Order #${res.data.order.orderNumber}`);
            setCart([]);
            setItems([]);
            setCouponCode('');
            setCouponDiscount(0);
            setPoints(0);

            // Redirect to profile/orders after 2 seconds
            setTimeout(() => {
                navigate('/profile');
            }, 2000);
        } catch (e) {
            setMessage(e.response ? .data ? .message || 'Checkout failed. Please try again.');
        } finally {
            setCheckingOut(false);
        }
    };

    const updateQuantity = (itemId, newQuantity) => {
        if (newQuantity < 1) {
            removeFromCart(itemId);
            setItems(getCart());
        } else {
            updateCartItem(itemId, newQuantity);
            setItems(getCart());
        }
    };

    return ( <
        div className = "max-w-4xl mx-auto px-4 py-8" >
        <
        h1 className = "text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100" > Your Cart < /h1>

        {
            items.length === 0 ? ( <
                div className = "text-center py-12" >
                <
                div className = "text-gray-500 dark:text-gray-400 text-lg mb-4" > Your cart is empty < /div> <
                button onClick = {
                    () => navigate('/')
                }
                className = "text-blue-600 dark:text-blue-400 hover:underline" >
                Continue Shopping <
                /button> < /
                div >
            ) : ( <
                div className = "space-y-6" >
                <
                div className = "space-y-3" > {
                    items.map((item) => {
                        const itemId = item.id || item._id;
                        const coverImage = item.coverImage || item.coverImageURL || '/logo-placeholder.svg';
                        const price = item.discountPrice || item.price;

                        return ( <
                            div key = { itemId }
                            className = "flex items-center justify-between border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow bg-white dark:bg-gray-800" >
                            <
                            div className = "flex items-center space-x-4 flex-1" >
                            <
                            div className = "w-16 h-20 bg-gray-100 dark:bg-gray-800 rounded flex-shrink-0"
                            style = {
                                {
                                    backgroundImage: `url(${coverImage})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center'
                                }
                            }
                            /> <
                            div className = "flex-1 min-w-0" >
                            <
                            div className = "font-medium text-gray-900 dark:text-gray-100 truncate" > { item.title } <
                            /div> <
                            div className = "text-sm text-gray-500 dark:text-gray-400 truncate" > { item.author } <
                            /div> <
                            div className = "flex items-center gap-4 mt-2" >
                            <
                            div className = "text-sm" >
                            <
                            span className = "text-gray-600 dark:text-gray-400" > Qty: < /span> <
                            input type = "number"
                            min = "1"
                            max = { item.stock || 99 }
                            value = { item.quantity }
                            onChange = {
                                (e) => updateQuantity(itemId, Number(e.target.value))
                            }
                            className = "w-16 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-center bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" /
                            >
                            <
                            /div> <
                            button onClick = {
                                () => {
                                    removeFromCart(itemId);
                                    setItems(getCart());
                                }
                            }
                            className = "text-sm text-red-600 dark:text-red-400 hover:underline" >
                            Remove <
                            /button> < /
                            div > <
                            /div> < /
                            div > <
                            div className = "text-right ml-4" >
                            <
                            div className = "font-semibold text-gray-900 dark:text-gray-100" > {
                                (price * item.quantity).toFixed(2)
                            }
                            EGP <
                            /div> <
                            div className = "text-sm text-gray-500 dark:text-gray-400" > { price.toFixed(2) }
                            each <
                            /div> < /
                            div > <
                            /div>
                        );
                    })
                } <
                /div>

                <
                div className = "border border-gray-200 dark:border-gray-700 rounded-lg p-6 bg-gray-50 dark:bg-gray-800" >
                <
                div className = "space-y-4" >
                <
                div className = "flex justify-between text-lg" >
                <
                span className = "text-gray-600 dark:text-gray-400" > Subtotal: < /span> <
                span className = "font-semibold text-gray-900 dark:text-gray-100" > { subtotal.toFixed(2) }
                EGP <
                /span> < /
                div >

                {
                    discount > 0 && ( <
                        div className = "flex justify-between text-green-600 dark:text-green-400" >
                        <
                        span > Coupon Discount: < /span> <
                        span > -{ discount.toFixed(2) }
                        EGP < /span> < /
                        div >
                    )
                }

                {
                    pointsDiscount > 0 && ( <
                        div className = "flex justify-between text-blue-600 dark:text-blue-400" >
                        <
                        span > Points Discount: < /span> <
                        span > -{ pointsDiscount.toFixed(2) }
                        EGP < /span> < /
                        div >
                    )
                }

                <
                div className = "pt-4 border-t border-gray-300 dark:border-gray-600" >
                <
                div className = "flex justify-between text-xl font-bold mb-4" >
                <
                span className = "text-gray-900 dark:text-gray-100" > Total: < /span> <
                span className = "text-blue-600 dark:text-blue-400" > { total.toFixed(2) }
                EGP <
                /span> < /
                div >

                <
                div className = "space-y-4" >
                <
                div >
                <
                label className = "block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300" >
                Coupon Code <
                /label> <
                div className = "flex space-x-2" >
                <
                input type = "text"
                value = { couponCode }
                onChange = {
                    (e) => setCouponCode(e.target.value.toUpperCase())
                }
                placeholder = "Enter coupon code"
                className = "flex-1 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" /
                >
                <
                button onClick = { applyCoupon }
                disabled = { loading || !couponCode.trim() }
                className = "px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors" > { loading ? '...' : 'Apply' } <
                /button> < /
                div > <
                /div>

                {
                    availablePoints > 0 && ( <
                        div >
                        <
                        label className = "block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300" >
                        Use Points(Available: { availablePoints }) <
                        /label> <
                        input type = "number"
                        min = "0"
                        max = { availablePoints }
                        value = { points }
                        onChange = {
                            (e) => setPoints(Math.max(0, Math.min(availablePoints, Number(e.target.value))))
                        }
                        placeholder = "0"
                        className = "w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" /
                        >
                        <
                        div className = "text-xs text-gray-500 dark:text-gray-400 mt-1" >
                        1 point = 5 EGP(Max: { Math.floor((subtotal - discount) / 5) }
                            points) <
                        /div> < /
                        div >
                    )
                }

                <
                div className = "pt-4" >
                <
                button onClick = { checkout }
                disabled = { checkingOut }
                className = "w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors" > { checkingOut ? 'Processing...' : 'Proceed to Checkout' } <
                /button> < /
                div > <
                /div> < /
                div > <
                /div> < /
                div >

                {
                    message && ( <
                        div className = { `p-4 rounded-lg ${
                            message.includes('successfully') || message.includes('applied')
                                ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                                : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                        }` } > { message } <
                        /div>
                    )
                } <
                /div>
            )
        } <
        /div>
    );
}