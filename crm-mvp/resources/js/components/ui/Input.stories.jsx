import Input from './Input';

export default {
    title: 'UI/Input',
    component: Input,
    tags: ['autodocs'],
    argTypes: {
        label: {
            control: 'text',
        },
        error: {
            control: 'text',
        },
        placeholder: {
            control: 'text',
        },
        disabled: {
            control: 'boolean',
        },
        type: {
            control: 'select',
            options: ['text', 'email', 'password', 'number', 'tel'],
        },
    },
};

export const Default = {
    args: {
        placeholder: 'Enter text...',
    },
};

export const WithLabel = {
    args: {
        label: 'Email Address',
        placeholder: 'email@example.com',
        type: 'email',
    },
};

export const WithError = {
    args: {
        label: 'Email Address',
        placeholder: 'email@example.com',
        error: 'Please enter a valid email address',
        type: 'email',
    },
};

export const Disabled = {
    args: {
        label: 'Disabled Input',
        placeholder: 'Cannot edit this',
        disabled: true,
    },
};

export const Password = {
    args: {
        label: 'Password',
        placeholder: 'Enter password',
        type: 'password',
    },
};

export const WithValue = {
    args: {
        label: 'Full Name',
        defaultValue: 'John Doe',
    },
};

export const AllStates = {
    render: () => (
        <div className="flex flex-col gap-4 max-w-md">
            <Input label="Normal" placeholder="Enter text..." />
            <Input label="With Value" defaultValue="Some value" />
            <Input label="With Error" error="This field is required" />
            <Input label="Disabled" disabled placeholder="Cannot edit" />
        </div>
    ),
};
