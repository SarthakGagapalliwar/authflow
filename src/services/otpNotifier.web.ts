import { toast } from "sonner";

const OtpNotifier = {
  showOtp(email: string, otp: string): void {
    toast.success("OTP generated", {
      description: `OTP for ${email}: ${otp}`,
      duration: 6000,
      action: {
        label: "Copy OTP",
        onClick: async () => {
          try {
            await navigator.clipboard.writeText(otp);
            toast.success("OTP copied to clipboard");
          } catch {
            toast.error("Unable to copy OTP");
          }
        },
      },
    });
  },
};

export default OtpNotifier;
