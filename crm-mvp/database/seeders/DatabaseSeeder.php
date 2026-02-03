<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create permissions
        $permissions = [
            'users.view',
            'users.create',
            'users.update',
            'users.delete',
            'customers.view',
            'customers.create',
            'customers.update',
            'customers.delete',
            'orders.view',
            'orders.create',
            'orders.update',
            'orders.delete',
            'products.view',
            'products.create',
            'products.update',
            'products.delete',
            'settings.view',
            'settings.update',
            'dashboard.view',
            'reports.view',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Create roles
        $admin = Role::firstOrCreate(['name' => 'admin']);
        $admin->syncPermissions($permissions);

        $manager = Role::firstOrCreate(['name' => 'manager']);
        $manager->syncPermissions([
            'customers.view', 'customers.create', 'customers.update',
            'orders.view', 'orders.create', 'orders.update',
            'products.view',
            'dashboard.view',
        ]);

        $operator = Role::firstOrCreate(['name' => 'operator']);
        $operator->syncPermissions([
            'customers.view',
            'orders.view', 'orders.update',
            'products.view',
            'dashboard.view',
        ]);

        $viewer = Role::firstOrCreate(['name' => 'viewer']);
        $viewer->syncPermissions([
            'customers.view',
            'orders.view',
            'products.view',
            'dashboard.view',
        ]);

        // Create admin user
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Адміністратор',
                'password' => Hash::make('password'),
            ]
        );
        $adminUser->assignRole('admin');

        // Create demo users
        $managerUser = User::firstOrCreate(
            ['email' => 'manager@example.com'],
            [
                'name' => 'Менеджер',
                'password' => Hash::make('password'),
            ]
        );
        $managerUser->assignRole('manager');

        // Create demo data
        $this->createDemoData();
    }

    protected function createDemoData(): void
    {
        // Create product categories
        $categories = [
            ['name' => 'Електроніка', 'slug' => 'electronics'],
            ['name' => 'Одяг', 'slug' => 'clothing'],
            ['name' => 'Дім і сад', 'slug' => 'home'],
            ['name' => 'Спорт', 'slug' => 'sports'],
        ];

        foreach ($categories as $cat) {
            \Modules\Product\Models\ProductCategory::firstOrCreate(
                ['slug' => $cat['slug']],
                $cat
            );
        }

        // Create demo products
        $products = [
            ['name' => 'Смартфон Samsung Galaxy', 'sku' => 'SKU-001', 'price' => 15000, 'stock' => 25, 'category_id' => 1],
            ['name' => 'Ноутбук ASUS VivoBook', 'sku' => 'SKU-002', 'price' => 28000, 'stock' => 10, 'category_id' => 1],
            ['name' => 'Навушники Sony WH-1000XM4', 'sku' => 'SKU-003', 'price' => 8500, 'stock' => 0, 'category_id' => 1, 'status' => 'out_of_stock'],
            ['name' => 'Футболка Nike Dri-FIT', 'sku' => 'SKU-004', 'price' => 1200, 'stock' => 150, 'category_id' => 2],
            ['name' => 'Кросівки Adidas Ultraboost', 'sku' => 'SKU-005', 'price' => 5500, 'stock' => 35, 'category_id' => 4],
        ];

        foreach ($products as $product) {
            \Modules\Product\Models\Product::firstOrCreate(
                ['sku' => $product['sku']],
                $product
            );
        }

        // Create demo customers
        $customers = [
            ['name' => 'Іван Петренко', 'email' => 'ivan@example.com', 'phone' => '+380501234567', 'segment' => 'vip', 'total_spent' => 45000, 'orders_count' => 15],
            ['name' => 'Марія Коваленко', 'email' => 'maria@example.com', 'phone' => '+380671234567', 'segment' => 'regular', 'total_spent' => 22000, 'orders_count' => 8],
            ['name' => 'Олександр Шевченко', 'email' => 'alex@example.com', 'phone' => '+380931234567', 'segment' => 'new', 'total_spent' => 5000, 'orders_count' => 2],
        ];

        foreach ($customers as $customer) {
            \Modules\Customer\Models\Customer::firstOrCreate(
                ['email' => $customer['email']],
                $customer
            );
        }

        // Create demo orders
        $statuses = ['new', 'processing', 'shipped', 'delivered', 'completed'];
        $customers = \Modules\Customer\Models\Customer::all();
        $products = \Modules\Product\Models\Product::all();

        foreach ($customers as $index => $customer) {
            for ($i = 0; $i < rand(1, 3); $i++) {
                $order = \Modules\Order\Models\Order::create([
                    'customer_id' => $customer->id,
                    'user_id' => 1,
                    'status' => $statuses[array_rand($statuses)],
                    'shipping_address' => 'м. Київ, вул. Тестова, ' . rand(1, 100),
                    'shipping_method' => 'Нова Пошта',
                    'payment_method' => 'Карта',
                    'payment_status' => 'paid',
                    'subtotal' => 0,
                    'total' => 0,
                ]);

                $subtotal = 0;
                $itemsCount = rand(1, 3);
                for ($j = 0; $j < $itemsCount; $j++) {
                    $product = $products->random();
                    $quantity = rand(1, 3);
                    $total = $product->price * $quantity;
                    $subtotal += $total;

                    $order->items()->create([
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'product_sku' => $product->sku,
                        'quantity' => $quantity,
                        'price' => $product->price,
                        'total' => $total,
                    ]);
                }

                $order->update([
                    'subtotal' => $subtotal,
                    'total' => $subtotal,
                ]);

                $order->history()->create([
                    'user_id' => 1,
                    'status' => 'new',
                    'comment' => 'Замовлення створено',
                ]);
            }
        }
    }
}
