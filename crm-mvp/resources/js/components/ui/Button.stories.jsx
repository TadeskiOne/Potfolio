import Button from './Button';

export default {
    title: 'UI/Button',
    component: Button,
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: ['primary', 'secondary', 'danger', 'ghost', 'outline'],
        },
        size: {
            control: 'select',
            options: ['sm', 'md', 'lg'],
        },
        isLoading: {
            control: 'boolean',
        },
        disabled: {
            control: 'boolean',
        },
    },
};

export const Primary = {
    args: {
        children: 'Primary Button',
        variant: 'primary',
    },
};

export const Secondary = {
    args: {
        children: 'Secondary Button',
        variant: 'secondary',
    },
};

export const Danger = {
    args: {
        children: 'Danger Button',
        variant: 'danger',
    },
};

export const Ghost = {
    args: {
        children: 'Ghost Button',
        variant: 'ghost',
    },
};

export const Outline = {
    args: {
        children: 'Outline Button',
        variant: 'outline',
    },
};

export const Small = {
    args: {
        children: 'Small Button',
        size: 'sm',
    },
};

export const Large = {
    args: {
        children: 'Large Button',
        size: 'lg',
    },
};

export const Loading = {
    args: {
        children: 'Loading...',
        isLoading: true,
    },
};

export const Disabled = {
    args: {
        children: 'Disabled Button',
        disabled: true,
    },
};

export const AllVariants = {
    render: () => (
        <div className="flex flex-wrap gap-4">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="outline">Outline</Button>
        </div>
    ),
};

export const AllSizes = {
    render: () => (
        <div className="flex flex-wrap items-center gap-4">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
        </div>
    ),
};
