<?php

return [
    App\Providers\AppServiceProvider::class,
    Modules\Core\Providers\CoreServiceProvider::class,
    Modules\Customer\Providers\CustomerServiceProvider::class,
    Modules\Product\Providers\ProductServiceProvider::class,
    Modules\Order\Providers\OrderServiceProvider::class,
    Modules\Dashboard\Providers\DashboardServiceProvider::class,
    Modules\Cms\Providers\CmsServiceProvider::class,
];
