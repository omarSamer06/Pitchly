import { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform, animate, useMotionValueEvent } from 'framer-motion';

const formatDisplay = (value, format) => {
  if (format === 'currency') {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  }
  return String(Math.round(value));
};

const StatCard = ({
  icon: Icon,
  label,
  value = 0,
  format = 'number',
  trend,
  valueColor,
  index = 0,
}) => {
  const motionValue = useMotionValue(0);
  const display = useTransform(motionValue, (v) => formatDisplay(v, format));
  const [text, setText] = useState(formatDisplay(0, format));

  useMotionValueEvent(display, 'change', setText);

  useEffect(() => {
    const controls = animate(motionValue, Number(value) || 0, { duration: 0.85, ease: 'easeOut' });
    return () => controls.stop();
  }, [value, motionValue]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className="rounded-2xl p-5"
      style={{
        background: 'var(--bg-surface)',
        border: '0.5px solid var(--border)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      <div className="flex items-center gap-2">
        <Icon size={18} style={{ color: 'var(--text-label)' }} />
        <span className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
          {label}
        </span>
      </div>
      <p
        className="mt-3 text-3xl font-medium"
        style={{ color: valueColor || 'var(--text-primary)' }}
      >
        {text}
      </p>
      {trend != null && trend !== '' && (
        <p
          className="mt-2 text-xs"
          style={{ color: trend.startsWith('-') ? 'var(--danger)' : 'var(--success)' }}
        >
          {trend}
        </p>
      )}
    </motion.div>
  );
};

export default StatCard;