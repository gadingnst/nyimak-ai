import type { ButtonHTMLAttributes, ReactNode } from 'react';

import cn from '@/designs/utils/cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'error' | 'ghost' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  loading?: boolean;
  block?: boolean;
}

const variantClasses = {
  primary: 'btn-primary',
  error: 'btn-error',
  ghost: 'btn-ghost',
  outline: 'btn-outline'
};

const sizeClasses = {
  xs: 'btn-xs',
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg'
};

function Button(_props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    icon,
    loading = false,
    block = false,
    type = 'button',
    disabled,
    className,
    children,
    ...props
  } = _props;

  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      className={cn([
        'btn',
        variantClasses[variant],
        sizeClasses[size],
        block && 'btn-block',
        className
      ])}
    >
      {loading ? <span className="loading loading-spinner loading-sm" /> : icon}
      {children}
    </button>
  );
}

export default Button;
