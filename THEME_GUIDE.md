# Theme Guide - Sage Green Palette

This app uses a beautiful nature-inspired color palette from [Color Hunt](https://colorhunt.co/palette/f6f0d7c5d89d9cab8489986d).

## Color Palette

- **Cream** (#F6F0D7) - Background, subtle highlights
- **Light Sage** (#C5D89D) - Accents, secondary elements
- **Sage** (#9CAB88) - Secondary buttons, borders
- **Dark Sage** (#89986D) - Primary buttons, main actions

## Components

### ThemedButton

Use `ThemedButton` for all button interactions throughout the app.

#### Variants

**Primary Button** (Dark Sage Green)
```tsx
import { ThemedButton } from '@/components/themed-button';

<ThemedButton
  title="Save Changes"
  onPress={handleSave}
  variant="primary"
  size="large"
  fullWidth
/>
```

**Secondary Button** (Sage Green)
```tsx
<ThemedButton
  title="Cancel"
  onPress={handleCancel}
  variant="secondary"
  size="medium"
/>
```

**Ghost Button** (Transparent with border)
```tsx
<ThemedButton
  title="Learn More"
  onPress={handleLearnMore}
  variant="ghost"
  size="small"
/>
```

#### Sizes
- `small` - Compact buttons for secondary actions
- `medium` - Default size for most buttons
- `large` - Prominent call-to-action buttons

#### Props
- `title`: Button text
- `onPress`: Function to call when pressed
- `variant`: 'primary' | 'secondary' | 'ghost'
- `size`: 'small' | 'medium' | 'large'
- `disabled`: Boolean to disable button
- `loading`: Boolean to show loading spinner
- `fullWidth`: Boolean to make button full width
- `icon`: React node to show icon before text
- `style`: Custom ViewStyle
- `textStyle`: Custom TextStyle

### ThemedText

Use `ThemedText` instead of regular `Text` components to ensure proper theming.

```tsx
import { ThemedText } from '@/components/themed-text';

<ThemedText type="title">Welcome</ThemedText>
<ThemedText type="subtitle">Get started</ThemedText>
<ThemedText>Regular text</ThemedText>
```

### ThemedView

Use `ThemedView` instead of regular `View` components for backgrounds.

```tsx
import { ThemedView } from '@/components/themed-view';

<ThemedView style={styles.container}>
  {/* Your content */}
</ThemedView>
```

## Using Colors Directly

Import the Colors constant when you need direct access to theme colors:

```tsx
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/use-color-scheme';

function MyComponent() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  return (
    <View style={{ backgroundColor: colors.background }}>
      <Text style={{ color: colors.text }}>Hello</Text>
    </View>
  );
}
```

## Available Colors

### Light Mode
- `cream`: #F6F0D7
- `lightSage`: #C5D89D
- `sage`: #9CAB88
- `darkSage`: #89986D
- `text`: #1C1C1E
- `secondaryText`: #6C6C70
- `background`: #F6F0D7
- `cardBackground`: #FFFFFF
- `tint`: #89986D
- `primary`: #89986D
- `secondary`: #9CAB88
- `border`: #E5E5EA
- `success`: #89986D
- `error`: #D14B4B
- `warning`: #E4A853

### Dark Mode
Colors automatically adjust for dark mode with appropriate contrast.

## Best Practices

1. **Always use ThemedButton** instead of TouchableOpacity with custom styling
2. **Use ThemedText** for all text to ensure proper color contrast
3. **Use ThemedView** for containers to support dark mode
4. **Access colors dynamically** using `useColorScheme()` hook
5. **Maintain consistency** by using the predefined button variants

