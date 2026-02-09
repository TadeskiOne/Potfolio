import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Toggle from '@/components/ui/Toggle';
import Button from '@/components/ui/Button';
import MediaPicker from './MediaPicker';

function ColorField({ label, value, onChange }) {
    return (
        <div className="w-full">
            <label className="mb-1 block text-sm font-medium text-gray-700">
                {label}
            </label>
            <div className="flex items-center gap-2">
                <div
                    className="h-9 w-9 flex-shrink-0 rounded-lg border border-gray-300"
                    style={{ backgroundColor: value || '#ffffff' }}
                />
                <input
                    type="color"
                    value={value || '#ffffff'}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-9 w-14 cursor-pointer rounded border border-gray-300 bg-white p-0.5"
                />
                <Input
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="#000000"
                    className="flex-1"
                />
            </div>
        </div>
    );
}

function ImageField({ label, value, onChange }) {
    const [pickerOpen, setPickerOpen] = useState(false);

    return (
        <div className="w-full">
            <label className="mb-1 block text-sm font-medium text-gray-700">
                {label}
            </label>
            <div className="flex gap-2">
                <Input
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="URL зображення"
                    className="flex-1"
                />
                <Button
                    variant="outline"
                    type="button"
                    onClick={() => setPickerOpen(true)}
                >
                    <ImageIcon className="h-4 w-4" />
                </Button>
            </div>
            {value && (
                <img
                    src={value}
                    alt="Попередній перегляд"
                    className="mt-2 h-20 w-20 rounded-lg border border-gray-200 object-cover"
                />
            )}
            <MediaPicker
                isOpen={pickerOpen}
                onClose={() => setPickerOpen(false)}
                onSelect={(media) => onChange(media.url || media.path)}
            />
        </div>
    );
}

function renderField(field, value, onChange) {
    const { type, key, label, options } = field;

    switch (type) {
        case 'color':
            return (
                <ColorField
                    key={key}
                    label={label}
                    value={value}
                    onChange={onChange}
                />
            );
        case 'image':
            return (
                <ImageField
                    key={key}
                    label={label}
                    value={value}
                    onChange={onChange}
                />
            );
        case 'text':
            return (
                <Input
                    key={key}
                    label={label}
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                />
            );
        case 'select':
            return (
                <Select
                    key={key}
                    label={label}
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    options={
                        options?.map((opt) =>
                            typeof opt === 'string'
                                ? { value: opt, label: opt }
                                : opt
                        ) || []
                    }
                />
            );
        case 'toggle':
        case 'boolean':
            return (
                <Toggle
                    key={key}
                    label={label}
                    checked={!!value}
                    onChange={onChange}
                />
            );
        case 'number':
            return (
                <Input
                    key={key}
                    label={label}
                    type="number"
                    value={value ?? ''}
                    onChange={(e) => onChange(Number(e.target.value))}
                />
            );
        default:
            return (
                <Input
                    key={key}
                    label={label}
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                />
            );
    }
}

export default function ThemeConfigurator({ schema = {}, values = {}, onChange }) {
    const handleFieldChange = (key, val) => {
        onChange({ ...values, [key]: val });
    };

    const sections = schema.sections || [{ key: 'default', label: 'Налаштування', fields: schema.fields || [] }];

    return (
        <div className="space-y-6">
            {sections.map((section) => (
                <Card key={section.key}>
                    <CardHeader>
                        <CardTitle>{section.label}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {(section.fields || []).map((field) => (
                                <div
                                    key={field.key}
                                    className={cn(
                                        (field.type === 'image' || field.type === 'color') && 'sm:col-span-2'
                                    )}
                                >
                                    {renderField(
                                        field,
                                        values[field.key],
                                        (val) => handleFieldChange(field.key, val)
                                    )}
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
