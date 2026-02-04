import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [tab, setTab] = useState('stats');
    const [books, setBooks] = useState([]);
    const [orders, setOrders] = useState([]);
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        title: '',
        author: '',
        categoryId: '',
        price: '',
        discountPrice: '',
        stock: '',
        description: '',
        coverImage: '',
    });
    const [categories, setCategories] = useState([]);
    const [editingBook, setEditingBook] = useState(null);

    useEffect(() => {
        // Check if user is admin
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.role !== 'ADMIN' && user.role !== 'admin' && user.role !== 'SUPERADMIN') {
            navigate('/');
            return;
        }

        loadData();
    }, [navigate]);

    const loadData = async() => {
        setLoading(true);
        try {
            const [booksRes, ordersRes, statsRes, categoriesRes] = await Promise.all([
                api.get('/books').catch(() => ({ data: { data: [] } })),
                api.get('/orders').catch(() => ({ data: { data: [] } })),
                api.get('/admin/stats').catch(() => ({ data: {} })),
                api.get('/categories').catch(() => ({ data: { data: [] } })),
            ]);

            setBooks(booksRes.data.data || booksRes.data || []);
            setOrders(ordersRes.data.data || ordersRes.data || []);
            setStats(statsRes.data);
            setCategories(categoriesRes.data.data || categoriesRes.data || []);
        } catch (error) {
            console.error('Error loading admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const createBook = async() => {
        try {
            const bookData = {
                ...form,
                price: Number(form.price),
                discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
                stock: Number(form.stock) || 0,
            };

            const res = await api.post('/books', bookData);
            setBooks([res.data, ...books]);
            setForm({
                title: '',
                author: '',
                categoryId: '',
                price: '',
                discountPrice: '',
                stock: '',
                description: '',
                coverImage: '',
            });
            alert('Book created successfully!');
        } catch (error) {
            alert(error.response ? .data ? .message || 'Failed to create book');
        }
    };

    const updateBook = async() => {
        try {
            const bookData = {
                ...form,
                price: Number(form.price),
                discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
                stock: Number(form.stock) || 0,
            };

            await api.put(`/books/${editingBook.id}`, bookData);
            await loadData();
            setEditingBook(null);
            setForm({
                title: '',
                author: '',
                categoryId: '',
                price: '',
                discountPrice: '',
                stock: '',
                description: '',
                coverImage: '',
            });
            alert('Book updated successfully!');
        } catch (error) {
            alert(error.response ? .data ? .message || 'Failed to update book');
        }
    };

    const deleteBook = async(id) => {
        if (!confirm('Are you sure you want to delete this book?')) return;

        try {
            await api.delete(`/books/${id}`);
            setBooks(books.filter((b) => (b.id || b._id) !== id));
            alert('Book deleted successfully!');
        } catch (error) {
            alert(error.response ? .data ? .message || 'Failed to delete book');
        }
    };

    const updateOrderStatus = async(orderId, status) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status });
            await loadData();
            alert('Order status updated!');
        } catch (error) {
            alert(error.response ? .data ? .message || 'Failed to update order');
        }
    };

    if (loading) {
        return ( <
            div className = "max-w-7xl mx-auto px-4 py-8" >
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

    return ( <
        div className = "max-w-7xl mx-auto px-4 py-8" >
        <
        h1 className = "text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100" > Admin Dashboard < /h1>

        <
        div className = "flex gap-3 mb-6 border-b border-gray-200 dark:border-gray-700" > {
            ['stats', 'books', 'orders', 'users'].map((t) => ( <
                button key = { t }
                onClick = {
                    () => setTab(t)
                }
                className = { `px-4 py-2 rounded-t-lg font-medium transition-colors ${
                            tab === t
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }` } > { t.charAt(0).toUpperCase() + t.slice(1) } <
                /button>
            ))
        } <
        /div>

        <
        div className = "bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700" > {
            tab === 'stats' && stats && ( <
                div className = "space-y-6" >
                <
                div className = "grid md:grid-cols-4 gap-4" >
                <
                div className = "bg-blue-50 dark:bg-blue-900 rounded-lg p-4" >
                <
                div className = "text-sm text-gray-600 dark:text-gray-400" > Total Orders < /div> <
                div className = "text-2xl font-bold text-gray-900 dark:text-gray-100" > { stats.overview ? .totalOrders || 0 } <
                /div> < /
                div > <
                div className = "bg-green-50 dark:bg-green-900 rounded-lg p-4" >
                <
                div className = "text-sm text-gray-600 dark:text-gray-400" > Total Revenue < /div> <
                div className = "text-2xl font-bold text-gray-900 dark:text-gray-100" > { stats.overview ? .totalRevenue ? .toFixed(2) || '0.00' }
                EGP <
                /div> < /
                div > <
                div className = "bg-purple-50 dark:bg-purple-900 rounded-lg p-4" >
                <
                div className = "text-sm text-gray-600 dark:text-gray-400" > Total Users < /div> <
                div className = "text-2xl font-bold text-gray-900 dark:text-gray-100" > { stats.overview ? .totalUsers || 0 } <
                /div> < /
                div > <
                div className = "bg-yellow-50 dark:bg-yellow-900 rounded-lg p-4" >
                <
                div className = "text-sm text-gray-600 dark:text-gray-400" > Total Books < /div> <
                div className = "text-2xl font-bold text-gray-900 dark:text-gray-100" > { stats.overview ? .totalBooks || 0 } <
                /div> < /
                div > <
                /div>

                {
                    stats.lowStockBooks && stats.lowStockBooks.length > 0 && ( <
                        div >
                        <
                        h3 className = "font-semibold mb-3 text-gray-900 dark:text-gray-100" > Low Stock Books < /h3> <
                        div className = "space-y-2" > {
                            stats.lowStockBooks.map((book) => ( <
                                div key = { book.id }
                                className = "flex justify-between items-center p-3 bg-red-50 dark:bg-red-900 rounded" >
                                <
                                span className = "text-gray-900 dark:text-gray-100" > { book.title } < /span> <
                                span className = "text-red-600 dark:text-red-400 font-semibold" > { book.stock }
                                left <
                                /span> < /
                                div >
                            ))
                        } <
                        /div> < /
                        div >
                    )
                } <
                /div>
            )
        }

        {
            tab === 'books' && ( <
                    div className = "space-y-6" >
                    <
                    div className = "bg-gray-50 dark:bg-gray-700 rounded-lg p-4" >
                    <
                    h3 className = "font-semibold mb-4 text-gray-900 dark:text-gray-100" > { editingBook ? 'Edit Book' : 'Add New Book' } <
                    /h3> <
                    div className = "grid md:grid-cols-2 gap-4" >
                    <
                    input placeholder = "Title *"
                    className = "border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    value = { form.title }
                    onChange = {
                        (e) => setForm({...form, title: e.target.value })
                    }
                    /> <
                    input placeholder = "Author *"
                    className = "border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    value = { form.author }
                    onChange = {
                        (e) => setForm({...form, author: e.target.value })
                    }
                    /> <
                    select className = "border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    value = { form.categoryId }
                    onChange = {
                        (e) => setForm({...form, categoryId: e.target.value })
                    } >
                    <
                    option value = "" > Select Category < /option> {
                    categories.map((cat) => ( <
                        option key = { cat.id }
                        value = { cat.id } > { cat.name } <
                        /option>
                    ))
                } <
                /select> <
            input type = "number"
            placeholder = "Price *"
            className = "border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            value = { form.price }
            onChange = {
                (e) => setForm({...form, price: e.target.value })
            }
            /> <
            input type = "number"
            placeholder = "Discount Price (optional)"
            className = "border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            value = { form.discountPrice }
            onChange = {
                (e) => setForm({...form, discountPrice: e.target.value })
            }
            /> <
            input type = "number"
            placeholder = "Stock *"
            className = "border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            value = { form.stock }
            onChange = {
                (e) => setForm({...form, stock: e.target.value })
            }
            /> <
            input placeholder = "Cover Image URL"
            className = "border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 md:col-span-2"
            value = { form.coverImage }
            onChange = {
                (e) => setForm({...form, coverImage: e.target.value })
            }
            /> <
            textarea placeholder = "Description"
            rows = "3"
            className = "border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 md:col-span-2"
            value = { form.description }
            onChange = {
                (e) => setForm({...form, description: e.target.value })
            }
            /> <
            div className = "md:col-span-2 flex gap-2" > {
                    editingBook ? ( <
                        >
                        <
                        button onClick = { updateBook }
                        className = "flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded" >
                        Update Book <
                        /button> <
                        button onClick = {
                            () => {
                                setEditingBook(null);
                                setForm({
                                    title: '',
                                    author: '',
                                    categoryId: '',
                                    price: '',
                                    discountPrice: '',
                                    stock: '',
                                    description: '',
                                    coverImage: '',
                                });
                            }
                        }
                        className = "px-4 py-2 border border-gray-300 dark:border-gray-600 rounded text-gray-700 dark:text-gray-300" >
                        Cancel <
                        /button> < /
                        >
                    ) : ( <
                        button onClick = { createBook }
                        className = "flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded" >
                        Add Book <
                        /button>
                    )
                } <
                /div> < /
                div > <
                /div>

            <
            div >
                <
                h3 className = "font-semibold mb-4 text-gray-900 dark:text-gray-100" > All Books < /h3> <
            div className = "space-y-2" > {
                    books.map((book) => ( <
                        div key = { book.id || book._id }
                        className = "flex justify-between items-center border border-gray-200 dark:border-gray-700 rounded p-3 hover:bg-gray-50 dark:hover:bg-gray-700" >
                        <
                        div className = "flex-1 min-w-0" >
                        <
                        div className = "font-medium text-gray-900 dark:text-gray-100 truncate" > { book.title }— { book.author } <
                        /div> <
                        div className = "text-sm text-gray-500 dark:text-gray-400" > { book.price ? .toFixed(2) }
                        EGP• Stock: { book.stock } <
                        /div> < /
                        div > <
                        div className = "flex gap-2" >
                        <
                        button onClick = {
                            () => {
                                setEditingBook(book);
                                setForm({
                                    title: book.title,
                                    author: book.author,
                                    categoryId: book.categoryId || '',
                                    price: book.price,
                                    discountPrice: book.discountPrice || '',
                                    stock: book.stock,
                                    description: book.description || '',
                                    coverImage: book.coverImage || '',
                                });
                            }
                        }
                        className = "text-sm border border-gray-300 dark:border-gray-600 px-3 py-1 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700" >
                        Edit <
                        /button> <
                        button onClick = {
                            () => deleteBook(book.id || book._id)
                        }
                        className = "text-sm border border-red-300 dark:border-red-600 px-3 py-1 rounded text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900" >
                        Delete <
                        /button> < /
                        div > <
                        /div>
                    ))
                } <
                /div> < /
                div > <
                /div>
        )
    }

    {
        tab === 'orders' && ( <
                div >
                <
                h3 className = "font-semibold mb-4 text-gray-900 dark:text-gray-100" > All Orders < /h3> {
                orders.length === 0 ? ( <
                    div className = "text-gray-500 dark:text-gray-400 text-center py-8" > No orders yet < /div>
                ) : ( <
                    div className = "space-y-3" > {
                        orders.map((order) => {
                            const orderId = order.id || order._id;
                            return ( <
                                div key = { orderId }
                                className = "border border-gray-200 dark:border-gray-700 rounded-lg p-4" >
                                <
                                div className = "flex justify-between items-start mb-3" >
                                <
                                div >
                                <
                                div className = "font-medium text-gray-900 dark:text-gray-100" >
                                Order# { order.orderNumber || orderId.slice(-8) } <
                                /div> <
                                div className = "text-sm text-gray-500 dark:text-gray-400" > { order.user ? .name || order.userId }• { new Date(order.createdAt).toLocaleDateString() } <
                                /div> < /
                                div > <
                                div className = "text-right" >
                                <
                                div className = "font-semibold text-gray-900 dark:text-gray-100" > { order.total ? .toFixed(2) || order.totalPrice ? .toFixed(2) || '0.00' }
                                EGP <
                                /div> <
                                select value = { order.status }
                                onChange = {
                                    (e) => updateOrderStatus(orderId, e.target.value)
                                }
                                className = "text-xs mt-1 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" >
                                <
                                option value = "PENDING" > Pending < /option> <
                                option value = "PROCESSING" > Processing < /option> <
                                option value = "SHIPPED" > Shipped < /option> <
                                option value = "DELIVERED" > Delivered < /option> <
                                option value = "CANCELLED" > Cancelled < /option> < /
                                select > <
                                /div> < /
                                div > {
                                    order.items && order.items.length > 0 && ( <
                                        div className = "text-sm text-gray-600 dark:text-gray-400" > { order.items.length } { order.items.length === 1 ? 'item' : 'items' } <
                                        /div>
                                    )
                                } <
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
    tab === 'users' && ( <
        div >
        <
        h3 className = "font-semibold mb-4 text-gray-900 dark:text-gray-100" > All Users < /h3> <
        div className = "text-gray-500 dark:text-gray-400 text-center py-8" >
        User management coming soon.Use the admin API endpoints to manage users. <
        /div> < /
        div >
    )
} <
/div> < /
div >
);
}