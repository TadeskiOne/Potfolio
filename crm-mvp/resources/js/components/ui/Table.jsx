import { cn } from '@/utils/cn';

export function Table({ children, className }) {
    return (
        <div className="overflow-x-auto">
            <table className={cn('min-w-full divide-y divide-gray-200', className)}>
                {children}
            </table>
        </div>
    );
}

export function TableHead({ children, className }) {
    return (
        <thead className={cn('bg-gray-50', className)}>
            {children}
        </thead>
    );
}

export function TableBody({ children, className }) {
    return (
        <tbody className={cn('divide-y divide-gray-200 bg-white', className)}>
            {children}
        </tbody>
    );
}

export function TableRow({ children, className, onClick, isClickable = false }) {
    return (
        <tr
            className={cn(
                'transition-colors',
                isClickable && 'cursor-pointer hover:bg-gray-50',
                className
            )}
            onClick={onClick}
        >
            {children}
        </tr>
    );
}

export function TableHeader({ children, className, sortable = false, sorted, onSort }) {
    return (
        <th
            className={cn(
                'px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500',
                sortable && 'cursor-pointer select-none hover:text-gray-700',
                className
            )}
            onClick={sortable ? onSort : undefined}
        >
            <div className="flex items-center gap-1">
                {children}
                {sortable && sorted && (
                    <span className="text-blue-600">
                        {sorted === 'asc' ? '↑' : '↓'}
                    </span>
                )}
            </div>
        </th>
    );
}

export function TableCell({ children, className }) {
    return (
        <td className={cn('whitespace-nowrap px-6 py-4 text-sm text-gray-900', className)}>
            {children}
        </td>
    );
}

export function TableEmpty({ message = 'No data available', colSpan = 1 }) {
    return (
        <tr>
            <td colSpan={colSpan} className="px-6 py-12 text-center text-gray-500">
                {message}
            </td>
        </tr>
    );
}
