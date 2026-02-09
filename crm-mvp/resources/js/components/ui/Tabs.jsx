import { cn } from '@/utils/cn';

export default function Tabs({ tabs = [], activeTab, onChange, className }) {
    return (
        <div className={cn('border-b border-gray-200', className)}>
            <nav className="-mb-px flex gap-6" aria-label="Tabs">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => onChange(tab.key)}
                        className={cn(
                            'whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition-colors',
                            activeTab === tab.key
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </nav>
        </div>
    );
}
