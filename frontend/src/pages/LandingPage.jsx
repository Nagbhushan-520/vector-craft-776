import React from 'react';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import FeatureHighlight from '../components/FeatureHighlight';
import CTAButton from '../components/CTAButton';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-coral-50 to-mint-50">
      <Header />
      <main>
        <HeroSection />
        
        {/* Feature Highlights Section */}
        <section className="px-6 py-16">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
              Why Choose VectorPrints?
            </h2>
            <FeatureHighlight />
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="px-6 py-20 text-center bg-white/30 backdrop-blur-md mx-6 rounded-2xl mb-20">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Start Creating Beautiful Vector Prints Today
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Join thousands of designers who trust VectorPrints for their creative projects.
            </p>
            <CTAButton text="Get Started Now" size="large" />
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;