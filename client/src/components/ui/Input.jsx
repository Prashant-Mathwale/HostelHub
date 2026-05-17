import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, error, className = '', as: Tag = 'input', children, ...props },
  ref
) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && <label className="block text-sm font-medium text-slate-700">{label}</label>}
      <Tag
        ref={ref}
        className={`input-field ${Tag === 'select' || Tag === 'textarea' ? 'bg-white' : ''} ${
          error ? '!border-red-400 focus:!ring-red-200' : ''
        }`}
        {...props}
      >
        {children}
      </Tag>
      {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
});

export default Input;
