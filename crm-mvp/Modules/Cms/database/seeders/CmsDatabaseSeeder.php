<?php

namespace Modules\Cms\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Cms\Models\Menu;
use Modules\Cms\Models\MenuItem;
use Modules\Cms\Models\Page;
use Modules\Cms\Models\Setting;
use Modules\Cms\Models\Theme;

class CmsDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedSettings();
        $this->seedDefaultTheme();
        $this->seedDefaultPages();
        $this->seedDefaultMenus();
    }

    protected function seedSettings(): void
    {
        $settings = [
            ['group' => 'general', 'key' => 'site_name', 'value' => 'My Store', 'type' => 'text'],
            ['group' => 'general', 'key' => 'tagline', 'value' => 'Ваш надійний інтернет-магазин', 'type' => 'text'],
            ['group' => 'general', 'key' => 'logo', 'value' => null, 'type' => 'image'],
            ['group' => 'general', 'key' => 'favicon', 'value' => null, 'type' => 'image'],
            ['group' => 'general', 'key' => 'footer_text', 'value' => '© 2026 My Store. Усі права захищено.', 'type' => 'text'],
            ['group' => 'general', 'key' => 'email', 'value' => 'info@mystore.com', 'type' => 'text'],
            ['group' => 'general', 'key' => 'phone', 'value' => '+380 44 123 45 67', 'type' => 'text'],
            ['group' => 'general', 'key' => 'address', 'value' => 'м. Київ, вул. Хрещатик, 1', 'type' => 'text'],
            ['group' => 'seo', 'key' => 'default_meta_title', 'value' => 'My Store', 'type' => 'text'],
            ['group' => 'seo', 'key' => 'meta_title_template', 'value' => '%s | My Store', 'type' => 'text'],
            ['group' => 'seo', 'key' => 'default_meta_description', 'value' => 'Інтернет-магазин з найкращими товарами', 'type' => 'text'],
            ['group' => 'seo', 'key' => 'robots_txt', 'value' => "User-agent: *\nAllow: /\nSitemap: /sitemap.xml", 'type' => 'text'],
            ['group' => 'social', 'key' => 'facebook_url', 'value' => '', 'type' => 'text'],
            ['group' => 'social', 'key' => 'instagram_url', 'value' => '', 'type' => 'text'],
            ['group' => 'social', 'key' => 'twitter_url', 'value' => '', 'type' => 'text'],
            ['group' => 'social', 'key' => 'youtube_url', 'value' => '', 'type' => 'text'],
            ['group' => 'social', 'key' => 'tiktok_url', 'value' => '', 'type' => 'text'],
            ['group' => 'social', 'key' => 'google_analytics_id', 'value' => '', 'type' => 'text'],
            ['group' => 'social', 'key' => 'facebook_pixel_id', 'value' => '', 'type' => 'text'],
            ['group' => 'code', 'key' => 'head_code', 'value' => '', 'type' => 'text'],
            ['group' => 'code', 'key' => 'body_code', 'value' => '', 'type' => 'text'],
        ];

        foreach ($settings as $setting) {
            Setting::updateOrCreate(
                ['key' => $setting['key']],
                $setting
            );
        }
    }

    protected function seedDefaultTheme(): void
    {
        Theme::updateOrCreate(
            ['slug' => 'default'],
            [
                'name' => 'Default Theme',
                'slug' => 'default',
                'type' => 'blade',
                'version' => '1.0.0',
                'author' => 'CMS Team',
                'description' => 'Стандартна тема інтернет-магазину з адаптивним дизайном',
                'is_active' => true,
                'config_schema' => [
                    'sections' => [
                        [
                            'title' => 'Кольори',
                            'fields' => [
                                ['key' => 'primary_color', 'label' => 'Основний колір', 'type' => 'color', 'default' => '#2563eb'],
                                ['key' => 'secondary_color', 'label' => 'Додатковий колір', 'type' => 'color', 'default' => '#64748b'],
                                ['key' => 'accent_color', 'label' => 'Акцентний колір', 'type' => 'color', 'default' => '#f59e0b'],
                            ],
                        ],
                        [
                            'title' => 'Типографіка',
                            'fields' => [
                                ['key' => 'font_family', 'label' => 'Шрифт', 'type' => 'select', 'options' => [
                                    ['value' => 'Inter', 'label' => 'Inter'],
                                    ['value' => 'Roboto', 'label' => 'Roboto'],
                                    ['value' => 'Open Sans', 'label' => 'Open Sans'],
                                    ['value' => 'system-ui', 'label' => 'Системний'],
                                ], 'default' => 'Inter'],
                            ],
                        ],
                        [
                            'title' => 'Хедер',
                            'fields' => [
                                ['key' => 'header_logo', 'label' => 'Логотип', 'type' => 'image', 'default' => ''],
                                ['key' => 'header_sticky', 'label' => 'Фіксований хедер', 'type' => 'toggle', 'default' => true],
                                ['key' => 'header_search', 'label' => 'Показувати пошук', 'type' => 'toggle', 'default' => true],
                            ],
                        ],
                        [
                            'title' => 'Футер',
                            'fields' => [
                                ['key' => 'footer_columns', 'label' => 'Кількість колонок', 'type' => 'number', 'default' => 4],
                                ['key' => 'footer_show_social', 'label' => 'Показувати соц. мережі', 'type' => 'toggle', 'default' => true],
                            ],
                        ],
                        [
                            'title' => 'Макет',
                            'fields' => [
                                ['key' => 'layout_width', 'label' => 'Максимальна ширина', 'type' => 'select', 'options' => [
                                    ['value' => '1280px', 'label' => '1280px'],
                                    ['value' => '1440px', 'label' => '1440px'],
                                    ['value' => '100%', 'label' => 'На всю ширину'],
                                ], 'default' => '1280px'],
                            ],
                        ],
                    ],
                ],
            ]
        );
    }

    protected function seedDefaultPages(): void
    {
        $pages = [
            [
                'title' => 'Головна',
                'slug' => 'home',
                'status' => 'published',
                'template' => 'home',
                'sort_order' => 0,
                'meta_title' => 'Головна сторінка',
                'content' => [
                    [
                        'id' => 'block-1',
                        'type' => 'banner',
                        'data' => [
                            'image' => '',
                            'title' => 'Ласкаво просимо до нашого магазину',
                            'subtitle' => 'Найкращі товари за найкращими цінами',
                            'buttonText' => 'Переглянути каталог',
                            'buttonUrl' => '/products',
                        ],
                    ],
                    [
                        'id' => 'block-2',
                        'type' => 'product_grid',
                        'data' => [
                            'category' => '',
                            'limit' => 8,
                        ],
                    ],
                    [
                        'id' => 'block-3',
                        'type' => 'cta',
                        'data' => [
                            'title' => 'Підпишіться на новини',
                            'description' => 'Отримуйте найкращі пропозиції першими',
                            'buttonText' => 'Підписатися',
                            'buttonUrl' => '#subscribe',
                        ],
                    ],
                ],
            ],
            [
                'title' => 'Про нас',
                'slug' => 'about',
                'status' => 'published',
                'template' => 'default',
                'sort_order' => 1,
                'meta_title' => 'Про нас',
                'content' => [
                    [
                        'id' => 'block-1',
                        'type' => 'heading',
                        'data' => ['text' => 'Про нашу компанію', 'level' => 'h1'],
                    ],
                    [
                        'id' => 'block-2',
                        'type' => 'text',
                        'data' => ['content' => 'Ми - команда професіоналів, що прагне забезпечити найкращий досвід покупок онлайн.'],
                    ],
                ],
            ],
            [
                'title' => 'Контакти',
                'slug' => 'contacts',
                'status' => 'published',
                'template' => 'contact',
                'sort_order' => 2,
                'meta_title' => 'Контакти',
                'content' => [
                    [
                        'id' => 'block-1',
                        'type' => 'heading',
                        'data' => ['text' => 'Зв\'яжіться з нами', 'level' => 'h1'],
                    ],
                    [
                        'id' => 'block-2',
                        'type' => 'text',
                        'data' => ['content' => "Email: info@mystore.com\nТелефон: +380 44 123 45 67\nАдреса: м. Київ, вул. Хрещатик, 1"],
                    ],
                ],
            ],
        ];

        foreach ($pages as $pageData) {
            Page::updateOrCreate(
                ['slug' => $pageData['slug']],
                $pageData
            );
        }
    }

    protected function seedDefaultMenus(): void
    {
        $headerMenu = Menu::updateOrCreate(
            ['location' => 'header'],
            ['name' => 'Головне меню', 'location' => 'header']
        );

        $headerMenu->items()->delete();
        $items = [
            ['label' => 'Головна', 'url' => '/', 'type' => 'custom', 'sort_order' => 0],
            ['label' => 'Каталог', 'url' => '/products', 'type' => 'custom', 'sort_order' => 1],
            ['label' => 'Про нас', 'url' => '/about', 'type' => 'page', 'sort_order' => 2],
            ['label' => 'Контакти', 'url' => '/contacts', 'type' => 'page', 'sort_order' => 3],
        ];
        foreach ($items as $item) {
            $headerMenu->items()->create($item);
        }

        $footerMenu = Menu::updateOrCreate(
            ['location' => 'footer'],
            ['name' => 'Меню футера', 'location' => 'footer']
        );

        $footerMenu->items()->delete();
        $footerItems = [
            ['label' => 'Про нас', 'url' => '/about', 'type' => 'page', 'sort_order' => 0],
            ['label' => 'Контакти', 'url' => '/contacts', 'type' => 'page', 'sort_order' => 1],
            ['label' => 'Політика конфіденційності', 'url' => '/privacy', 'type' => 'custom', 'sort_order' => 2],
            ['label' => 'Умови використання', 'url' => '/terms', 'type' => 'custom', 'sort_order' => 3],
        ];
        foreach ($footerItems as $item) {
            $footerMenu->items()->create($item);
        }
    }
}
