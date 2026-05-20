import { Loader2 } from 'lucide-react';
import { btnPrimary } from '@/utils/buttonClasses';

const LoadingButton = ({
  isLoading,
  children,
  className = '',
  style,
  variant = 'primary',
  type = 'button',
  disabled,
  ...props
}) => {
  const variantClass =
    variant === 'secondary' ? 'btn-secondary' : variant === 'danger' ? 'btn-danger' : btnPrimary;

  return (
    <button
      type={type}
      disabled={isLoading || disabled}
      className={`${variantClass} ${className}`.trim()}
      style={style}
      {...props}
    >
      {isLoading ? <Loader2 size={16} className="animate-spin" /> : children}
    </button>
  );
};

export default LoadingButton;
