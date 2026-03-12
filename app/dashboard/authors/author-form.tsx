"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

export interface AuthorFormData {
  name: string;
  bio: string;
  birth_date: string;
}

export const EMPTY_AUTHOR_FORM: AuthorFormData = {
  name: "",
  bio: "",
  birth_date: "",
};

export interface AuthorFormProps {
  initial?: AuthorFormData;
  onSubmit: (data: AuthorFormData) => Promise<void>;
  onClose: () => void;
  isLoading: boolean;
}

function validateAuthorForm(form: AuthorFormData): Partial<AuthorFormData> {
  const errors: Partial<AuthorFormData> = {};

  if (!form.name.trim()) errors.name = "Name is required";
  else if (form.name.length > 255)
    errors.name = "Name must be 255 characters or less";

  if (form.birth_date) {
    const d = new Date(form.birth_date);
    if (isNaN(d.getTime())) errors.birth_date = "Invalid date";
    else if (d >= new Date())
      errors.birth_date = "Birth date must be in the past";
  }

  return errors;
}

export function AuthorForm({
  initial,
  onSubmit,
  onClose,
  isLoading,
}: AuthorFormProps) {
  const [form, setForm] = useState<AuthorFormData>(
    initial ?? EMPTY_AUTHOR_FORM,
  );
  const [errors, setErrors] = useState<Partial<AuthorFormData>>({});

  function setField(field: keyof AuthorFormData) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validateAuthorForm(form);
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
            placeholder="e.g. Robert C. Martin"
            aria-invalid={!!errors.name}
            disabled={isLoading}
          />
          {errors.name && <FieldError>{errors.name}</FieldError>}
        </Field>

        {/* Bio */}
        <Field>
          <FieldLabel>Bio</FieldLabel>
          <Textarea
            value={form.bio}
            onChange={setField("bio")}
            rows={3}
            placeholder="Short biography…"
            disabled={isLoading}
            className="resize-none"
          />
        </Field>

        {/* Birth Date */}
        <Field data-invalid={errors.birth_date ? "true" : undefined}>
          <FieldLabel>Birth Date</FieldLabel>
          <Input
            type="date"
            value={form.birth_date}
            onChange={setField("birth_date")}
            aria-invalid={!!errors.birth_date}
            disabled={isLoading}
          />
          {errors.birth_date && <FieldError>{errors.birth_date}</FieldError>}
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
