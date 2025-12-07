import React from 'react';
import { ArrowRight } from 'lucide-react';

const CTAButton = ({ text = 'Get Started', size = 'medium', onClick, className = '' }) => {
  const sizeClasses = {
    small: 'px-4 py-2 text-sm',
    medium: 'px-6 py-3 text-base',
    large: 'px-8 py-4 text-lg'
  };

  const handleClick = async () => {
    // TODO: Connect to the backend API when ready.
    // const response = await fetch('http://localhost:8000/api/landing/cta', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ action: 'cta_clicked', button_text: text })
    // });
    
    if (onClick) {
      onClick();
    } else {
      // Default action - navigate to signup/editor
      console.log('CTA clicked:', text);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`
        inline-flex items-center justify-center
        bg-gradient-to-r from-blue-500 to-coral-500
        text-white font-semibold rounded-xl
        hover:shadow-xl hover:scale-105
        transition-all duration-300
        group
        ${sizeClasses[size]}
        ${className}
      `}
    >
      <span>{text}</span>
      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
    </button>
  );
};

export default CTAButton;