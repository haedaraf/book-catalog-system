import { Label } from "@/components/ui/label";
import { Input as ShadInput } from "@/components/ui/input";
import { Textarea as ShadTextarea } from "@/components/ui/textarea";
import {
  Select as ShadSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}

export default function FormField({ label, error, required, children, hint }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label className={cn(error && "text-destructive")}>
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {hint && !error && <p className="text-[0.75rem] text-muted-foreground">{hint}</p>}
      {error && <p className="text-[0.75rem] text-destructive">{error}</p>}
    </div>
  );
}

export function Input({
  error,
  className,
  ...props
}: React.ComponentProps<"input"> & { error?: string }) {
  return (
    <ShadInput
      aria-invalid={!!error}
      className={className}
      {...props}
    />
  );
}

export function Textarea({
  error,
  className,
  ...props
}: React.ComponentProps<"textarea"> & { error?: string }) {
  return (
    <ShadTextarea
      aria-invalid={!!error}
      className={cn("resize-none", className)}
      {...props}
    />
  );
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  children: React.ReactNode;
}

export function Select({ value, onChange, error, placeholder, children }: SelectProps) {
  return (
    <ShadSelect value={value} onValueChange={onChange}>
      <SelectTrigger aria-invalid={!!error} className={cn(error && "border-destructive focus:ring-destructive/20")}>
        <SelectValue placeholder={placeholder ?? "— Select —"} />
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </ShadSelect>
  );
}

export { SelectItem };
