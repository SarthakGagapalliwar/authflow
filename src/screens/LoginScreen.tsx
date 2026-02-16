import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  TextInput,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { LoginScreenProps } from "@/types";
import { COLORS, SPACING, RADIUS } from "@/constants";
import { validateEmail, sanitizeEmail } from "@/utils";
import { OtpManager } from "@/services";
import { Button, Input, Typography } from "@/components/common";

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const glowScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulsing glow
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowScale, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowScale, {
          toValue: 0.8,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const handleEmailChange = useCallback(
    (text: string) => {
      setEmail(text);
      if (emailError) {
        setEmailError(undefined);
      }
    },
    [emailError],
  );

  const handleSendOtp = useCallback(async () => {
    Keyboard.dismiss();

    const sanitizedEmail = sanitizeEmail(email);
    const validation = validateEmail(sanitizedEmail);

    if (!validation.isValid) {
      setEmailError(validation.error);
      return;
    }

    setIsLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      OtpManager.generateOtp(sanitizedEmail);
      navigation.navigate("Otp", { email: sanitizedEmail });
    } catch {
      setEmailError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [email, navigation]);

  return (
    <View style={styles.container}>
      {/* Background gradient orb */}
      <Animated.View
        style={[styles.glowOrb, { transform: [{ scale: glowScale }] }]}
      >
        <LinearGradient
          colors={[
            "rgba(139, 92, 246, 0.15)",
            "rgba(139, 92, 246, 0.03)",
            "transparent",
          ]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </Animated.View>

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
                <View style={styles.iconOuter}>
                  <LinearGradient
                    colors={[
                      COLORS.primaryDark,
                      COLORS.primary,
                      COLORS.primaryLight,
                    ]}
                    style={styles.iconCircle}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Typography variant="display" style={styles.iconText}>
                      🔐
                    </Typography>
                  </LinearGradient>
                </View>
              </View>

              <View style={styles.header}>
                <Typography
                  variant="display"
                  align="center"
                  style={styles.title}
                >
                  Welcome
                </Typography>
                <Typography
                  variant="body"
                  color="secondary"
                  align="center"
                  style={styles.subtitle}
                >
                  Enter your email to receive a one-time password
                </Typography>
              </View>

              <View style={styles.card}>
                <Input
                  ref={inputRef}
                  label="Email Address"
                  placeholder="you@example.com"
                  value={email}
                  onChangeText={handleEmailChange}
                  error={emailError}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  returnKeyType="done"
                  onSubmitEditing={handleSendOtp}
                  editable={!isLoading}
                />

                <Button
                  title="Send OTP"
                  onPress={handleSendOtp}
                  loading={isLoading}
                  disabled={!email.trim()}
                  style={styles.button}
                />
              </View>

              <View style={styles.footer}>
                <Typography variant="caption" color="tertiary" align="center">
                  We'll send you a 6-digit code to verify your identity.
                  {"\n"}No password needed.
                </Typography>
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
    top: -120,
    left: -60,
    right: -60,
    height: 400,
    borderRadius: 200,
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
  iconOuter: {
    borderRadius: 48,
    padding: 3,
    ...Platform.select({
      web: {
        boxShadow: "0 0 40px rgba(139, 92, 246, 0.3)",
      },
      default: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
        elevation: 10,
      },
    }),
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    fontSize: 38,
  },
  header: {
    marginBottom: SPACING.xxl,
    alignItems: "center",
  },
  title: {
    marginBottom: SPACING.sm,
    color: COLORS.textInverse,
  },
  subtitle: {
    lineHeight: 24,
    paddingHorizontal: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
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
  button: {
    marginTop: SPACING.lg,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
  },
});
