import { useState } from 'react';
import Modal, { ModalFooter } from './Modal';
import Button from './Button';
import Input from './Input';
import Select from './Select';

export default {
    title: 'UI/Modal',
    component: Modal,
    tags: ['autodocs'],
    argTypes: {
        size: {
            control: 'select',
            options: ['sm', 'md', 'lg', 'xl'],
        },
        showCloseButton: {
            control: 'boolean',
        },
    },
};

const ModalWrapper = ({ children, buttonText = 'Open Modal', ...props }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <>
            <Button onClick={() => setIsOpen(true)}>{buttonText}</Button>
            <Modal {...props} isOpen={isOpen} onClose={() => setIsOpen(false)}>
                {children}
            </Modal>
        </>
    );
};

export const Default = {
    render: () => (
        <ModalWrapper title="Modal Title">
            <p className="text-gray-600">
                This is the modal content. You can put any content here.
            </p>
        </ModalWrapper>
    ),
};

export const WithFooter = {
    render: () => (
        <ModalWrapper title="Confirm Action">
            <p className="text-gray-600">
                Are you sure you want to perform this action? This cannot be undone.
            </p>
            <ModalFooter>
                <Button variant="outline">Cancel</Button>
                <Button>Confirm</Button>
            </ModalFooter>
        </ModalWrapper>
    ),
};

export const SmallSize = {
    render: () => (
        <ModalWrapper title="Small Modal" size="sm">
            <p className="text-gray-600">This is a small modal.</p>
            <ModalFooter>
                <Button variant="outline">Cancel</Button>
                <Button>OK</Button>
            </ModalFooter>
        </ModalWrapper>
    ),
};

export const LargeSize = {
    render: () => (
        <ModalWrapper title="Large Modal" size="lg">
            <p className="text-gray-600">
                This is a large modal that can contain more content. It's useful for
                forms or displaying detailed information.
            </p>
            <ModalFooter>
                <Button variant="outline">Cancel</Button>
                <Button>Save</Button>
            </ModalFooter>
        </ModalWrapper>
    ),
};

export const ExtraLargeSize = {
    render: () => (
        <ModalWrapper title="Extra Large Modal" size="xl">
            <p className="text-gray-600">
                This is an extra large modal. Perfect for complex forms or data tables.
            </p>
            <ModalFooter>
                <Button variant="outline">Cancel</Button>
                <Button>Save</Button>
            </ModalFooter>
        </ModalWrapper>
    ),
};

export const FormModal = {
    render: () => (
        <ModalWrapper title="Add Customer" buttonText="Add Customer">
            <div className="space-y-4">
                <Input label="Full Name" placeholder="Enter customer name" />
                <Input label="Email" type="email" placeholder="email@example.com" />
                <Input label="Phone" type="tel" placeholder="+1 (555) 000-0000" />
                <Select
                    label="Status"
                    options={[
                        { value: 'active', label: 'Active' },
                        { value: 'inactive', label: 'Inactive' },
                    ]}
                    placeholder="Select status"
                />
            </div>
            <ModalFooter>
                <Button variant="outline">Cancel</Button>
                <Button>Add Customer</Button>
            </ModalFooter>
        </ModalWrapper>
    ),
};

export const DeleteConfirmation = {
    render: () => (
        <ModalWrapper title="Delete Customer" buttonText="Delete Customer" size="sm">
            <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                    <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <p className="mt-4 text-gray-600">
                    Are you sure you want to delete this customer? All of their data will be
                    permanently removed. This action cannot be undone.
                </p>
            </div>
            <ModalFooter>
                <Button variant="outline">Cancel</Button>
                <Button variant="danger">Delete</Button>
            </ModalFooter>
        </ModalWrapper>
    ),
};

export const NoCloseButton = {
    render: () => (
        <ModalWrapper title="Important Notice" showCloseButton={false}>
            <p className="text-gray-600">
                This modal has no close button. User must interact with the footer buttons.
            </p>
            <ModalFooter>
                <Button>I Understand</Button>
            </ModalFooter>
        </ModalWrapper>
    ),
};

export const NoTitle = {
    render: () => (
        <ModalWrapper>
            <div className="text-center py-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                    <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">Payment Successful!</h3>
                <p className="mt-2 text-gray-600">
                    Your order has been placed successfully.
                </p>
            </div>
            <ModalFooter>
                <Button className="w-full">Continue Shopping</Button>
            </ModalFooter>
        </ModalWrapper>
    ),
};
