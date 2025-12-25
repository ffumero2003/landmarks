import React from 'react';
import OnboardingScreen from '@/components/OnboardingScreen';

export default function Step3() {
  return (
    <OnboardingScreen
      imageSource={require('@/assets/onboarding/onboarding3.png')}
      title="Capture the Moment"
      description="Save your favorite spots and share your journey with friends."
      nextRoute="/(tabs)"
      buttonText="Get Started"
    />
  );
}

