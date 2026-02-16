import React, { useCallback, useEffect, useState, useRef } from "react";
import {
  View,
  StyleSheet,
  Alert,
  BackHandler,
  Platform,
  ActivityIndicator,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { SessionScreenProps } from "@/types";
import { COLORS, SPACING, RADIUS } from "@/constants";
import { StorageService, AnalyticsService, OtpManager } from "@/services";
import { Button, Typography } from "@/components/common";
import { useSessionTimer } from "@/hooks";

const STORAGE_KEYS = { SESSION: "auth_session" };

export default function SessionScreen({
  navigation,
  route,
}: SessionScreenProps) {
  const { email } = route.params;
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initSession = async () => {
      const existingSession = await StorageService.get<{
        email: string;
        startTime: number;
      }>(STORAGE_KEYS.SESSION);

      if (existingSession && existingSession.email === email) {
        AnalyticsService.logSessionResumed(email);
        setSessionStartTime(existingSession.startTime);
      } else {
        const startTime = Date.now();
        await StorageService.set(STORAGE_KEYS.SESSION, { email, startTime });
        AnalyticsService.logSessionStarted(email);
        setSessionStartTime(startTime);
      }
      setIsInitialized(true);
    };

    initSession();
  }, [email]);

  if (!isInitialized || sessionStartTime === null) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </SafeAreaView>
      </View>
    );
  }

  return (
    <SessionContent
      email={email}
      sessionStartTime={sessionStartTime}
      navigation={navigation}
    />
  );
}

interface SessionContentProps {
  email: string;
  sessionStartTime: number;
  navigation: SessionScreenProps["navigation"];
}

function SessionContent({
  email,
  sessionStartTime,
  navigation,
}: SessionContentProps) {
  const { formattedDuration, elapsedSeconds } =
    useSessionTimer(sessionStartTime);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();

    // Gentle pulse on the timer dot
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const performLogout = useCallback(async () => {
    AnalyticsService.logLogout(email, elapsedSeconds);
    await StorageService.remove(STORAGE_KEYS.SESSION);
    OtpManager.clearOtpRecord(email);
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  }, [email, elapsedSeconds, navigation]);

  const handleLogout = useCallback(() => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm("Are you sure you want to logout?");
      if (confirmed) {
        performLogout();
      }
    } else {
      Alert.alert("Logout", "Are you sure you want to logout?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: performLogout,
        },
      ]);
    }
  }, [performLogout]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        handleLogout();
        return true;
      },
    );
    return () => backHandler.remove();
  }, [handleLogout]);

  const formattedStartTime = formatStartTime(sessionStartTime);
  const initials = email.charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      {/* Top glow */}
      <View style={styles.glowOrb}>
        <LinearGradient
          colors={["rgba(139, 92, 246, 0.12)", "transparent"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.header}>
            {/* User avatar */}
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={[
                  COLORS.primaryDark,
                  COLORS.primary,
                  COLORS.primaryLight,
                ]}
                style={styles.avatar}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Typography variant="heading" color="inverse" weight="bold">
                  {initials}
                </Typography>
              </LinearGradient>
            </View>

            <Typography variant="display" style={styles.greeting}>
              Hello!
            </Typography>
            <Typography variant="body" color="secondary">
              You're logged in as
            </Typography>
            <Typography variant="subheading" color="primary" weight="semiBold">
              {email}
            </Typography>
          </View>

          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.cardSection}>
                <Typography
                  variant="caption"
                  color="tertiary"
                  style={styles.cardLabel}
                >
                  SESSION STARTED
                </Typography>
                <Typography
                  variant="body"
                  weight="medium"
                  style={styles.cardValue}
                >
                  {formattedStartTime}
                </Typography>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.cardSection}>
              <View style={styles.durationHeader}>
                <Typography
                  variant="caption"
                  color="tertiary"
                  style={styles.cardLabel}
                >
                  SESSION DURATION
                </Typography>
                <Animated.View
                  style={[
                    styles.liveDot,
                    { transform: [{ scale: pulseAnim }] },
                  ]}
                />
              </View>
              <Typography
                variant="display"
                color="primary"
                style={styles.duration}
              >
                {formattedDuration}
              </Typography>
            </View>
          </View>

          <View style={styles.footer}>
            <Button title="Logout" variant="secondary" onPress={handleLogout} />
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

function formatStartTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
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
    height: 280,
    borderRadius: 140,
    overflow: "hidden",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxxl,
  },
  header: {
    marginBottom: SPACING.xxxl,
    alignItems: "center",
  },
  avatarContainer: {
    marginBottom: SPACING.lg,
    borderRadius: 36,
    ...Platform.select({
      web: {
        boxShadow: "0 0 30px rgba(139, 92, 246, 0.3)",
      },
      default: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 10,
      },
    }),
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  greeting: {
    marginBottom: SPACING.xs,
    color: COLORS.textInverse,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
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
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cardSection: {
    flex: 1,
  },
  cardLabel: {
    marginBottom: SPACING.xs,
    letterSpacing: 1.5,
  },
  cardValue: {
    marginBottom: SPACING.lg,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  durationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginBottom: SPACING.xs,
  },
  duration: {
    fontSize: 48,
    textAlign: "center",
    marginTop: SPACING.sm,
  },
  footer: {
    position: "absolute",
    bottom: SPACING.xxl,
    left: SPACING.xl,
    right: SPACING.xl,
  },
});
