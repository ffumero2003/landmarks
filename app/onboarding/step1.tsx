import React from 'react';
import OnboardingScreen from '@/components/OnboardingScreen';

export default function Step1() {
  return (
    <OnboardingScreen
      imageSource={require('@/assets/onboarding/onboarding1.png')}
      title="Explore Nature"
      description="Discover breathtaking views and hidden gems in national parks."
      nextRoute="/onboarding/step2"
    />
  );
}

