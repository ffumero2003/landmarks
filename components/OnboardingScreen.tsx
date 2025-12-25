import React from 'react';
import { StyleSheet, Image, View, ImageSourcePropType } from 'react-native';
import { Button } from '@rneui/themed';
import { ThemedText } from '@/components/themed-text';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SafeAreaView } from 'react-native-safe-area-context';

interface OnboardingScreenProps {
  imageSource: ImageSourcePropType;
  title: string;
  description: string;
  nextRoute: string;
  buttonText?: string;
}

export default function OnboardingScreen({ 
  imageSource, 
  title, 
  description, 
  nextRoute,
  buttonText = "Next"
}: OnboardingScreenProps) {
  const router = useRouter();
  const colorScheme = useColorScheme();

  const handleNext = () => {
    if (nextRoute === '/(tabs)') {
        router.replace(nextRoute);
    } else {
        router.push(nextRoute as any);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={imageSource} style={styles.image} resizeMode="cover" />
      
      {/* Optional Overlay to ensure text legibility */}
      <View style={styles.overlay} />

      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <View style={styles.contentContainer}>
          <ThemedText type="title" style={styles.title}>{title}</ThemedText>
          <ThemedText style={styles.description}>{description}</ThemedText>
          <Button 
              title={buttonText} 
              onPress={handleNext} 
              buttonStyle={{ backgroundColor: Colors[colorScheme ?? 'light'].tint, borderRadius: 10, height: 50 }}
              titleStyle={{ fontSize: 18, fontWeight: '600' }}
              containerStyle={styles.buttonContainer}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black', // fallback
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)', // Darken image slightly for text contrast
  },
  safeArea: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  contentContainer: {
    padding: 24,
    gap: 16,
    paddingBottom: 40, // Extra padding from bottom
  },
  title: {
    textAlign: 'left',
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white', // Force white text on background image
  },
  description: {
    textAlign: 'left',
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
    marginTop: 20,
  },
});
