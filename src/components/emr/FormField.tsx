import React from 'react';
import { AlertCircle } from 'lucide-react';

interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  hint?: string;
}

export function FormField({ label, required = true, error, children, hint }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1">
          <AlertCircle size={12} />
          {error}
        </p>
      )}
    </div>
  );
}

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  error?: boolean;
  disabled?: boolean;
}

export function TextInput({ value, onChange, placeholder, type = 'text', error, disabled }: TextInputProps) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full px-3.5 py-2.5 border rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
        error
          ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500 bg-red-50/50'
          : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500 bg-white'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    />
  );
}

interface TextAreaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  error?: boolean;
}

export function TextArea({ value, onChange, placeholder, rows = 3, error }: TextAreaProps) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`w-full px-3.5 py-2.5 border rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2 resize-none ${
        error
          ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500 bg-red-50/50'
          : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500 bg-white'
      }`}
    />
  );
}

interface SelectInputProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  error?: boolean;
  disabled?: boolean;
}

export function SelectInput({
  value,
  onChange,
  options,
  placeholder,
  error,
  disabled,
}: SelectInputProps) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      className={`w-full px-3.5 py-2.5 border rounded-lg text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
        error
          ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500 bg-red-50/50'
          : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500 bg-white'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
export function SectionHeader({ title, description, icon }: { title: string; description?: string; icon?: React.ReactNode }) {
  return (
    <div className="mb-5 pb-3 border-b border-slate-100">
      <div className="flex items-center gap-2">
        {icon && <span className="text-blue-600">{icon}</span>}
        <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
      </div>
      {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
    </div>
  );
}
