import Badge from '@/components/ui/Badge';

const statusMap = {
    draft: { label: 'Чернетка', variant: 'warning' },
    published: { label: 'Опубліковано', variant: 'success' },
    archived: { label: 'Архівовано', variant: 'default' },
};

export default function PageStatusBadge({ status }) {
    const config = statusMap[status] || statusMap.draft;

    return (
        <Badge variant={config.variant}>
            {config.label}
        </Badge>
    );
}
