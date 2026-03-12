"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import type { Author, Publisher } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

export interface BookFormData {
  title: string;
  isbn: string;
  published_year: string;
  description: string;
  author_id: string;
  publisher_id: string;
}

export const EMPTY_BOOK_FORM: BookFormData = {
  title: "",
  isbn: "",
  published_year: "",
  description: "",
  author_id: "",
  publisher_id: "",
};

export interface BookFormProps {
  initial?: BookFormData;
  onSubmit: (data: BookFormData) => Promise<void>;
  onClose: () => void;
  isLoading: boolean;
  authors: Author[];
  publishers: Publisher[];
}

function validateBookForm(form: BookFormData): Partial<BookFormData> {
  const errors: Partial<BookFormData> = {};
  const currentYear = new Date().getFullYear();

  if (!form.title.trim()) errors.title = "Title is required";
  else if (form.title.length > 255)
    errors.title = "Title must be 255 characters or less";

  if (form.isbn && form.isbn.length > 20)
    errors.isbn = "ISBN must be 20 characters or less";

  if (form.published_year) {
    const y = parseInt(form.published_year);
    if (isNaN(y) || y < 1000)
      errors.published_year = "Enter a valid year (e.g. 2008)";
    else if (y > currentYear)
      errors.published_year = `Year cannot exceed ${currentYear}`;
  }

  if (!form.author_id) errors.author_id = "Author is required";
  if (!form.publisher_id) errors.publisher_id = "Publisher is required";

  return errors;
}

export function BookForm({
  initial,
  onSubmit,
  onClose,
  isLoading,
  authors,
  publishers,
}: BookFormProps) {
  const [form, setForm] = useState<BookFormData>(initial ?? EMPTY_BOOK_FORM);
  const [errors, setErrors] = useState<Partial<BookFormData>>({});

  function setField(field: keyof BookFormData) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validateBookForm(form);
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
        {/* Title */}
        <Field data-invalid={errors.title ? "true" : undefined}>
          <FieldLabel>
            Title <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            value={form.title}
            onChange={setField("title")}
            placeholder="e.g. Clean Code"
            aria-invalid={!!errors.title}
            disabled={isLoading}
          />
          {errors.title && <FieldError>{errors.title}</FieldError>}
        </Field>

        {/* ISBN + Year */}
        <div className="grid grid-cols-2 gap-4">
          <Field data-invalid={errors.isbn ? "true" : undefined}>
            <FieldLabel>ISBN</FieldLabel>
            <Input
              value={form.isbn}
              onChange={setField("isbn")}
              placeholder="978-0000000000"
              aria-invalid={!!errors.isbn}
              disabled={isLoading}
            />
            {errors.isbn && <FieldError>{errors.isbn}</FieldError>}
          </Field>

          <Field data-invalid={errors.published_year ? "true" : undefined}>
            <FieldLabel>Year</FieldLabel>
            <Input
              type="number"
              value={form.published_year}
              onChange={setField("published_year")}
              placeholder="e.g. 2008"
              min={1000}
              max={new Date().getFullYear()}
              aria-invalid={!!errors.published_year}
              disabled={isLoading}
            />
            {errors.published_year && (
              <FieldError>{errors.published_year}</FieldError>
            )}
          </Field>
        </div>

        {/* Author */}
        <Field data-invalid={errors.author_id ? "true" : undefined}>
          <FieldLabel>
            Author <span className="text-destructive">*</span>
          </FieldLabel>
          <Select
            value={form.author_id}
            onValueChange={(v) =>
              setForm((prev) => ({ ...prev, author_id: v }))
            }
            disabled={isLoading}
          >
            <SelectTrigger aria-invalid={!!errors.author_id}>
              <SelectValue placeholder="— Select author —" />
            </SelectTrigger>
            <SelectContent>
              {authors.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.author_id && <FieldError>{errors.author_id}</FieldError>}
        </Field>

        {/* Publisher */}
        <Field data-invalid={errors.publisher_id ? "true" : undefined}>
          <FieldLabel>
            Publisher <span className="text-destructive">*</span>
          </FieldLabel>
          <Select
            value={form.publisher_id}
            onValueChange={(v) =>
              setForm((prev) => ({ ...prev, publisher_id: v }))
            }
            disabled={isLoading}
          >
            <SelectTrigger aria-invalid={!!errors.publisher_id}>
              <SelectValue placeholder="— Select publisher —" />
            </SelectTrigger>
            <SelectContent>
              {publishers.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.publisher_id && (
            <FieldError>{errors.publisher_id}</FieldError>
          )}
        </Field>

        {/* Description */}
        <Field>
          <FieldLabel>Description</FieldLabel>
          <Textarea
            value={form.description}
            onChange={setField("description")}
            rows={3}
            placeholder="Short description…"
            disabled={isLoading}
            className="resize-none"
          />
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
