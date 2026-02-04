import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { addToCart } from '../utils/storage';
import WishlistButton from '../components/WishlistButton';

export default function BookDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [book, setBook] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState('');

    useEffect(() => {
        setLoading(true);
        Promise.all([
                api.get(`/books/${id}`).catch((err) => {
                    if (err.response ? .status === 404) {
                        setError('Book not found');
                    }
                    throw err;
                }),
                api.get(`/reviews?bookId=${id}`).catch(() => ({ data: { data: [] } }))
            ])
            .then(([bookRes, reviewsRes]) => {
                setBook(bookRes.data);
                setReviews(reviewsRes.data.data || reviewsRes.data || []);
            })
            .catch(() => {
                if (!error) setError('Failed to load book');
            })
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return ( <
            div className = "max-w-6xl mx-auto" >
            <
            div className = "animate-pulse space-y-4" >
            <
            div className = "h-96 bg-gray-200 dark:bg-gray-800 rounded" / >
            <
            div className = "h-32 bg-gray-200 dark:bg-gray-800 rounded" / >
            <
            /div> < /
            div >
        );
    }

    if (error || !book) {
        return ( <
            div className = "max-w-6xl mx-auto text-center py-12" >
            <
            div className = "text-red-600 dark:text-red-400 text-lg mb-4" > { error || 'Book not found' } <
            /div> <
            button onClick = {
                () => navigate('/')
            }
            className = "text-blue-600 dark:text-blue-400 hover:underline" >
            Back to Home <
            /button> < /
            div >
        );
    }

    const coverImage = book.coverImage || '/logo-placeholder.svg';
    const price = book.discountPrice || book.price;
    const originalPrice = book.discountPrice ? book.price : null;
    const averageRating = book.rating || 0;
    const ratingCount = book.ratingCount || 0;

    return ( <
            div className = "max-w-6xl mx-auto px-4 py-8" >
            <
            div className = "grid md:grid-cols-2 gap-8" >
            <
            div className = "space-y-4" >
            <
            div className = "aspect-[3/4] bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg"
            style = {
                {
                    backgroundImage: `url(${coverImage})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }
            } > {
                book.discountPrice && ( <
                    div className = "absolute top-4 right-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded" >
                    Sale <
                    /div>
                )
            } <
            /div>

            {
                reviews.length > 0 && ( <
                    div className = "bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700" >
                    <
                    h3 className = "font-semibold mb-3 text-lg" > Recent Reviews < /h3> <
                    div className = "space-y-3" > {
                        reviews.slice(0, 3).map((review) => ( <
                            div key = { review.id }
                            className = "border-b border-gray-200 dark:border-gray-700 pb-3 last:border-b-0" >
                            <
                            div className = "flex items-center space-x-2 mb-1" >
                            <
                            div className = "flex" > {
                                [...Array(5)].map((_, i) => ( <
                                    span key = { i }
                                    className = { i < review.rating ? 'text-yellow-400' : 'text-gray-300' } > ★
                                    <
                                    /span>
                                ))
                            } <
                            /div> <
                            span className = "text-sm text-gray-500 dark:text-gray-400" > { review.user ? .name || 'Anonymous' } <
                            /span> <
                            span className = "text-xs text-gray-400" > { new Date(review.createdAt).toLocaleDateString() } <
                            /span> < /
                            div > {
                                review.title && ( <
                                    div className = "font-medium text-sm mb-1" > { review.title } < /div>
                                )
                            } {
                                review.comment && ( <
                                    p className = "text-sm text-gray-600 dark:text-gray-400" > { review.comment } < /p>
                                )
                            } <
                            /div>
                        ))
                    } <
                    /div> < /
                    div >
                )
            } <
            /div>

            <
            div className = "space-y-6" >
            <
            div >
            <
            h1 className = "text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100" > { book.title } <
            /h1> <
            div className = "text-xl text-gray-600 dark:text-gray-400 mb-4" >
            by { book.author } <
            /div>

            {
                averageRating > 0 && ( <
                    div className = "flex items-center space-x-2 mb-4" >
                    <
                    div className = "flex" > {
                        [...Array(5)].map((_, i) => ( <
                            span key = { i }
                            className = { i < Math.round(averageRating) ? 'text-yellow-400' : 'text-gray-300' } > ★
                            <
                            /span>
                        ))
                    } <
                    /div> <
                    span className = "text-sm text-gray-500 dark:text-gray-400" > { averageRating.toFixed(1) }({ ratingCount } { ratingCount === 1 ? 'review' : 'reviews' }) <
                    /span> < /
                    div >
                )
            }

            <
            div className = "flex items-center gap-3 mb-4" >
            <
            span className = "text-3xl font-bold text-gray-900 dark:text-gray-100" > { price ? .toFixed(2) }
            EGP <
            /span> {
            originalPrice && ( <
                span className = "text-lg text-gray-500 line-through" > { originalPrice.toFixed(2) }
                EGP <
                /span>
            )
        } <
        /div>

    <
    div className = { `text-sm mb-6 ${book.stock > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}` } > { book.stock > 0 ? `${book.stock} in stock` : 'Out of stock' } <
        /div> < /
    div >

        {
            book.description && ( <
                div className = "bg-gray-50 dark:bg-gray-800 rounded-lg p-4" >
                <
                h3 className = "font-semibold mb-2" > Description < /h3> <
                p className = "text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line" > { book.description } <
                /p> < /
                div >
            )
        }

    <
    div className = "space-y-4" >
        <
        div className = "flex items-center space-x-4" >
        <
        label className = "text-sm font-medium" > Quantity: < /label> <
    input type = "number"
    min = "1"
    max = { book.stock }
    value = { quantity }
    onChange = {
        (e) => setQuantity(Math.max(1, Math.min(book.stock, Number(e.target.value))))
    }
    className = "w-20 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" /
        >
        <
        /div>

    <
    div className = "flex space-x-4" >
        <
        button onClick = {
            () => addToCart(book, quantity)
        }
    disabled = { book.stock === 0 }
    className = "flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors" >
        Add to Cart <
        /button> <
    WishlistButton book = { book }
    /> < /
    div > <
        /div>

    <
    div className = "bg-gray-50 dark:bg-gray-800 rounded-lg p-4" >
        <
        h3 className = "font-semibold mb-3" > Book Details < /h3> <
    div className = "space-y-2 text-sm" > {
            book.category && ( <
                div >
                <
                span className = "font-medium" > Category: < /span>{' '} <
                span className = "text-gray-600 dark:text-gray-400" > { book.category.name || book.category } <
                /span> < /
                div >
            )
        } {
            book.pages && ( <
                div >
                <
                span className = "font-medium" > Pages: < /span>{' '} <
                span className = "text-gray-600 dark:text-gray-400" > { book.pages } < /span> < /
                div >
            )
        } {
            book.publishYear && ( <
                div >
                <
                span className = "font-medium" > Published: < /span>{' '} <
                span className = "text-gray-600 dark:text-gray-400" > { book.publishYear } < /span> < /
                div >
            )
        } {
            book.publisher && ( <
                div >
                <
                span className = "font-medium" > Publisher: < /span>{' '} <
                span className = "text-gray-600 dark:text-gray-400" > { book.publisher } < /span> < /
                div >
            )
        } {
            book.language && ( <
                div >
                <
                span className = "font-medium" > Language: < /span>{' '} <
                span className = "text-gray-600 dark:text-gray-400" > { book.language } < /span> < /
                div >
            )
        } <
        /div> < /
    div > <
        /div> < /
    div > <
        /div>
);
}