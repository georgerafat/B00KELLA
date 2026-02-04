import {
    useEffect,
    useState,
} from 'react';

import { useNavigate } from 'react-router-dom';

import api from '../utils/api';

export default function Profile() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [points, setPoints] = useState(0);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            setLoading(false);
            return;
        }

        Promise.all([
                api.get('/users/profile').catch(() => null),
                api.get('/orders').catch(() => ({ data: { data: [] } })),
                api.get('/users/points').catch(() => ({ data: { total: 0 } }))
            ])
            .then(([profileRes, ordersRes, pointsRes]) => {
                if (profileRes) {
                    setUser(profileRes.data);
                }
                setOrders(ordersRes.data.data || ordersRes.data || []);
                setPoints(pointsRes.data.total || 0);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const getLoyaltyLevel = (points) => {
        if (points >= 1000) return { level: 'Platinum', color: 'text-purple-600 dark:text-purple-400', icon: '👑' };
        if (points >= 500) return { level: 'Gold', color: 'text-yellow-600 dark:text-yellow-400', icon: '🥇' };
        if (points >= 200) return { level: 'Silver', color: 'text-gray-600 dark:text-gray-400', icon: '🥈' };
        return { level: 'Basic', color: 'text-gray-500 dark:text-gray-400', icon: '⭐' };
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    if (loading) {
        return ( <
            div className = "max-w-4xl mx-auto px-4 py-8" >
            <
            div className = "animate-pulse space-y-4" >
            <
            div className = "h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/4" / >
            <
            div className = "h-64 bg-gray-200 dark:bg-gray-800 rounded" / >
            <
            /div> < /
            div >
        );
    }

    if (!user) {
        return ( <
            div className = "max-w-4xl mx-auto px-4 py-8 text-center" >
            <
            div className = "text-gray-500 dark:text-gray-400 text-lg mb-4" >
            Please log in to view your profile <
            /div> <
            button onClick = {
                () => navigate('/auth')
            }
            className = "text-blue-600 dark:text-blue-400 hover:underline" >
            Login / Signup <
            /button> < /
            div >
        );
    }

    const loyalty = getLoyaltyLevel(points);
    const userStats = user.stats || { orders: 0, wishlist: 0, reviews: 0 };

    return ( <
        div className = "max-w-4xl mx-auto px-4 py-8 space-y-6" >
        <
        div className = "flex justify-between items-center" >
        <
        h1 className = "text-3xl font-bold text-gray-900 dark:text-gray-100" > My Profile < /h1> <
        button onClick = { handleLogout }
        className = "text-sm text-red-600 dark:text-red-400 hover:underline" >
        Logout <
        /button> < /
        div >

        <
        div className = "bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700" >
        <
        div className = "flex items-center space-x-4 mb-6" > {
            user.avatar ? ( <
                img src = { user.avatar }
                alt = { user.name }
                className = "w-16 h-16 rounded-full" /
                >
            ) : ( <
                div className = "w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold" > { user.name ? .charAt(0).toUpperCase() || 'U' } <
                /div>
            )
        } <
        div >
        <
        h2 className = "text-xl font-semibold text-gray-900 dark:text-gray-100" > { user.name } <
        /h2> <
        p className = "text-gray-500 dark:text-gray-400" > { user.email } < /p> < /
        div > <
        /div>

        <
        div className = "grid md:grid-cols-3 gap-4 mb-6" >
        <
        div className = "bg-gray-50 dark:bg-gray-700 rounded-lg p-4" >
        <
        div className = "text-sm text-gray-600 dark:text-gray-400 mb-1" > Points < /div> <
        div className = "text-2xl font-bold text-gray-900 dark:text-gray-100" > { points } <
        /div> < /
        div > <
        div className = "bg-gray-50 dark:bg-gray-700 rounded-lg p-4" >
        <
        div className = "text-sm text-gray-600 dark:text-gray-400 mb-1" > Orders < /div> <
        div className = "text-2xl font-bold text-gray-900 dark:text-gray-100" > { userStats.orders } <
        /div> < /
        div > <
        div className = "bg-gray-50 dark:bg-gray-700 rounded-lg p-4" >
        <
        div className = "text-sm text-gray-600 dark:text-gray-400 mb-1" > Loyalty < /div> <
        div className = { `text-lg font-semibold ${loyalty.color}` } > { loyalty.icon } { loyalty.level } <
        /div> < /
        div > <
        /div>

        <
        div className = "border-t border-gray-200 dark:border-gray-700 pt-4" >
        <
        div className = "flex space-x-2 mb-4" >
        <
        button onClick = {
            () => setActiveTab('overview')
        }
        className = { `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                activeTab === 'overview'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }` } >
        Overview <
        /button> <
        button onClick = {
            () => setActiveTab('orders')
        }
        className = { `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                activeTab === 'orders'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }` } >
        Orders <
        /button> <
        button onClick = {
            () => setActiveTab('points')
        }
        className = { `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                activeTab === 'points'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }` } >
        Points <
        /button> < /
        div >

        {
            activeTab === 'overview' && ( <
                div className = "space-y-4" >
                <
                div >
                <
                h3 className = "font-semibold mb-2 text-gray-900 dark:text-gray-100" > Loyalty Benefits < /h3> <
                div className = "space-y-2 text-sm text-gray-600 dark:text-gray-400" >
                <
                div className = "flex items-center" >
                <
                span className = "w-2 h-2 bg-blue-600 rounded-full mr-2" > < /span>
                Free shipping on orders over 100 EGP <
                /div> <
                div className = "flex items-center" >
                <
                span className = "w-2 h-2 bg-blue-600 rounded-full mr-2" > < /span>
                Early access to new releases <
                /div> <
                div className = "flex items-center" >
                <
                span className = "w-2 h-2 bg-blue-600 rounded-full mr-2" > < /span>
                Exclusive discounts and coupons <
                /div> <
                div className = "flex items-center" >
                <
                span className = "w-2 h-2 bg-blue-600 rounded-full mr-2" > < /span>
                Earn 1 point per 20 EGP spent <
                /div> < /
                div > <
                /div> < /
                div >
            )
        }

        {
            activeTab === 'orders' && ( <
                    div > {
                        orders.length === 0 ? ( <
                            div className = "text-gray-500 dark:text-gray-400 text-center py-8" >
                            No orders yet <
                            /div>
                        ) : ( <
                                div className = "space-y-3" > {
                                    orders.map((order) => {
                                            const orderId = order.id || order._id;
                                            const statusColors = {
                                                PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
                                                PROCESSING: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
                                                SHIPPED: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
                                                DELIVERED: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                                                CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
                                                REFUNDED: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
                                            };

                                            return ( <
                                                    div key = { orderId }
                                                    className = "flex justify-between items-center border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow bg-white dark:bg-gray-700" >
                                                    <
                                                    div >
                                                    <
                                                    div className = "font-medium text-gray-900 dark:text-gray-100" >
                                                    Order# { order.orderNumber || orderId.slice(-8) } <
                                                    /div> <
                                                    div className = "text-sm text-gray-500 dark:text-gray-400" > { new Date(order.createdAt).toLocaleDateString() } <
                                                    /div> {
                                                    order.items && order.items.length > 0 && ( <
                                                        div className = "text-xs text-gray-400 mt-1" > { order.items.length } { order.items.length === 1 ? 'item' : 'items' } <
                                                        /div>
                                                    )
                                                } <
                                                /div> <
                                            div className = "text-right" >
                                                <
                                                div className = "font-semibold text-gray-900 dark:text-gray-100 mb-1" > { order.total ? .toFixed(2) || order.totalPrice ? .toFixed(2) || '0.00' }
                                            EGP <
                                                /div> <
                                            div className = { `text-xs px-2 py-1 rounded ${
                                                        statusColors[order.status] || statusColors.PENDING
                                                    }` } > { order.status } <
                                                /div> < /
                                                div > <
                                                /div>
                                        );
                                    })
                            } <
                            /div>
                    )
                } <
                /div>
        )
    }

    {
        activeTab === 'points' && ( <
            div >
            <
            div className = "bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4" >
            <
            div className = "text-sm text-gray-600 dark:text-gray-400 mb-1" > Total Points < /div> <
            div className = "text-3xl font-bold text-gray-900 dark:text-gray-100" > { points } <
            /div> <
            div className = "text-xs text-gray-500 dark:text-gray-400 mt-2" >
            1 point = 5 EGP discount <
            /div> < /
            div > <
            div className = "text-sm text-gray-600 dark:text-gray-400" >
            Points history will be available soon. <
            /div> < /
            div >
        )
    } <
    /div> < /
    div > <
        /div>
);
}