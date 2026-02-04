import {
    useEffect,
    useState,
} from 'react';

import { useSearchParams } from 'react-router-dom';

import BookCard from '../components/BookCard';
import CategorySlider from '../components/CategorySlider';
import Filters from '../components/Filters';
import HeroBanner from '../components/HeroBanner';
import Pagination from '../components/Pagination';
import api from '../utils/api';

export default function Home() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [params] = useSearchParams();
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [filters, setFilters] = useState({
        category: '',
        categoryId: '',
        minPrice: '',
        maxPrice: '',
        sort: 'newest'
    });

    useEffect(() => {
        const q = params.get('q') || '';
        setLoading(true);
        setError('');

        const paramsObj = {
            q,
            page: pagination.page,
            limit: 20,
        };

        if (filters.categoryId) paramsObj.categoryId = filters.categoryId;
        if (filters.category) paramsObj.category = filters.category;
        if (filters.minPrice) paramsObj.minPrice = filters.minPrice;
        if (filters.maxPrice) paramsObj.maxPrice = filters.maxPrice;
        if (filters.sort) paramsObj.sort = filters.sort;

        api
            .get('/books', { params: paramsObj })
            .then((res) => {
                setBooks(res.data.data || res.data || []);
                if (res.data.total !== undefined) {
                    setPagination({
                        page: res.data.page || 1,
                        pages: res.data.pages || 1,
                        total: res.data.total || 0,
                    });
                }
            })
            .catch((err) => {
                console.error('Failed to load books:', err);
                setError('Failed to load books. Please try again.');
            })
            .finally(() => setLoading(false));
    }, [params, filters, pagination.page]);

    return ( <
        div className = "space-y-6" >
        <
        HeroBanner / >
        <
        CategorySlider onCategorySelect = {
            (cat) => {
                setFilters({...filters, categoryId: cat, category: cat });
                setPagination({...pagination, page: 1 }); // Reset to first page
            }
        }
        /> <
        div className = "flex flex-col lg:flex-row gap-6" >
        <
        div className = "lg:w-1/4" >
        <
        Filters filters = { filters }
        onFiltersChange = { setFilters }
        /> <
        /div> <
        div className = "lg:w-3/4" >
        <
        h1 className = "text-2xl font-semibold mb-4 text-gray-900 dark:text-gray-100" >
        Discover Books <
        /h1> {
            error && ( <
                div className = "mb-3 p-3 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded" > { error } <
                /div>
            )
        } {
            loading ? ( <
                div className = "grid grid-cols-2 md:grid-cols-4 gap-4" > {
                    Array.from({ length: 8 }).map((_, i) => ( <
                        div key = { i }
                        className = "animate-pulse h-64 bg-gray-200 dark:bg-gray-800 rounded" /
                        >
                    ))
                } <
                /div>
            ) : books.length === 0 ? ( <
                div className = "text-center py-12" >
                <
                div className = "text-gray-500 dark:text-gray-400 text-lg" >
                No books found.Try adjusting your filters. <
                /div> <
                /div>
            ) : ( <
                div className = "space-y-4" >
                <
                div className = "grid grid-cols-2 md:grid-cols-4 gap-4" > {
                    books.map((b) => ( <
                        BookCard key = { b.id || b._id }
                        book = { b }
                        />
                    ))
                } <
                /div> {
                    pagination.pages > 1 && ( <
                        Pagination pagination = { pagination }
                        onPageChange = {
                            (page) => setPagination({...pagination, page }) }
                        />
                    )
                } <
                /div>
            )
        } <
        /div> <
        /div> <
        /div>
    );
}