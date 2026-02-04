import LoadingSpinner from './LoadingSpinner';

export default {
    title: 'UI/LoadingSpinner',
    component: LoadingSpinner,
    tags: ['autodocs'],
    argTypes: {
        size: {
            control: 'select',
            options: ['sm', 'md', 'lg'],
        },
    },
};

export const Default = {
    args: {
        size: 'md',
    },
};

export const Small = {
    args: {
        size: 'sm',
    },
};

export const Large = {
    args: {
        size: 'lg',
    },
};

export const AllSizes = {
    render: () => (
        <div className="flex items-center gap-8">
            <div className="text-center">
                <LoadingSpinner size="sm" />
                <p className="mt-2 text-sm text-gray-500">Small</p>
            </div>
            <div className="text-center">
                <LoadingSpinner size="md" />
                <p className="mt-2 text-sm text-gray-500">Medium</p>
            </div>
            <div className="text-center">
                <LoadingSpinner size="lg" />
                <p className="mt-2 text-sm text-gray-500">Large</p>
            </div>
        </div>
    ),
};

export const WithText = {
    render: () => (
        <div className="flex items-center gap-3">
            <LoadingSpinner size="sm" />
            <span className="text-gray-600">Loading data...</span>
        </div>
    ),
};

export const CenteredFullPage = {
    render: () => (
        <div className="flex h-64 items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center">
                <LoadingSpinner size="lg" />
                <p className="mt-4 text-gray-600">Loading...</p>
            </div>
        </div>
    ),
};

export const CustomColor = {
    render: () => (
        <div className="flex items-center gap-8">
            <LoadingSpinner className="text-blue-600" />
            <LoadingSpinner className="text-green-600" />
            <LoadingSpinner className="text-red-600" />
            <LoadingSpinner className="text-purple-600" />
            <LoadingSpinner className="text-orange-600" />
        </div>
    ),
};
