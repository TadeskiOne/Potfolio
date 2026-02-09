import { cn } from '@/utils/cn';

export default function Skeleton({ className, width, height }) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-lg bg-gray-200',
                className
            )}
            style={{
                width: width ? (typeof width === 'number' ? `${width}px` : width) : undefined,
                height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
            }}
        />
    );
}
