import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'

import { colors, fonts, spacing, borderRadius } from '../constants/theme'
import { saveUserToFirestore } from '../services/authService'
import { useAuthStore } from '../store/authStore'
import { auth } from '../services/firebase'

// ── Gender Options ──────────────────────────────────────────────
const GENDER_OPTIONS = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'None', value: 'none' },
  { label: 'Prefer not to disclose', value: 'prefer_not' },
]

// ── Reusable Field Label ────────────────────────────────────────
function FieldLabel({ text, required }: { text: string; required?: boolean }) {
  return (
    <Text style={styles.label}>
      {text}
      {required && <Text style={styles.required}> *</Text>}
    </Text>
  )
}

export default function ProfileSetupScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>()
  const { setUser } = useAuthStore()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState<string | null>(null)
  const [genderDropdownVisible, setGenderDropdownVisible] = useState(false)
  const [loading, setLoading] = useState(false)

  // Focus state per field
  const [focused, setFocused] = useState<string | null>(null)

  const isValid = name.trim().length > 0

  // ── Format DOB input as DD/MM/YYYY ──────────────────────────
  const handleDobChange = (text: string) => {
    const cleaned = text.replace(/\D/g, '')
    let formatted = cleaned
    if (cleaned.length >= 3 && cleaned.length <= 4) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`
    } else if (cleaned.length > 4) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`
    }
    setDob(formatted)
  }

  const handleSave = async () => {
    if (!isValid) return
    const uid = auth.currentUser?.uid
    if (!uid) return

    setLoading(true)
    try {
      await saveUserToFirestore(uid, name.trim(), phone ?? '', email.trim() || '')
      setUser({
        uid,
        phone: phone ?? '',
        name: name.trim(),
        address: '',
      })
      router.replace('/(tabs)')
    } catch (error) {
      console.error('Profile save error:', error)
    } finally {
      setLoading(false)
    }
  }

  const selectedGenderLabel = GENDER_OPTIONS.find((g) => g.value === gender)?.label

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* ── Header ── */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.heading}>Set Up Your Profile</Text>
            <Text style={styles.description}>
              Tell us a little about yourself so we can personalise your experience.
            </Text>
          </View>

          {/* ── Save Button (top-right) ── */}
          <TouchableOpacity
            style={[styles.saveBtn, !isValid && styles.saveBtnDisabled]}
            onPress={handleSave}
            activeOpacity={0.85}
            disabled={!isValid || loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.textInverse} size="small" />
            ) : (
              <Text style={styles.saveBtnText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Divider ── */}
        <View style={styles.dividerLine} />

        {/* ────────────────── MANDATORY FIELDS ────────────────── */}
        <Text style={styles.sectionTitle}>Required</Text>

        {/* Name */}
        <FieldLabel text="Full Name" required />
        <TextInput
          style={[styles.input, focused === 'name' && styles.inputFocused]}
          placeholder="Enter your full name"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
          onFocus={() => setFocused('name')}
          onBlur={() => setFocused(null)}
          returnKeyType="next"
          autoCapitalize="words"
        />

        {/* Mobile (pre-filled, read-only) */}
        <FieldLabel text="Mobile Number" required />
        <View style={[styles.input, styles.inputReadOnly]}>
          <Text style={styles.inputReadOnlyText}>{phone ?? '—'}</Text>
          <View style={styles.lockedBadge}>
            <Text style={styles.lockedBadgeText}>Verified</Text>
          </View>
        </View>

        {/* ────────────────── OPTIONAL FIELDS ────────────────── */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
          Optional
        </Text>

        {/* Email */}
        <FieldLabel text="Email Address" />
        <TextInput
          style={[styles.input, focused === 'email' && styles.inputFocused]}
          placeholder="Enter your email"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          onFocus={() => setFocused('email')}
          onBlur={() => setFocused(null)}
          keyboardType="email-address"
          autoCapitalize="none"
          returnKeyType="next"
        />

        {/* Date of Birth */}
        <FieldLabel text="Date of Birth" />
        <TextInput
          style={[styles.input, focused === 'dob' && styles.inputFocused]}
          placeholder="DD / MM / YYYY"
          placeholderTextColor={colors.textMuted}
          value={dob}
          onChangeText={handleDobChange}
          onFocus={() => setFocused('dob')}
          onBlur={() => setFocused(null)}
          keyboardType="number-pad"
          maxLength={10}
          returnKeyType="done"
        />

        {/* Gender Dropdown */}
        <FieldLabel text="Gender" />
        <TouchableOpacity
          style={[
            styles.input,
            styles.dropdownTrigger,
            genderDropdownVisible && styles.inputFocused,
          ]}
          onPress={() => setGenderDropdownVisible(true)}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.dropdownValue,
              !gender && { color: colors.textMuted },
            ]}
          >
            {selectedGenderLabel ?? 'Select gender'}
          </Text>
          <Text style={styles.dropdownChevron}>▾</Text>
        </TouchableOpacity>

        {/* ── Bottom Save Button ── */}
        <TouchableOpacity
          style={[styles.button, !isValid && styles.buttonDisabled]}
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={!isValid || loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.textInverse} size="small" />
          ) : (
            <Text style={styles.buttonText}>Save & Continue</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.hint}>
          Fields marked <Text style={styles.required}>*</Text> are mandatory.
          You can update optional info later from your profile.
        </Text>

      </ScrollView>

      {/* ── Gender Dropdown Modal ── */}
      <Modal
        visible={genderDropdownVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setGenderDropdownVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setGenderDropdownVisible(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Gender</Text>
            <View style={styles.modalDivider} />
            <FlatList
              data={GENDER_OPTIONS}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalOption,
                    gender === item.value && styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setGender(item.value)
                    setGenderDropdownVisible(false)
                  }}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      gender === item.value && styles.modalOptionTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {gender === item.value && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>

    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
  },

  // ── Header ──
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  heading: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 64,
    minHeight: 40,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 5,
    alignSelf: 'flex-start',
  },
  saveBtnDisabled: {
    backgroundColor: colors.surface2,
    shadowOpacity: 0,
    elevation: 0,
  },
  saveBtnText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.textInverse,
    letterSpacing: 0.3,
  },

  // ── Divider ──
  dividerLine: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: spacing.lg,
  },

  // ── Section Titles ──
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.textMuted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },

  // ── Labels ──
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    marginLeft: 2,
  },
  required: {
    color: colors.primary,
    fontFamily: fonts.semiBold,
  },

  // ── Inputs ──
  input: {
    backgroundColor: colors.surface2,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
    minHeight: 52,
  },
  inputFocused: {
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },

  // ── Read-only (mobile) ──
  inputReadOnly: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    opacity: 0.8,
  },
  inputReadOnlyText: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  lockedBadge: {
    backgroundColor: colors.primary + '22', // 13% opacity tint
    borderRadius: borderRadius.sm ?? 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  lockedBadgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.primary,
    letterSpacing: 0.3,
  },

  // ── Gender Dropdown Trigger ──
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownValue: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textPrimary,
  },
  dropdownChevron: {
    fontSize: 16,
    color: colors.textMuted,
  },

  // ── Bottom Button ──
  button: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    minHeight: 52,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonDisabled: {
    backgroundColor: colors.surface2,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.textInverse,
    letterSpacing: 0.5,
  },

  hint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },

  // ── Modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  modalTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  modalDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
    marginBottom: 2,
  },
  modalOptionSelected: {
    backgroundColor: colors.primary + '18',
  },
  modalOptionText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textPrimary,
  },
  modalOptionTextSelected: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  checkmark: {
    fontSize: 16,
    color: colors.primary,
    fontFamily: fonts.semiBold,
  },
})