import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';

export default {
    title: 'Pages/LoginPage',
    tags: ['autodocs'],
    parameters: {
        layout: 'fullscreen',
    },
};

const LoginPageMockup = ({ error = null, isLoading = false }) => (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
        <div className="w-full max-w-md">
            <div className="mb-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
                    <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
                <h1 className="mt-4 text-2xl font-bold text-gray-900">CRM для інтернет-магазину</h1>
                <p className="mt-2 text-gray-600">Увійдіть у свій обліковий запис</p>
            </div>

            <div className="rounded-xl bg-white p-8 shadow-lg">
                {error && (
                    <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600">
                        {error}
                    </div>
                )}

                <form className="space-y-6">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Email
                        </label>
                        <input
                            type="email"
                            defaultValue="admin@example.com"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="email@example.com"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Пароль
                        </label>
                        <input
                            type="password"
                            defaultValue="password"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                    >
                        {isLoading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Вхід...
                            </span>
                        ) : (
                            'Увійти'
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-500">
                    Демо доступ: admin@example.com / password
                </div>
            </div>
        </div>
    </div>
);

export const Default = {
    render: () => <LoginPageMockup />,
};

export const WithError = {
    render: () => <LoginPageMockup error="Невірний email або пароль" />,
};

export const Loading = {
    render: () => <LoginPageMockup isLoading={true} />,
};

export const Mobile = {
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
    },
    render: () => <LoginPageMockup />,
};
