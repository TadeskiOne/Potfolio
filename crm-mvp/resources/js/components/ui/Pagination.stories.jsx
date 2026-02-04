import { useState } from 'react';
import Pagination from './Pagination';

export default {
    title: 'UI/Pagination',
    component: Pagination,
    tags: ['autodocs'],
    argTypes: {
        currentPage: {
            control: { type: 'number', min: 1 },
        },
        totalPages: {
            control: { type: 'number', min: 1 },
        },
    },
};

const PaginationWrapper = ({ initialPage = 1, totalPages = 10 }) => {
    const [currentPage, setCurrentPage] = useState(initialPage);
    return (
        <div className="space-y-4">
            <div className="text-center text-sm text-gray-500">
                Current Page: {currentPage} of {totalPages}
            </div>
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
            />
        </div>
    );
};

export const Default = {
    render: () => <PaginationWrapper />,
};

export const FewPages = {
    render: () => <PaginationWrapper totalPages={3} />,
};

export const ManyPages = {
    render: () => <PaginationWrapper totalPages={50} />,
};

export const FirstPage = {
    render: () => <PaginationWrapper initialPage={1} totalPages={20} />,
};

export const MiddlePage = {
    render: () => <PaginationWrapper initialPage={10} totalPages={20} />,
};

export const LastPage = {
    render: () => <PaginationWrapper initialPage={20} totalPages={20} />,
};

export const SinglePage = {
    render: () => (
        <div className="space-y-4">
            <div className="text-center text-sm text-gray-500">
                Single page - pagination is hidden
            </div>
            <Pagination
                currentPage={1}
                totalPages={1}
                onPageChange={() => {}}
            />
        </div>
    ),
};

export const TwoPages = {
    render: () => <PaginationWrapper totalPages={2} />,
};

export const WithContext = {
    render: () => {
        const [currentPage, setCurrentPage] = useState(1);
        const totalItems = 247;
        const itemsPerPage = 10;
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        const startItem = (currentPage - 1) * itemsPerPage + 1;
        const endItem = Math.min(currentPage * itemsPerPage, totalItems);

        return (
            <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3">
                <div className="text-sm text-gray-700">
                    Showing <span className="font-medium">{startItem}</span> to{' '}
                    <span className="font-medium">{endItem}</span> of{' '}
                    <span className="font-medium">{totalItems}</span> results
                </div>
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                />
            </div>
        );
    },
};
