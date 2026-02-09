import { cn } from '@/utils/cn';

export default function Toggle({ label, checked, onChange, className }) {
    return (
        <label className={cn('inline-flex cursor-pointer items-center gap-3', className)}>
            <div className="relative">
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                    className="sr-only"
                />
                <div
                    className={cn(
                        'h-6 w-11 rounded-full transition-colors',
                        checked ? 'bg-blue-600' : 'bg-gray-300'
                    )}
                />
                <div
                    className={cn(
                        'absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
                        checked && 'translate-x-5'
                    )}
                />
            </div>
            {label && (
                <span className="text-sm font-medium text-gray-700">{label}</span>
            )}
        </label>
    );
}
