import { Label } from "@/components/ui/label";

export function SelectField({
  label,
  name,
  error,
  children,
  ...props
}: React.ComponentProps<"select"> & {
  label: string;
  name: string;
  error?: string;
}) {
  const messageId = error ? `${name}-error` : undefined;

  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <select
        id={name}
        name={name}
        className="select-control"
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p id={messageId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
