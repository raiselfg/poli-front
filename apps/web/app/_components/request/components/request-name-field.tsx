import { useController } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import {
  requestFieldClassName,
  requestInputClassName,
} from './request-field-styles';
import type { RequestFormMethods } from './request-form-resolver';

export function RequestNameField({
  control,
}: Pick<RequestFormMethods, 'control'>) {
  const {
    field: name,
    fieldState: { error },
  } = useController({ control, name: 'name' });

  return (
    <Field className={requestFieldClassName}>
      <FieldLabel htmlFor="name">Ваше имя *</FieldLabel>
      <Input
        id="name"
        autoComplete="name"
        required
        aria-invalid={error !== undefined}
        aria-describedby={error !== undefined ? 'name-error' : undefined}
        className={requestInputClassName}
        placeholder="Введите имя"
        {...name}
      />
      <FieldError
        id="name-error"
        className="text-field-error"
        errors={[error]}
      />
    </Field>
  );
}
