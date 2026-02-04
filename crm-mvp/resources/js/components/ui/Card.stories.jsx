import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './Card';
import Button from './Button';

export default {
    title: 'UI/Card',
    component: Card,
    tags: ['autodocs'],
};

export const Default = {
    render: () => (
        <Card className="w-96">
            <CardContent>
                <p>This is a simple card with content only.</p>
            </CardContent>
        </Card>
    ),
};

export const WithHeader = {
    render: () => (
        <Card className="w-96">
            <CardHeader>
                <CardTitle>Card Title</CardTitle>
            </CardHeader>
            <CardContent>
                <p>This card has a header with a title.</p>
            </CardContent>
        </Card>
    ),
};

export const WithFooter = {
    render: () => (
        <Card className="w-96">
            <CardHeader>
                <CardTitle>Card Title</CardTitle>
            </CardHeader>
            <CardContent>
                <p>This card has both a header and a footer.</p>
            </CardContent>
            <CardFooter>
                <Button variant="outline" size="sm">Cancel</Button>
                <Button size="sm">Save</Button>
            </CardFooter>
        </Card>
    ),
};

export const StatCard = {
    render: () => (
        <Card className="w-64">
            <CardContent>
                <div className="text-sm font-medium text-gray-500">Total Revenue</div>
                <div className="mt-2 text-3xl font-bold text-gray-900">$45,231.89</div>
                <div className="mt-1 text-sm text-green-600">+20.1% from last month</div>
            </CardContent>
        </Card>
    ),
};

export const StatsGrid = {
    render: () => (
        <div className="grid grid-cols-4 gap-4">
            <Card>
                <CardContent>
                    <div className="text-sm font-medium text-gray-500">Total Revenue</div>
                    <div className="mt-2 text-2xl font-bold text-gray-900">$45,231</div>
                    <div className="mt-1 text-xs text-green-600">+20.1%</div>
                </CardContent>
            </Card>
            <Card>
                <CardContent>
                    <div className="text-sm font-medium text-gray-500">Customers</div>
                    <div className="mt-2 text-2xl font-bold text-gray-900">2,350</div>
                    <div className="mt-1 text-xs text-green-600">+180</div>
                </CardContent>
            </Card>
            <Card>
                <CardContent>
                    <div className="text-sm font-medium text-gray-500">Orders</div>
                    <div className="mt-2 text-2xl font-bold text-gray-900">1,247</div>
                    <div className="mt-1 text-xs text-red-600">-4.5%</div>
                </CardContent>
            </Card>
            <Card>
                <CardContent>
                    <div className="text-sm font-medium text-gray-500">Conversion</div>
                    <div className="mt-2 text-2xl font-bold text-gray-900">3.2%</div>
                    <div className="mt-1 text-xs text-green-600">+0.8%</div>
                </CardContent>
            </Card>
        </div>
    ),
};

export const CustomerCard = {
    render: () => (
        <Card className="w-80">
            <CardContent>
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">JD</span>
                    </div>
                    <div>
                        <div className="font-semibold text-gray-900">John Doe</div>
                        <div className="text-sm text-gray-500">john@example.com</div>
                    </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <div className="text-gray-500">Orders</div>
                        <div className="font-semibold">24</div>
                    </div>
                    <div>
                        <div className="text-gray-500">Total Spent</div>
                        <div className="font-semibold">$1,234.00</div>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="justify-between">
                <Button variant="ghost" size="sm">View Profile</Button>
                <Button size="sm">Contact</Button>
            </CardFooter>
        </Card>
    ),
};
