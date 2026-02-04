export default function Filters({ filters, onFiltersChange }) {
    const sortOptions = [
        { value: 'newest', label: 'Newest First' },
        { value: 'priceAsc', label: 'Price: Low to High' },
        { value: 'priceDesc', label: 'Price: High to Low' },
        { value: 'rating', label: 'Highest Rated' }
    ];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold mb-4">Filters</h3>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-2">Price Range</label>
                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="number"
                            placeholder="Min"
                            value={filters.minPrice}
                            onChange={(e) => onFiltersChange({...filters, minPrice: e.target.value})}
                            className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-sm"
                        />
                        <input
                            type="number"
                            placeholder="Max"
                            value={filters.maxPrice}
                            onChange={(e) => onFiltersChange({...filters, maxPrice: e.target.value})}
                            className="border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Sort By</label>
                    <select
                        value={filters.sort}
                        onChange={(e) => onFiltersChange({...filters, sort: e.target.value})}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-sm"
                    >
                        {sortOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={() => onFiltersChange({ category: '', minPrice: '', maxPrice: '', sort: 'newest' })}
                    className="w-full text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                    Clear Filters
                </button>
            </div>
        </div>
    );
}
