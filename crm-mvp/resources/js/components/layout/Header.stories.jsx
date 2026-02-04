import { MemoryRouter } from 'react-router-dom';
import Header from './Header';

export default {
    title: 'Layout/Header',
    component: Header,
    tags: ['autodocs'],
    decorators: [
        (Story) => (
            <MemoryRouter>
                <Story />
            </MemoryRouter>
        ),
    ],
    parameters: {
        layout: 'fullscreen',
    },
};

export const Default = {
    render: () => (
        <div className="bg-gray-50 min-h-screen">
            <Header onMenuClick={() => console.log('Menu clicked')} />
        </div>
    ),
};

export const WithSearchQuery = {
    render: () => (
        <div className="bg-gray-50 min-h-screen">
            <Header onMenuClick={() => console.log('Menu clicked')} />
            <div className="p-4 text-sm text-gray-500">
                Try typing in the search box and pressing Enter
            </div>
        </div>
    ),
};

export const MobileView = {
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
    },
    render: () => (
        <div className="bg-gray-50 min-h-screen">
            <Header onMenuClick={() => alert('Menu button clicked!')} />
            <div className="p-4 text-sm text-gray-500">
                On mobile, the menu button is visible and search is collapsible
            </div>
        </div>
    ),
};

export const TabletView = {
    parameters: {
        viewport: {
            defaultViewport: 'tablet',
        },
    },
    render: () => (
        <div className="bg-gray-50 min-h-screen">
            <Header onMenuClick={() => console.log('Menu clicked')} />
        </div>
    ),
};
