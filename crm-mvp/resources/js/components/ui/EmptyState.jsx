import { cn } from '@/utils/cn';
import Button from './Button';

export default function EmptyState({ icon: Icon, title, description, action, className }) {
    return (
        <div className={cn('flex flex-col items-center justify-center px-6 py-16 text-center', className)}>
            {Icon && (
                <div className="mb-4 rounded-full bg-gray-100 p-4">
                    <Icon className="h-8 w-8 text-gray-400" />
                </div>
            )}
            {title && (
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            )}
            {description && (
                <p className="mt-1 max-w-sm text-sm text-gray-500">{description}</p>
            )}
            {action && (
                <div className="mt-6">
                    <Button onClick={action.onClick}>{action.label}</Button>
                </div>
            )}
        </div>
    );
}
