import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function TextField({
  label,
  name,
  error,
  ...props
}: React.ComponentProps<"input"> & {
  label: string;
  name: string;
  error?: string;
}) {
  const messageId = error ? `${name}-error` : undefined;

  return (
    <div className="grid gap-2.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        className="h-11"
        aria-invalid={error ? true : undefined}
        aria-describedby={messageId}
        {...props}
      />
      {error ? (
        <p id={messageId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
