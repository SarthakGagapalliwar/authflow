import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { OtpScreenProps } from "@/types";
import { COLORS, SPACING, RADIUS, OTP_CONFIG } from "@/constants";
import { OtpManager } from "@/services";
import { Button, Typography } from "@/components/common";
import { OtpInput, CountdownTimer } from "@/components/otp";

export default function OtpScreen({ navigation, route }: OtpScreenProps) {
  const { email } = route.params;

  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState<number>(
    OTP_CONFIG.MAX_ATTEMPTS,
  );
  const [timerKey, setTimerKey] = useState(0);
  const isMounted = useRef(true);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    return () => {
      isMounted.current = false;
    };
  }, []);

  const triggerShake = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 8,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -8,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]).start();
  }, [shakeAnim]);

  const handleOtpChange = useCallback(
    (value: string) => {
      setOtp(value);
      if (error) {
        setError(undefined);
      }
    },
    [error],
  );

  const handleVerify = useCallback(
    async (otpValue?: string) => {
      const codeToVerify = otpValue ?? otp;

      if (codeToVerify.length !== OTP_CONFIG.LENGTH) {
        setError(`Please enter all ${OTP_CONFIG.LENGTH} digits`);
        return;
      }

      setIsLoading(true);
      setError(undefined);

      try {
        await new Promise((resolve) => setTimeout(resolve, 300));

        const result = OtpManager.validateOtp(email, codeToVerify);

        if (!isMounted.current) return;

        if (result.success) {
          navigation.replace("Session", { email });
        } else {
          setRemainingAttempts(result.remainingAttempts);
          triggerShake();

          switch (result.error) {
            case "INVALID_OTP":
              setError(
                `Incorrect code. ${result.remainingAttempts} attempt${result.remainingAttempts !== 1 ? "s" : ""} remaining.`,
              );
              setOtp("");
              break;
            case "EXPIRED_OTP":
              setError("Code expired. Please request a new one.");
              setIsExpired(true);
              break;
            case "MAX_ATTEMPTS_EXCEEDED":
              setError("Too many attempts. Please request a new code.");
              break;
            case "NO_OTP_FOUND":
              setError("No code found. Please request a new one.");
              break;
            default:
              setError("Verification failed. Please try again.");
          }
        }
      } catch {
        if (isMounted.current) {
          setError("Something went wrong. Please try again.");
        }
      } finally {
        if (isMounted.current) {
          setIsLoading(false);
        }
      }
    },
    [otp, email, navigation, triggerShake],
  );

  const handleOtpComplete = useCallback(
    (value: string) => {
      setOtp(value);
      setTimeout(() => {
        if (isMounted.current && value.length === OTP_CONFIG.LENGTH) {
          handleVerify(value);
        }
      }, 100);
    },
    [handleVerify],
  );

  const handleExpire = useCallback(() => {
    if (isMounted.current) {
      setIsExpired(true);
    }
  }, []);

  const handleResend = useCallback(async () => {
    setIsLoading(true);
    setError(undefined);

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));

      OtpManager.generateOtp(email);

      if (!isMounted.current) return;

      setOtp("");
      setIsExpired(false);
      setRemainingAttempts(OTP_CONFIG.MAX_ATTEMPTS);
      setTimerKey((prev) => prev + 1);

      if (Platform.OS !== "web") {
        Alert.alert("Code Sent", "A new verification code has been sent.");
      }
    } catch {
      if (isMounted.current) {
        setError("Failed to send new code. Please try again.");
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [email]);

  const handleBack = useCallback(() => {
    OtpManager.clearOtpRecord(email);
    navigation.goBack();
  }, [email, navigation]);

  return (
    <View style={styles.container}>
      {/* Subtle top glow */}
      <View style={styles.glowOrb}>
        <LinearGradient
          colors={["rgba(139, 92, 246, 0.1)", "transparent"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              style={[
                styles.content,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <View style={styles.iconContainer}>
                <LinearGradient
                  colors={[COLORS.surfaceElevated, COLORS.surface]}
                  style={styles.iconCircle}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Typography variant="display" style={styles.iconText}>
                    ✉️
                  </Typography>
                </LinearGradient>
              </View>

              <View style={styles.header}>
                <Typography
                  variant="heading"
                  align="center"
                  style={styles.title}
                >
                  Enter Verification Code
                </Typography>
                <Typography
                  variant="body"
                  color="secondary"
                  align="center"
                  style={styles.subtitle}
                >
                  We sent a 6-digit code to
                </Typography>
                <Typography
                  variant="body"
                  color="primary"
                  weight="semiBold"
                  align="center"
                >
                  {email}
                </Typography>
              </View>

              <Animated.View
                style={[
                  styles.card,
                  { transform: [{ translateX: shakeAnim }] },
                ]}
              >
                <OtpInput
                  value={otp}
                  onChange={handleOtpChange}
                  onComplete={handleOtpComplete}
                  length={OTP_CONFIG.LENGTH}
                  disabled={isLoading}
                  error={!!error}
                />

                <View style={styles.timerContainer}>
                  <CountdownTimer
                    key={timerKey}
                    duration={OTP_CONFIG.EXPIRY_SECONDS}
                    onExpire={handleExpire}
                    isExpired={isExpired}
                  />
                </View>

                {error && (
                  <View style={styles.errorContainer}>
                    <View style={styles.errorBadge}>
                      <Typography
                        variant="caption"
                        color="error"
                        align="center"
                      >
                        {error}
                      </Typography>
                    </View>
                  </View>
                )}
              </Animated.View>

              <View style={styles.actions}>
                <Button
                  title="Verify"
                  onPress={() => handleVerify()}
                  loading={isLoading}
                  disabled={
                    otp.length !== OTP_CONFIG.LENGTH ||
                    isExpired ||
                    remainingAttempts === 0
                  }
                />

                <Button
                  title="Resend Code"
                  variant="text"
                  onPress={handleResend}
                  disabled={isLoading}
                  style={styles.resendButton}
                />

                <Button
                  title="← Change Email"
                  variant="text"
                  onPress={handleBack}
                  disabled={isLoading}
                />
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safeArea: {
    flex: 1,
  },
  glowOrb: {
    position: "absolute",
    top: -80,
    left: -40,
    right: -40,
    height: 300,
    borderRadius: 150,
    overflow: "hidden",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    justifyContent: "center",
    paddingVertical: SPACING.xxl,
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: SPACING.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconText: {
    fontSize: 36,
  },
  header: {
    marginBottom: SPACING.xxl,
    alignItems: "center",
  },
  title: {
    marginBottom: SPACING.md,
    color: COLORS.textInverse,
  },
  subtitle: {
    marginBottom: SPACING.xs,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        boxShadow: "0px 8px 32px rgba(0, 0, 0, 0.4)",
      },
      default: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
        elevation: 8,
      },
    }),
  },
  timerContainer: {
    marginTop: SPACING.lg,
  },
  errorContainer: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  errorBadge: {
    backgroundColor: COLORS.errorLight,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  actions: {
    alignItems: "center",
  },
  resendButton: {
    marginTop: SPACING.md,
  },
});
