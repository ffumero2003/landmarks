import { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import {
  Alert,
  StyleSheet,
  View,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '../lib/supabase'
import Avatar from './Avatar'
import { Ionicons } from '@expo/vector-icons'
import { ThemedText } from './themed-text'
import { ThemedButton } from './themed-button'
import { Colors } from '@/constants/Colors'
import { useColorScheme } from '@/hooks/use-color-scheme'

export default function Account({ session }: { session: Session }) {
  const colorScheme = useColorScheme()
  const colors = Colors[colorScheme ?? 'light']
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')

  useEffect(() => {
    if (session) getProfile()
  }, [session])

  async function getProfile() {
    try {
      setLoading(true)
      if (!session?.user) throw new Error('No user on the session!')

      const { data, error, status } = await supabase
        .from('profiles')
        .select(`username, bio, avatar_url`)
        .eq('id', session?.user.id)
        .single()
      if (error && status !== 406) {
        throw error
      }

      if (data) {
        setUsername(data.username || '')
        setBio(data.bio || '')
        setAvatarUrl(data.avatar_url || '')
      }
    } catch (error) {
      if (error instanceof Error) {
        Alert.alert('Error', error.message)
      }
    } finally {
      setLoading(false)
    }
  }

  async function updateProfile() {
    try {
      setSaving(true)
      if (!session?.user) throw new Error('No user on the session!')

      const trimmedUsername = username.trim()

      // Validate username length
      if (!trimmedUsername || trimmedUsername.length < 3) {
        Alert.alert('Validation Error', 'Username must be at least 3 characters long')
        return
      }

      if (trimmedUsername.length > 30) {
        Alert.alert('Validation Error', 'Username must be no more than 30 characters')
        return
      }

      // Validate username format (alphanumeric and underscores only)
      const usernameRegex = /^[a-zA-Z0-9_]+$/
      if (!usernameRegex.test(trimmedUsername)) {
        Alert.alert('Validation Error', 'Username can only contain letters, numbers, and underscores')
        return
      }

      const updates = {
        id: session?.user.id,
        username: trimmedUsername,
        bio: bio.trim(),
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      }

      const { error } = await supabase.from('profiles').upsert(updates)

      if (error) {
        throw error
      }

      Alert.alert('Success', 'Profile updated successfully!')
    } catch (error) {
      if (error instanceof Error) {
        Alert.alert('Error', error.message)
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut()
        },
      },
    ])
  }

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <ThemedText type="title" style={styles.headerTitle}>Settings</ThemedText>
          </View>

          {/* Profile Photo Section */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionLabel}>PROFILE PHOTO</ThemedText>
            <View style={styles.avatarContainer}>
              <Avatar
                size={100}
                url={avatarUrl}
                onUpload={(url: string) => {
                  setAvatarUrl(url)
                }}
              />
            </View>
          </View>

          {/* Username */}
          <View style={styles.section}>
            <ThemedText style={styles.inputLabel}>Username</ThemedText>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.cardBackground, 
                borderColor: colors.border, 
                color: colors.text 
              }]}
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your username"
              placeholderTextColor={colors.secondaryText}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <ThemedText style={styles.helperText}>
              3-30 characters, alphanumeric and underscores
            </ThemedText>
          </View>

          {/* Bio */}
          <View style={styles.section}>
            <ThemedText style={styles.inputLabel}>Bio</ThemedText>
            <TextInput
              style={[styles.input, styles.textArea, { 
                backgroundColor: colors.cardBackground, 
                borderColor: colors.border, 
                color: colors.text 
              }]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell us about yourself..."
              placeholderTextColor={colors.secondaryText}
              multiline
              numberOfLines={3}
              maxLength={500}
              textAlignVertical="top"
            />
            <ThemedText style={styles.helperText}>
              {bio.length}/500 characters
            </ThemedText>
          </View>

          {/* Save Button */}
          <View style={styles.section}>
            <ThemedButton
              title="Save Changes"
              onPress={updateProfile}
              variant="primary"
              size="large"
              disabled={saving}
              loading={saving}
              fullWidth
            />
          </View>

          {/* Sign Out Button */}
          <View style={styles.section}>
            <ThemedButton
              title="Sign Out"
              onPress={handleSignOut}
              variant="ghost"
              size="medium"
              fullWidth
              textStyle={{ color: colors.error }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    opacity: 0.5,
    marginBottom: 12,
  },
  avatarContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  input: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12,
  },
  helperText: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 6,
  },
})

