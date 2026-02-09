import { useState } from 'react';
import { ChevronDown, ChevronUp, Search, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';

const META_DESCRIPTION_MAX = 160;

export default function SeoFields({ values = {}, onChange }) {
    const [isOpen, setIsOpen] = useState(false);

    const handleChange = (field, val) => {
        onChange({ ...values, [field]: val });
    };

    const descriptionLength = (values.meta_description || '').length;

    return (
        <Card>
            <CardHeader
                className="cursor-pointer select-none"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Search className="h-5 w-5 text-gray-400" />
                        <CardTitle>SEO налаштування</CardTitle>
                    </div>
                    {isOpen ? (
                        <ChevronUp className="h-5 w-5 text-gray-400" />
                    ) : (
                        <ChevronDown className="h-5 w-5 text-gray-400" />
                    )}
                </div>
            </CardHeader>
            {isOpen && (
                <CardContent className="space-y-4">
                    <Input
                        label="Meta заголовок"
                        value={values.meta_title || ''}
                        onChange={(e) => handleChange('meta_title', e.target.value)}
                        placeholder="Заголовок сторінки для пошукових систем"
                    />

                    <div className="w-full">
                        <Textarea
                            label="Meta опис"
                            value={values.meta_description || ''}
                            onChange={(e) => handleChange('meta_description', e.target.value)}
                            placeholder="Короткий опис сторінки для пошукових систем"
                            rows={3}
                            maxLength={META_DESCRIPTION_MAX}
                        />
                        <p
                            className={cn(
                                'mt-1 text-xs',
                                descriptionLength > META_DESCRIPTION_MAX
                                    ? 'text-red-500'
                                    : descriptionLength > META_DESCRIPTION_MAX * 0.9
                                      ? 'text-yellow-600'
                                      : 'text-gray-400'
                            )}
                        >
                            {descriptionLength}/{META_DESCRIPTION_MAX} символів
                        </p>
                    </div>

                    <div className="w-full">
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            OG зображення
                        </label>
                        <div className="flex gap-2">
                            <Input
                                value={values.og_image || ''}
                                onChange={(e) => handleChange('og_image', e.target.value)}
                                placeholder="URL зображення для соцмереж"
                                className="flex-1"
                            />
                            <Button
                                variant="outline"
                                type="button"
                                onClick={() => {
                                    /* MediaPicker integration */
                                }}
                            >
                                <ImageIcon className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    <Input
                        label="Канонічний URL"
                        value={values.canonical_url || ''}
                        onChange={(e) => handleChange('canonical_url', e.target.value)}
                        placeholder="https://example.com/page"
                    />
                </CardContent>
            )}
        </Card>
    );
}
