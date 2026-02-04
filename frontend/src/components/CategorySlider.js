import {
    useEffect,
    useState,
} from 'react';

import api from '../utils/api';

export default function CategorySlider({ onCategorySelect }) {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('');

    useEffect(() => {
        api.get('/categories')
            .then(res => {
                const cats = res.data.data || res.data || [];
                setCategories(cats);
            })
            .catch(() => {
                // Fallback: try to get categories from books
                api.get('/books')
                    .then(res => {
                        const books = res.data.data || res.data || [];
                        const uniqueCategories = [...new Set(
                            books
                            .map(b => b.category ? .name || b.category || b.categoryId)
                            .filter(Boolean)
                        )];
                        setCategories(uniqueCategories.map(name => ({ name, slug: name.toLowerCase() })));
                    })
                    .catch(() => setCategories([]));
            })
            .finally(() => setLoading(false));
    }, []);

    const handleCategoryClick = (category) => {
        const categoryId = category ? .id || category;
        const categorySlug = category ? .slug || category;
        setSelectedCategory(categoryId);
        onCategorySelect(categoryId || categorySlug);
    };

    if (loading) {
        return ( <
            div className = "flex space-x-3 overflow-x-auto pb-2" > {
                Array.from({ length: 5 }).map((_, i) => ( <
                    div key = { i }
                    className = "animate-pulse bg-gray-200 dark:bg-gray-800 h-10 w-24 rounded-full flex-shrink-0" /
                    >
                ))
            } <
            /div>
        );
    }

    return ( <
            div className = "flex space-x-3 overflow-x-auto pb-2 scrollbar-hide" >
            <
            button onClick = {
                () => {
                    setSelectedCategory('');
                    onCategorySelect('');
                }
            }
            className = { `px-4 py-2 rounded-full font-medium whitespace-nowrap transition-all hover:scale-105 ${
                    selectedCategory === ''
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-blue-600 hover:text-white'
                }` } >
            All Categories <
            /button> {
            categories.map((category, index) => {
                const categoryName = category.name || category;
                const categoryId = category.id || category;
                const isSelected = selectedCategory === categoryId;

                return ( <
                    button key = { categoryId || index }
                    onClick = {
                        () => handleCategoryClick(category)
                    }
                    className = { `px-4 py-2 rounded-full font-medium whitespace-nowrap transition-all hover:scale-105 ${
                            isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-blue-600 hover:text-white'
                        }` } > { categoryName } <
                    /button>
                );
            })
        } <
        /div>
);
}