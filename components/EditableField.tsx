import React from 'react';

interface EditableFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string | number;
  onChange: (value: string) => void;
  tagName?: string;
  className?: string;
}

export const EditableField: React.FC<EditableFieldProps> = ({ 
  value, 
  onChange, 
  tagName = 'div', 
  className = '',
  ...props 
}) => {
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      className={`outline-none border-b border-transparent hover:border-dashed hover:border-gray-400 focus:border-blue-500 transition-colors empty:before:content-[attr(placeholder)] empty:before:text-gray-400 cursor-text ${className}`}
      onBlur={(e) => onChange(e.currentTarget.textContent || '')}
      {...props}
    >
      {value}
    </div>
  );
};