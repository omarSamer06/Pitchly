import { cn } from '@/lib/utils';

const variantStyles = {
  text: 'h-3 w-full',
  card: 'h-28 w-full',
  stat: 'h-20 w-full',
  avatar: 'h-9 w-9 shrink-0 rounded-full',
};

const Skeleton = ({ variant = 'text', className, style, ...props }) => (
  <div
    className={cn('animate-pulse rounded-lg', variantStyles[variant], className)}
    style={{ background: 'var(--bg-subtle)', ...style }}
    {...props}
  />
);

export default Skeleton;
