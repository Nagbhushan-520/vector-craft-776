import React from 'react';
import { Palette, Layers, Download, Zap, Users, Shield } from 'lucide-react';

const FeatureHighlight = () => {
  const features = [
    {
      icon: Palette,
      title: 'Intuitive Design Tools',
      description: 'Professional vector editing with an interface so simple, anyone can create stunning designs.',
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      icon: Layers,
      title: 'Advanced Layer System',
      description: 'Organize complex designs with powerful layer management and non-destructive editing.',
      gradient: 'from-coral-500 to-coral-600'
    },
    {
      icon: Download,
      title: 'Print-Ready Exports',
      description: 'Export in multiple formats including SVG, PDF, and high-resolution raster files.',
      gradient: 'from-emerald-500 to-emerald-600'
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Cloud-powered rendering ensures smooth performance even with complex vector graphics.',
      gradient: 'from-blue-500 to-coral-500'
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Share projects, leave feedback, and collaborate in real-time with your design team.',
      gradient: 'from-coral-500 to-emerald-500'
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Your designs are protected with enterprise-grade security and automatic backups.',
      gradient: 'from-emerald-500 to-blue-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {features.map((feature, index) => {
        const IconComponent = feature.icon;
        return (
          <div
            key={index}
            className="bg-white/40 backdrop-blur-md rounded-2xl p-6 hover:bg-white/60 transition-all duration-300 hover:shadow-xl hover:scale-105 border border-white/20 group"
          >
            <div className="mb-4">
              <div className={`inline-flex p-3 bg-gradient-to-r ${feature.gradient} rounded-xl group-hover:scale-110 transition-transform duration-300`}>
                <IconComponent className="h-6 w-6 text-white" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              {feature.title}
            </h3>
            <p className="text-gray-600 leading-relaxed">
              {feature.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default FeatureHighlight;