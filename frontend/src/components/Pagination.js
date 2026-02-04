export default function Pagination({ pagination, onPageChange }) {
    const { page, pages } = pagination;
    
    if (pages <= 1) return null;

    const getPageNumbers = () => {
        const delta = 2;
        const range = [];
        const rangeWithDots = [];

        for (let i = Math.max(2, page - delta); i <= Math.min(pages - 1, page + delta); i++) {
            range.push(i);
        }

        if (page - delta > 2) {
            rangeWithDots.push(1, '...');
        } else {
            rangeWithDots.push(1);
        }

        rangeWithDots.push(...range);

        if (page + delta < pages - 1) {
            rangeWithDots.push('...', pages);
        } else if (pages > 1) {
            rangeWithDots.push(pages);
        }

        return rangeWithDots;
    };

    return (
        <div className="flex justify-center items-center space-x-2 mt-6">
            <button
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800"
            >
                Previous
            </button>
            
            {getPageNumbers().map((pageNum, index) => (
                <button
                    key={index}
                    onClick={() => typeof pageNum === 'number' && onPageChange(pageNum)}
                    disabled={pageNum === '...'}
                    className={`px-3 py-2 rounded border ${
                        pageNum === page
                            ? 'bg-primary text-white border-primary'
                            : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'
                    } ${pageNum === '...' ? 'cursor-default' : ''}`}
                >
                    {pageNum}
                </button>
            ))}
            
            <button
                onClick={() => onPageChange(page + 1)}
                disabled={page === pages}
                className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800"
            >
                Next
            </button>
        </div>
    );
}
