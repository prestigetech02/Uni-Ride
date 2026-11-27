import { forwardRef, useId } from "react";
import { cn } from "./cn";

const control =
  "w-full rounded-md border bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 " +
  "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary " +
  "disabled:bg-surface disabled:text-ink-soft";

function Field({ id, label, error, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id, error, hint) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

// Works with react-hook-form: <Input label="Email" error={errors.email?.message} {...register("email")} />
export const Input = forwardRef(function Input(
  { label, error, hint, id, className, ...props },
  ref
) {
  const auto = useId();
  const fieldId = id || auto;
  return (
    <Field id={fieldId} label={label} error={error} hint={hint}>
      <input
        ref={ref}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        className={cn(control, error ? "border-danger" : "border-line", className)}
        {...props}
      />
    </Field>
  );
});

export const Select = forwardRef(function Select(
  { label, error, hint, id, className, children, ...props },
  ref
) {
  const auto = useId();
  const fieldId = id || auto;
  return (
    <Field id={fieldId} label={label} error={error} hint={hint}>
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        className={cn(control, error ? "border-danger" : "border-line", className)}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, id, className, rows = 4, ...props },
  ref
) {
  const auto = useId();
  const fieldId = id || auto;
  return (
    <Field id={fieldId} label={label} error={error} hint={hint}>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        className={cn(control, error ? "border-danger" : "border-line", className)}
        {...props}
      />
    </Field>
  );
});
