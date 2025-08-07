import React from 'react';

interface FormFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  required = false,
  children,
  className = ''
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="text-sm text-red-600 flex items-center">
          <i className="fas fa-exclamation-circle mr-1"></i>
          {error}
        </p>
      )}
    </div>
  );
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: string;
  iconPosition?: 'left' | 'right';
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  iconPosition = 'left',
  className = '',
  required,
  ...props
}) => {
  const baseClasses = 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent transition-all duration-200';
  const iconClasses = icon ? (iconPosition === 'left' ? 'pl-11' : 'pr-11') : '';
  const errorClasses = error ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : '';

  const inputElement = (
    <div className="relative">
      {icon && iconPosition === 'left' && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <i className={`${icon} text-gray-400`}></i>
        </div>
      )}
      <input
        className={`${baseClasses} ${iconClasses} ${errorClasses} ${className}`}
        required={required}
        {...props}
      />
      {icon && iconPosition === 'right' && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <i className={`${icon} text-gray-400`}></i>
        </div>
      )}
    </div>
  );

  if (label || error) {
    return (
      <FormField label={label} error={error} required={required}>
        {inputElement}
      </FormField>
    );
  }

  return inputElement;
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string | number; label: string; disabled?: boolean }[];
  placeholder?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
  placeholder,
  className = '',
  required,
  ...props
}) => {
  const baseClasses = 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent transition-all duration-200 bg-white';
  const errorClasses = error ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : '';

  const selectElement = (
    <select
      className={`${baseClasses} ${errorClasses} ${className}`}
      required={required}
      {...props}
    >
      {placeholder && (
        <option key="placeholder" value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((option, index) => (
        <option
          key={`option-${index}-${option.value || 'empty'}-${option.label}`}
          value={option.value}
          disabled={option.disabled}
        >
          {option.label}
        </option>
      ))}
    </select>
  );

  if (label || error) {
    return (
      <FormField label={label} error={error} required={required}>
        {selectElement}
      </FormField>
    );
  }

  return selectElement;
};

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({
  label,
  error,
  className = '',
  required,
  ...props
}) => {
  const baseClasses = 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent transition-all duration-200 resize-vertical';
  const errorClasses = error ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : '';

  const textAreaElement = (
    <textarea
      className={`${baseClasses} ${errorClasses} ${className}`}
      required={required}
      {...props}
    />
  );

  if (label || error) {
    return (
      <FormField label={label} error={error} required={required}>
        {textAreaElement}
      </FormField>
    );
  }

  return textAreaElement;
};

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  description?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  label,
  description,
  className = '',
  ...props
}) => {
  return (
    <div className="flex items-start">
      <div className="flex items-center h-5">
        <input
          type="checkbox"
          className={`h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300 rounded ${className}`}
          {...props}
        />
      </div>
      <div className="ml-3 text-sm">
        <label className="font-medium text-gray-700 cursor-pointer">
          {label}
        </label>
        {description && (
          <p className="text-gray-500">{description}</p>
        )}
      </div>
    </div>
  );
};

interface RadioGroupProps {
  name: string;
  options: { value: string; label: string; description?: string }[];
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  error?: string;
  required?: boolean;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  options,
  value,
  onChange,
  label,
  error,
  required = false
}) => {
  const radioElements = (
    <div className="space-y-3">
      {options.map((option) => (
        <div key={option.value} className="flex items-start">
          <div className="flex items-center h-5">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={(e) => onChange?.(e.target.value)}
              className="h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300"
            />
          </div>
          <div className="ml-3 text-sm">
            <label className="font-medium text-gray-700 cursor-pointer">
              {option.label}
            </label>
            {option.description && (
              <p className="text-gray-500">{option.description}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  if (label || error) {
    return (
      <FormField label={label} error={error} required={required}>
        {radioElements}
      </FormField>
    );
  }

  return radioElements;
}; 