"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

export interface PublisherFormData {
  name: string;
  address: string;
  website: string;
}

export const EMPTY_PUBLISHER_FORM: PublisherFormData = {
  name: "",
  address: "",
  website: "",
};

export interface PublisherFormProps {
  initial?: PublisherFormData;
  onSubmit: (data: PublisherFormData) => Promise<void>;
  onClose: () => void;
  isLoading: boolean;
}

function validatePublisherForm(
  form: PublisherFormData,
): Partial<PublisherFormData> {
  const errors: Partial<PublisherFormData> = {};

  if (!form.name.trim()) errors.name = "Name is required";
  else if (form.name.length > 255)
    errors.name = "Name must be 255 characters or less";

  if (form.website && !/^https?:\/\/.+/.test(form.website))
    errors.website = "Enter a valid URL (https://…)";

  return errors;
}

export function PublisherForm({
  initial,
  onSubmit,
  onClose,
  isLoading,
}: PublisherFormProps) {
  const [form, setForm] = useState<PublisherFormData>(
    initial ?? EMPTY_PUBLISHER_FORM,
  );
  const [errors, setErrors] = useState<Partial<PublisherFormData>>({});

  function setField(field: keyof PublisherFormData) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validatePublisherForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    await onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 px-4 pb-6">
      <FieldGroup>
        {/* Name */}
        <Field data-invalid={errors.name ? "true" : undefined}>
          <FieldLabel>
            Name <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            value={form.name}
            onChange={setField("name")}
            placeholder="e.g. O'Reilly Media"
            aria-invalid={!!errors.name}
            disabled={isLoading}
          />
          {errors.name && <FieldError>{errors.name}</FieldError>}
        </Field>

        {/* Address */}
        <Field>
          <FieldLabel>Address</FieldLabel>
          <Input
            value={form.address}
            onChange={setField("address")}
            placeholder="e.g. California, USA"
            disabled={isLoading}
          />
        </Field>

        {/* Website */}
        <Field data-invalid={errors.website ? "true" : undefined}>
          <FieldLabel>Website</FieldLabel>
          <Input
            value={form.website}
            onChange={setField("website")}
            placeholder="https://example.com"
            aria-invalid={!!errors.website}
            disabled={isLoading}
          />
          <FieldDescription>
            Must start with https:// or http://
          </FieldDescription>
          {errors.website && <FieldError>{errors.website}</FieldError>}
        </Field>
      </FieldGroup>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save
        </Button>
      </div>
    </form>
  );
}
