import React, { useRef, useState, useEffect } from 'react'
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
  Image,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { verifyOTP, checkUserExists } from '../services/authService'

import { colors, fonts, spacing, borderRadius } from '../constants/theme'

const OTP_LENGTH = 6

export default function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>()
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''))
  const [loading, setLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(30)
  const [focusedIndex, setFocusedIndex] = useState<number | null>(0)

  const inputRefs = useRef<Array<TextInput | null>>(Array(OTP_LENGTH).fill(null))

  const isValid = otp.every((d) => d.trim().length === 1)

  // Auto-focus first box on mount
  useEffect(() => {
    const timer = setTimeout(() => inputRefs.current[0]?.focus(), 300)
    return () => clearTimeout(timer)
  }, [])

  // Resend countdown
  useEffect(() => {
    if (resendTimer === 0) return
    const id = setInterval(() => setResendTimer((t) => t - 1), 1000)
    return () => clearInterval(id)
  }, [resendTimer])

  const handleChange = (text: string, index: number) => {
    // Allow paste of full OTP
    if (text.length > 1) {
      const digits = text.replace(/\D/g, '').slice(0, OTP_LENGTH).split('')
      const next = [...otp]
      digits.forEach((d, i) => {
        if (index + i < OTP_LENGTH) next[index + i] = d
      })
      setOtp(next)
      const lastFilled = Math.min(index + digits.length, OTP_LENGTH - 1)
      inputRefs.current[lastFilled]?.focus()
      return
    }

    const digit = text.replace(/\D/g, '')
    const next = [...otp]
    next[index] = digit
    setOtp(next)

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      const next = [...otp]
      next[index - 1] = ''
      setOtp(next)
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleVerify = async () => {
    if (!isValid) return
    setLoading(true)
    try {
      // TODO: verify OTP with Firebase / your auth provider
      // const isNewUser = await verifyOtp(phone, otp.join(''))
      const isNewUser = true // replace with actual check

      if (isNewUser) {
        router.replace('/profile-setup')
      } else {
        router.replace('/')
      }
    } catch (error) {
      console.error('Verify OTP error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleResend = () => {
    if (resendTimer > 0) return
    setOtp(Array(OTP_LENGTH).fill(''))
    setResendTimer(30)
    inputRefs.current[0]?.focus()
    // TODO: resend OTP API call here
  }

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
        {/* ── Illustration ── */}
        <Image
          source={require('../assets/images/otp.svg')}
          style={styles.imageContainer}
          resizeMode="contain"
        />

        {/* ── Heading & Description ── */}
        <Text style={styles.heading}>Verify Your Number</Text>
        <Text style={styles.description}>
          We've sent a 6-digit verification code to{'\n'}
          <Text style={styles.phoneHighlight}>{phone}</Text>
        </Text>

        {/* ── OTP Boxes ── */}
        <View style={styles.otpRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => { inputRefs.current[index] = ref }}
              style={[
                styles.otpBox,
                focusedIndex === index && styles.otpBoxFocused,
                digit.length > 0 && styles.otpBoxFilled,
              ]}
              value={digit}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(null)}
              keyboardType="number-pad"
              maxLength={OTP_LENGTH}
              selectTextOnFocus
              textAlign="center"
              textAlignVertical="center"
              caretHidden
              underlineColorAndroid="transparent"
            />
          ))}
        </View>

        {/* ── Verify Button ── */}
        <TouchableOpacity
          style={[styles.button, !isValid && styles.buttonDisabled]}
          onPress={handleVerify}
          activeOpacity={0.85}
          disabled={!isValid || loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.textInverse} size="small" />
          ) : (
            <Text style={styles.buttonText}>Verify OTP</Text>
          )}
        </TouchableOpacity>

        {/* ── Resend ── */}
        <View style={styles.resendRow}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          <TouchableOpacity onPress={handleResend} disabled={resendTimer > 0}>
            <Text
              style={[
                styles.resendLink,
                resendTimer > 0 && styles.resendLinkDisabled,
              ]}
            >
              {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Change Number ── */}
        <TouchableOpacity
          style={styles.changeRow}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.changeText}>
            Wrong number?{' '}
            <Text style={styles.changeLink}>Change Number</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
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
  imageContainer: {
    width: '100%',
    height: 220,
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },
  heading: {
    fontFamily: fonts.bold,
    fontSize: 26,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.sm,
  },
  phoneHighlight: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },

  // ── OTP Boxes ──
  otpRow: {
  flexDirection: 'row',
  justifyContent: 'center',
  marginBottom: spacing.lg,
  gap: spacing.sm,
  },
  otpBox: {
    width: 48,
    height: 56,
    backgroundColor: colors.surface2,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.textPrimary,
    textAlign: 'center',
    textAlignVertical: 'center',
    padding: 0,
  },
  otpBoxFocused: {
    borderColor: colors.primaryLight,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  otpBoxFilled: {
    borderColor: colors.primary,
    backgroundColor: colors.surface2,
  },

  // ── Button ──
  button: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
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

  // ── Resend ──
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  resendText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  resendLink: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.primary,
  },
  resendLinkDisabled: {
    color: colors.textMuted,
  },

  // ── Change Number ──
  changeRow: {
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  changeText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  changeLink: {
    color: colors.primary,
    fontFamily: fonts.medium,
  },
})