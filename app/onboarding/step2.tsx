import React from 'react';
import OnboardingScreen from '@/components/OnboardingScreen';

export default function Step2() {
  return (
    <OnboardingScreen
      imageSource={require('@/assets/onboarding/onboarding2.png')}
      title="Plan Your Adventure"
      description="Find the perfect trails and create your itinerary with ease."
      nextRoute="/onboarding/step3"
    />
  );
}

