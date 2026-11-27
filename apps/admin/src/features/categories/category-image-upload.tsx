import { useEffect, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@workspace/ui/components/button';
import { Field, FieldError, FieldLabel } from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import { imageAltSchema } from './category-form-schema';
import { imageSizeError, maxImageSize, type CategoryImageDraft } from './data';

export type CategoryImageUploadProps = {
  disabled: boolean;
  uploadPending: boolean;
  uploadError: string | null;
  onClearUploadError: () => void;
  onUpload: (draft: CategoryImageDraft, onSuccess: () => void) => void;
};

export function CategoryImageUpload({
  disabled,
  uploadPending,
  uploadError,
  onClearUploadError,
  onUpload,
}: CategoryImageUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [altError, setAltError] = useState<string | null>(null);
  const previewRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!file || !previewRef.current) return;
    const url = URL.createObjectURL(file);
    previewRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxSize: maxImageSize,
    multiple: false,
    noClick: true,
    noKeyboard: true,
    disabled,
    onDrop: (acceptedFiles, rejectedFiles) => {
      if (!acceptedFiles.length && !rejectedFiles.length) return;
      onClearUploadError();
      if (rejectedFiles.length) {
        const code = rejectedFiles[0]?.errors[0]?.code;
        setFileError(
          code === 'file-too-large'
            ? imageSizeError
            : code === 'too-many-files'
              ? 'Выберите одно изображение.'
              : 'Выберите изображение JPG, PNG или WebP.'
        );
        return;
      }
      const selected = acceptedFiles[0];
      if (selected?.size === 0) {
        setFileError('Выбранный файл пуст. Выберите другое изображение.');
        return;
      }
      if (selected) {
        setFileError(null);
        setFile(selected);
      }
    },
  });

  function handleUpload() {
    const description = imageAltSchema.safeParse(alt);
    setFileError(file ? null : 'Выберите изображение.');
    setAltError(
      description.success
        ? null
        : (description.error.issues[0]?.message ?? null)
    );
    if (!file || !description.success) return;

    onUpload({ file, alt: description.data }, () => {
      setFile(null);
      setAlt('');
    });
  }

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <Field>
        <FieldLabel htmlFor="image-file">Добавить изображение</FieldLabel>
        <div
          {...getRootProps({
            role: 'presentation',
            className: `flex min-h-36 flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-6 text-center transition-colors motion-reduce:transition-none ${
              isDragActive ? 'border-primary bg-muted' : 'border-border'
            }`,
          })}
        >
          <Input
            {...getInputProps({
              id: 'image-file',
              'aria-describedby': 'image-file-help image-file-selection',
            })}
          />
          {file ? (
            <img
              ref={previewRef}
              alt="Предварительный просмотр выбранного изображения"
              className="max-h-48 max-w-full rounded-md object-contain"
            />
          ) : (
            <UploadCloud
              className="size-5 text-muted-foreground"
              aria-hidden="true"
            />
          )}
          <p className="text-sm font-medium">Перетащите изображение сюда</p>
          <Button
            type="button"
            variant="outline"
            onClick={open}
            disabled={disabled}
            aria-invalid={!!fileError}
            aria-describedby={
              fileError ? 'image-file-help image-file-error' : 'image-file-help'
            }
          >
            Выбрать файл
          </Button>
          <p
            id="image-file-selection"
            role="status"
            className="max-w-full text-sm break-all text-muted-foreground"
          >
            {file?.name || 'Файл не выбран'}
          </p>
        </div>
        <p id="image-file-help" className="text-sm text-muted-foreground">
          JPG, PNG или WebP, до 10 Мб. Для загрузки выберите файл и укажите
          описание.
        </p>
        <FieldError id="image-file-error">{fileError}</FieldError>
      </Field>
      <Field data-invalid={!!altError}>
        <FieldLabel htmlFor="new-alt">
          Альтернативный текст изображения при загрузке{' '}
          <span aria-hidden="true">*</span>
        </FieldLabel>
        <Input
          id="new-alt"
          aria-required={file !== null}
          aria-invalid={!!altError}
          aria-describedby={altError ? 'new-alt-error' : undefined}
          readOnly={disabled}
          value={alt}
          maxLength={200}
          onChange={(event) => {
            setAlt(event.target.value);
            setAltError(null);
          }}
        />
        <FieldError id="new-alt-error">{altError}</FieldError>
      </Field>
      <FieldError>{uploadError}</FieldError>
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={handleUpload}
      >
        {uploadPending ? 'Загрузка…' : 'Добавить изображение'}
      </Button>
    </div>
  );
}
