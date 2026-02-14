import React from "react";
import { toast } from "sonner";

const ClipboardIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
  </svg>
);

const OtpNotifier = {
  showOtp(email: string, otp: string): void {
    toast.success("OTP generated", {
      description: `OTP for ${email}: ${otp}`,
      duration: 6000,
      action: {
        label: (<ClipboardIcon />) as unknown as string,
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
