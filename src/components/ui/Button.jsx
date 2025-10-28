import React from 'react';
import { useTheme } from '../../contexts/ThemeContext.jsx';

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    disabled = false,
    className = '',
    onClick,
    type = 'button',
    ...props
}) => {
    const { theme } = useTheme();
    
    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variantClasses = {
        primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500',
        secondary: 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500',
        danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
        outline: theme === 'dark' 
            ? 'border border-gray-600 bg-gray-700 text-gray-200 hover:bg-gray-600 focus:ring-primary-500'
            : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-primary-500',
        ghost: theme === 'dark' 
            ? 'text-gray-300 hover:text-white hover:bg-gray-700 focus:ring-primary-500'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:ring-primary-500'
    };

    const sizeClasses = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base'
    };

    const themeClasses = theme === 'dark' ? 'focus:ring-offset-gray-900' : '';

    const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${themeClasses} ${className}`;

    return (
        <button
            type={type}
            className={classes}
            disabled={disabled}
            onClick={onClick}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;