import { useState, useRef, useCallback } from 'react';
import { Upload, X, File, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useUploadMedia } from '@/hooks/useMedia';
import Button from '@/components/ui/Button';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
const ALLOWED_DOC_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

function getDefaultAcceptedTypes(accept) {
    if (accept) return accept.split(',').map((t) => t.trim());
    return [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES, ...ALLOWED_DOC_TYPES];
}

function isImage(file) {
    return ALLOWED_IMAGE_TYPES.includes(file.type);
}

function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaUploader({ onUpload, multiple = false, accept }) {
    const [dragActive, setDragActive] = useState(false);
    const [files, setFiles] = useState([]);
    const [previews, setPreviews] = useState({});
    const [errors, setErrors] = useState([]);
    const [uploadProgress, setUploadProgress] = useState(null);
    const inputRef = useRef(null);
    const uploadMedia = useUploadMedia();

    const acceptedTypes = getDefaultAcceptedTypes(accept);

    const validateFile = useCallback(
        (file) => {
            const errs = [];
            if (file.size > MAX_FILE_SIZE) {
                errs.push(`${file.name}: розмір файлу перевищує ${formatSize(MAX_FILE_SIZE)}`);
            }
            if (acceptedTypes.length > 0 && !acceptedTypes.some((t) => file.type.match(t.replace('*', '.*')))) {
                errs.push(`${file.name}: непідтримуваний тип файлу`);
            }
            return errs;
        },
        [acceptedTypes]
    );

    const addFiles = useCallback(
        (newFiles) => {
            const fileList = Array.from(newFiles);
            const allErrors = [];
            const validFiles = [];

            fileList.forEach((file) => {
                const fileErrors = validateFile(file);
                if (fileErrors.length > 0) {
                    allErrors.push(...fileErrors);
                } else {
                    validFiles.push(file);

                    if (isImage(file)) {
                        const reader = new FileReader();
                        reader.onload = (e) => {
                            setPreviews((prev) => ({
                                ...prev,
                                [file.name + file.size]: e.target.result,
                            }));
                        };
                        reader.readAsDataURL(file);
                    }
                }
            });

            setErrors(allErrors);
            if (multiple) {
                setFiles((prev) => [...prev, ...validFiles]);
            } else {
                setFiles(validFiles.slice(0, 1));
            }
        },
        [multiple, validateFile]
    );

    const removeFile = (index) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            addFiles(e.dataTransfer.files);
        }
    };

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            addFiles(e.target.files);
        }
    };

    const handleUpload = async () => {
        if (files.length === 0) return;

        setUploadProgress(0);
        try {
            const result = await uploadMedia.mutateAsync(multiple ? files : files[0]);
            setUploadProgress(100);
            setFiles([]);
            setPreviews({});
            setErrors([]);
            if (onUpload) {
                onUpload(result);
            }
        } catch (error) {
            setErrors([error.message || 'Помилка завантаження файлу']);
        } finally {
            setTimeout(() => setUploadProgress(null), 1000);
        }
    };

    return (
        <div className="space-y-4">
            <div
                className={cn(
                    'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors',
                    dragActive
                        ? 'border-blue-400 bg-blue-50'
                        : 'border-gray-300 bg-gray-50 hover:border-gray-400',
                    'cursor-pointer'
                )}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
            >
                <Upload className="mb-3 h-10 w-10 text-gray-400" />
                <p className="text-sm font-medium text-gray-700">
                    Перетягніть файли сюди або натисніть для вибору
                </p>
                <p className="mt-1 text-xs text-gray-500">
                    Максимальний розмір: {formatSize(MAX_FILE_SIZE)}
                </p>
                <input
                    ref={inputRef}
                    type="file"
                    className="hidden"
                    multiple={multiple}
                    accept={accept}
                    onChange={handleFileInput}
                />
            </div>

            {errors.length > 0 && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                    {errors.map((err, i) => (
                        <p key={i} className="text-sm text-red-600">{err}</p>
                    ))}
                </div>
            )}

            {files.length > 0 && (
                <div className="space-y-2">
                    {files.map((file, index) => {
                        const previewKey = file.name + file.size;
                        const preview = previews[previewKey];

                        return (
                            <div
                                key={index}
                                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3"
                            >
                                {preview ? (
                                    <img
                                        src={preview}
                                        alt={file.name}
                                        className="h-12 w-12 rounded object-cover"
                                    />
                                ) : (
                                    <div className="flex h-12 w-12 items-center justify-center rounded bg-gray-100">
                                        {isImage(file) ? (
                                            <ImageIcon className="h-6 w-6 text-gray-400" />
                                        ) : (
                                            <File className="h-6 w-6 text-gray-400" />
                                        )}
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <p className="truncate text-sm font-medium text-gray-700">
                                        {file.name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {formatSize(file.size)}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeFile(index);
                                    }}
                                    className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        );
                    })}

                    {uploadProgress !== null && (
                        <div className="w-full">
                            <div className="flex items-center justify-between text-xs text-gray-600">
                                <span>Завантаження...</span>
                                <span>{uploadProgress}%</span>
                            </div>
                            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                                <div
                                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    <Button
                        onClick={handleUpload}
                        isLoading={uploadMedia.isPending}
                        disabled={files.length === 0}
                        className="w-full"
                    >
                        Завантажити {files.length > 1 ? `(${files.length} файлів)` : ''}
                    </Button>
                </div>
            )}
        </div>
    );
}
