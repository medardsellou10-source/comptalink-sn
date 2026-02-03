import React from 'react';

export const Button = ({ children, variant = 'primary', className = '', style = {}, ...props }) => {
    // variant: 'primary', 'secondary', 'accent'
    return (
        <button className={`btn btn-${variant} ${className}`} style={style} {...props}>
            {children}
        </button>
    );
};
