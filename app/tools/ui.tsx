"use client";

import { useState, type ReactNode, type Ref } from "react";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number | "any";
}) {
  return (
    <Field label={label}>
      <input type="number" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  );
}

export function Select<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly (readonly [T, string])[];
}) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Check({
  label,
  checked,
  onChange,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  code = true,
  wrap = false,
  ref,
}: {
  label: string;
  value: string;
  /** Leave out for a read-only result. */
  onChange?: (value: string) => void;
  placeholder?: string;
  code?: boolean;
  wrap?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}) {
  return (
    <Field label={label}>
      <textarea
        ref={ref}
        className={code ? (wrap ? "mono wrapped" : "mono") : undefined}
        value={value}
        readOnly={!onChange}
        placeholder={placeholder}
        spellCheck={false}
        onChange={onChange && ((e) => onChange(e.target.value))}
      />
    </Field>
  );
}

/** A large file picker that also accepts dropped files. */
export function DropZone({
  label,
  hint,
  accept,
  multiple = false,
  onFiles,
}: {
  label: string;
  hint: string;
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const [over, setOver] = useState(false);
  return (
    <label
      className={`drop${over ? " over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <b>{label}</b>
      <span>{hint}</span>
      <input
        type="file"
        multiple={multiple}
        accept={accept}
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
    </label>
  );
}

/** Offers a file made in the browser as a download. */
export function saveFile(data: BlobPart, name: string, type = "text/plain;charset=utf-8") {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([data], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function Notes({ items, tone = "warn" }: { items: string[]; tone?: "warn" | "ok" }) {
  if (!items.length) return null;
  return (
    <ul className={`notes ${tone}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
