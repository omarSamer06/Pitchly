import { Loader2 } from 'lucide-react';

const LoadingButton = ({
  isLoading,
  children,
  className = '',
  style,
  type = 'button',
  disabled,
  ...props
}) => (
  <button
    type={type}
    disabled={isLoading || disabled}
    className={`inline-flex items-center justify-center gap-2 transition-opacity disabled:pointer-events-none disabled:opacity-70 ${className}`}
    style={style}
    {...props}
  >
    {isLoading ? <Loader2 size={16} className="animate-spin" /> : children}
  </button>
);

export default LoadingButton;
