import { useState } from 'react';
import { Package } from 'lucide-react';
import { getProductInitials, getProductColor } from '../../utils/productAvatar';

const ProductThumbnail = ({ src, name, size = 'md', variant = 'light' }) => {
  const [failed, setFailed] = useState(false);

  const sizeClasses = {
    sm: 'w-10 h-10 text-xs',
    md: 'w-16 h-16 text-sm',
    lg: 'w-full h-full text-2xl',
  };

  const variants = {
    light: {
      fallback: 'bg-gray-100 border-gray-200',
      icon: 'text-gray-400',
      img: 'border-gray-200',
      initials: 'text-gray-600 bg-gray-100',
    },
    dark: {
      fallback: '',
      icon: 'text-gray-500',
      img: 'border-transparent',
      initials: 'text-white font-bold',
    },
  };

  const sizeClass = sizeClasses[size] || sizeClasses.md;
  const theme = variants[variant] || variants.light;
  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 36 : 24;
  const gradient = getProductColor(name);
  const initials = getProductInitials(name);

  if (!src || failed) {
    if (variant === 'dark' && name) {
      return (
        <div className={`${sizeClass} flex items-center justify-center bg-gradient-to-br ${gradient} ${theme.initials}`}>
          {initials}
        </div>
      );
    }

    return (
      <div className={`${sizeClass} flex items-center justify-center shrink-0 ${theme.fallback} ${size !== 'lg' ? 'rounded-lg border' : ''}`}>
        <Package size={iconSize} className={theme.icon} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      className={`${sizeClass.split(' ').slice(0, 2).join(' ')} object-cover shrink-0 ${size !== 'lg' ? `rounded-lg border ${theme.img}` : ''}`}
      onError={() => setFailed(true)}
    />
  );
};

export default ProductThumbnail;
