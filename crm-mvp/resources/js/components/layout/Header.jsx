import { useState } from 'react';
import { Menu, Search, Bell, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/utils/cn';

export default function Header({ onMenuClick }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
            setIsSearchOpen(false);
        }
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 lg:px-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={onMenuClick}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
                >
                    <Menu className="h-6 w-6" />
                </button>

                <form
                    onSubmit={handleSearch}
                    className={cn(
                        'hidden items-center md:flex',
                        isSearchOpen && 'flex'
                    )}
                >
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Пошук клієнтів, замовлень..."
                            className="w-64 rounded-lg border border-gray-300 bg-gray-50 py-2 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 lg:w-80"
                        />
                    </div>
                </form>
            </div>

            <div className="flex items-center gap-2">
                <button
                    onClick={() => setIsSearchOpen(!isSearchOpen)}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 md:hidden"
                >
                    {isSearchOpen ? (
                        <X className="h-5 w-5" />
                    ) : (
                        <Search className="h-5 w-5" />
                    )}
                </button>

                <button className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100">
                    <Bell className="h-5 w-5" />
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
                </button>
            </div>
        </header>
    );
}
