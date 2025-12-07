import React from 'react';
import CTAButton from './CTAButton';
import { Play, Star } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="pt-20 px-6 py-24 text-center relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-100/50 via-coral-100/30 to-emerald-100/50"></div>
      <div className="absolute top-20 left-10 w-20 h-20 bg-blue-200/30 rounded-full blur-xl"></div>
      <div className="absolute bottom-20 right-10 w-32 h-32 bg-coral-200/30 rounded-full blur-xl"></div>
      <div className="absolute top-40 right-20 w-16 h-16 bg-emerald-200/30 rounded-full blur-xl"></div>
      
      <div className="max-w-5xl mx-auto relative z-10">
        {/* Hero Badge */}
        <div className="inline-flex items-center px-4 py-2 bg-white/40 backdrop-blur-md rounded-full text-sm font-medium text-gray-700 mb-6 border border-white/30">
          <Star className="h-4 w-4 text-yellow-500 mr-2" />
          Trusted by 10,000+ Designers
        </div>
        
        {/* Main Headline */}
        <h1 className="text-5xl md:text-7xl font-bold mb-6">
          <span className="bg-gradient-to-r from-blue-600 via-coral-500 to-emerald-600 bg-clip-text text-transparent">
            Vector Prints
          </span>
          <br />
          <span className="text-gray-800">Made Simple</span>
        </h1>
        
        {/* Subheadline */}
        <p className="text-xl md:text-2xl text-gray-700 mb-8 max-w-3xl mx-auto leading-relaxed">
          Create stunning vector graphics with professional-grade tools. From concept to print-ready files in minutes.
        </p>
        
        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <CTAButton text="Start Creating Free" size="large" />
          <button className="inline-flex items-center px-6 py-3 text-lg font-medium text-gray-700 hover:text-blue-600 transition-colors group">
            <Play className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
            Watch Demo
          </button>
        </div>
        
        {/* Hero Image/Preview */}
        <div className="relative max-w-4xl mx-auto">
          <div className="bg-white/40 backdrop-blur-md rounded-2xl p-8 border border-white/30 shadow-xl">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg h-24 flex items-center justify-center">
                <div className="w-8 h-8 bg-white/30 rounded-full"></div>
              </div>
              <div className="bg-gradient-to-br from-coral-400 to-coral-600 rounded-lg h-24 flex items-center justify-center">
                <div className="w-6 h-6 bg-white/30 rounded-sm transform rotate-45"></div>
              </div>
              <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg h-24 flex items-center justify-center">
                <div className="w-8 h-2 bg-white/30 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;