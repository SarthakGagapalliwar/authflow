import * as Notifications from "expo-notifications";
import { Alert } from "react-native";

// Show notifications even when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function ensurePermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === "granted") return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

const OtpNotifier = {
  showOtp(email: string, otp: string): void {
    (async () => {
      try {
        const hasPermission = await ensurePermissions();
        if (hasPermission) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "\uD83D\uDD10 Verification Code",
              body: `Your OTP is: ${otp}`,
              data: { otp, email },
            },
            trigger: null,
          });
        } else {
          Alert.alert("Verification Code", `Your OTP is: ${otp}`);
        }
      } catch {
        Alert.alert("Verification Code", `Your OTP is: ${otp}`);
      }
    })();
  },
};

export default OtpNotifier;
