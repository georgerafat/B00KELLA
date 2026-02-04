import { Link } from 'react-router-dom';
import { addToCart } from '../utils/storage';
import WishlistButton from './WishlistButton';

export default function BookCard({ book }) {
    const bookId = book.id || book._id;
    const coverImage = book.coverImage || book.coverImageURL || '/logo-placeholder.svg';
    const price = book.discountPrice || book.price;
    const originalPrice = book.discountPrice ? book.price : null;

    return ( <
            div className = "rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden group hover:shadow-lg transition-shadow bg-white dark:bg-gray-800" >
            <
            Link to = { `/book/${bookId}` } >
            <
            div className = "aspect-[3/4] bg-gray-100 dark:bg-gray-800 relative overflow-hidden"
            style = {
                {
                    backgroundImage: `url(${coverImage})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }
            } > {
                book.discountPrice && ( <
                    div className = "absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded" >
                    Sale <
                    /div>
                )
            } {
                book.featured && ( <
                    div className = "absolute top-2 left-2 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded" >
                    Featured <
                    /div>
                )
            } <
            /div> < /
            Link > <
            div className = "p-3 space-y-2" >
            <
            Link to = { `/book/${bookId}` } >
            <
            div className = "font-medium truncate text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400" > { book.title } <
            /div> < /
            Link > <
            div className = "text-sm text-gray-500 dark:text-gray-400 truncate" > { book.author } <
            /div> {
            book.rating > 0 && ( <
                div className = "flex items-center gap-1 text-sm" >
                <
                span className = "text-yellow-500" > ★ < /span> <
                span className = "text-gray-600 dark:text-gray-400" > { book.rating.toFixed(1) }({ book.ratingCount || 0 }) <
                /span> < /
                div >
            )
        } <
        div className = "flex items-center justify-between mt-2" >
        <
        div className = "flex items-center gap-2" >
        <
        span className = "font-semibold text-gray-900 dark:text-gray-100" > { price ? .toFixed(2) }
    EGP <
        /span> {
    originalPrice && ( <
        span className = "text-sm text-gray-500 line-through" > { originalPrice.toFixed(2) }
        EGP <
        /span>
    )
} <
/div> <
div className = "flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity" >
    <
    button onClick = {
        () => addToCart(book, 1)
    }
className = "text-sm bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded transition-colors" >
    Add <
    /button> <
WishlistButton book = { book }
/> < /
div > <
    /div> < /
div > <
    /div>
);
}