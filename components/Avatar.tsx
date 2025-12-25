import { useEffect, useState } from 'react'
import { Alert, Image, StyleSheet, TouchableOpacity, View, ActivityIndicator } from 'react-native'
import { supabase } from '../lib/supabase'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '@/constants/Colors'
import { useColorScheme } from '@/hooks/use-color-scheme'

interface AvatarProps {
  size: number
  url: string | null
  onUpload: (filePath: string) => void
}

export default function Avatar({ url, size = 150, onUpload }: AvatarProps) {
  const colorScheme = useColorScheme()
  const colors = Colors[colorScheme ?? 'light']
  const [uploading, setUploading] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const avatarSize = { height: size, width: size }

  useEffect(() => {
    if (url) {
      // Get public URL for the avatar
      const { data } = supabase.storage.from('avatars').getPublicUrl(url)
      setAvatarUrl(data.publicUrl)
    }
  }, [url])

  async function uploadAvatar() {
    try {
      setUploading(true)

      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please allow access to your photos to upload an avatar.')
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: false,
        allowsEditing: true,
        quality: 0.8,
        exif: false,
        aspect: [1, 1],
      })

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return
      }

      const image = result.assets[0]

      if (!image.uri) {
        throw new Error('No image uri!')
      }

      // Get the file extension
      const fileExt = image.uri?.split('.').pop()?.toLowerCase() ?? 'jpeg'
      const fileName = `${Date.now()}.${fileExt}`
      
      // Use FormData for React Native file upload
      const formData = new FormData()
      formData.append('file', {
        uri: image.uri,
        type: image.mimeType ?? 'image/jpeg',
        name: fileName,
      } as any)

      // Upload using fetch with FormData
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        throw new Error('No active session')
      }

      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL
      const uploadResponse = await fetch(
        `${supabaseUrl}/storage/v1/object/avatars/${fileName}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
          body: formData,
        }
      )

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json()
        throw new Error(errorData.message || 'Upload failed')
      }

      onUpload(fileName)
    } catch (error) {
      if (error instanceof Error) {
        Alert.alert('Error uploading avatar', error.message)
      } else {
        Alert.alert('Error uploading avatar', 'An unexpected error occurred')
      }
    } finally {
      setUploading(false)
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={uploadAvatar}
        disabled={uploading}
        style={[styles.avatarContainer, avatarSize]}
      >
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            accessibilityLabel="Avatar"
            style={[avatarSize, styles.avatar]}
          />
        ) : (
          <View style={[styles.noImage, avatarSize, { backgroundColor: colors.cream }]}>
            <Ionicons name="person" size={size * 0.5} color={colors.sage} />
          </View>
        )}
        <View style={[styles.editBadge, { backgroundColor: colors.primary, borderColor: colors.cardBackground }]}>
          {uploading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons name="camera" size={20} color="#fff" />
          )}
        </View>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  noImage: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderRadius: 999,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
})

