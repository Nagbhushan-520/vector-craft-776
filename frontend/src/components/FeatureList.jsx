import React from 'react';
import { Layout, Edit3, Download, Layers, Sparkles, Users } from 'lucide-react';

const FeatureList = () => {
  const features = [
    {
      icon: Layout,
      title: 'Premium Templates',
      description: 'Choose from hundreds of professionally designed templates for any project or industry.'
    },
    {
      icon: Edit3,
      title: 'Intuitive Design Editor',
      description: 'Powerful yet easy-to-use editor with drag-and-drop functionality and real-time preview.'
    },
    {
      icon: Download,
      title: 'Vector Outputs',
      description: 'Export your designs in high-quality vector formats including SVG, PDF, and more.'
    },
    {
      icon: Layers,
      title: 'Advanced Layers',
      description: 'Organize your designs with sophisticated layer management and grouping tools.'
    },
    {
      icon: Sparkles,
      title: 'AI-Powered Tools',
      description: 'Leverage AI to enhance your designs with smart suggestions and automated features.'
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Work together with your team in real-time with commenting and sharing features.'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {features.map((feature, index) => {
        const IconComponent = feature.icon;
        return (
          <div
            key={index}
            className="bg-white/40 backdrop-blur-md rounded-2xl p-6 hover:bg-white/60 transition-all duration-300 hover:shadow-lg border border-white/20"
          >
            <div className="mb-4">
              <div className="inline-flex p-3 bg-gradient-to-r from-purple-500 to-orange-500 rounded-xl">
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

export default FeatureList;