import { Alert, Platform } from "react-native";

const OtpNotifier = {
  showOtp(email: string, otp: string): void {
    if (__DEV__ && Platform.OS !== "web") {
      Alert.alert("OTP (Development)", `OTP for ${email}: ${otp}`);
    }
  },
};

export default OtpNotifier;
