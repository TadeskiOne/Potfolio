import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function Breadcrumb({ items = [], className }) {
    return (
        <nav className={cn('flex items-center text-sm', className)} aria-label="Breadcrumb">
            <ol className="flex items-center gap-1">
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;

                    return (
                        <li key={index} className="flex items-center gap-1">
                            {index > 0 && (
                                <ChevronRight className="h-4 w-4 flex-shrink-0 text-gray-400" />
                            )}
                            {isLast ? (
                                <span className="font-medium text-gray-900">
                                    {item.label}
                                </span>
                            ) : (
                                <a
                                    href={item.href}
                                    className="text-gray-500 transition-colors hover:text-gray-700"
                                >
                                    {item.label}
                                </a>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
