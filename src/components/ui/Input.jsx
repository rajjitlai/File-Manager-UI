import React from 'react';
import { useTheme } from '../../contexts/ThemeContext.jsx';

const Input = ({
    type = 'text',
    placeholder,
    value,
    onChange,
    disabled = false,
    className = '',
    error = false,
    ...props
}) => {
    const { theme } = useTheme();
    
    const baseClasses = 'w-full px-4 py-3 border rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed';

    const stateClasses = error
        ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
        : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500';

    const themeClasses = theme === 'dark' 
        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 disabled:bg-gray-800 disabled:text-gray-500'
        : '';

    const classes = `${baseClasses} ${stateClasses} ${themeClasses} ${className}`;

    return (
        <input
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            disabled={disabled}
            className={classes}
            {...props}
        />
    );
};

export default Input;