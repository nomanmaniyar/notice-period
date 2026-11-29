import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("size-7 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id="noticeperiod-logo-grad"
          x1="2"
          y1="2"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#635BFF" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
      </defs>

      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8.5"
        fill="url(#noticeperiod-logo-grad)"
      />
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="8"
        stroke="#FFFFFF"
        strokeOpacity="0.18"
        strokeWidth="1"
      />

      {/* Calendar binding tabs */}
      <rect x="11" y="6" width="2" height="3.5" rx="1" fill="#FFFFFF" />
      <rect x="19" y="6" width="2" height="3.5" rx="1" fill="#FFFFFF" />

      {/* Calendar frame */}
      <rect
        x="7.5"
        y="8.25"
        width="17"
        height="16.25"
        rx="3.5"
        stroke="#FFFFFF"
        strokeWidth="1.8"
      />
      <line
        x1="7.5"
        y1="13"
        x2="24.5"
        y2="13"
        stroke="#FFFFFF"
        strokeOpacity="0.38"
        strokeWidth="1.4"
      />

      {/* Notice period transition: submission node -> release-day milestone */}
      <path
        d="M11.75 19.75C14.75 19.75 15.75 17 19.75 17"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="11.75" cy="19.75" r="1.65" fill="#FFFFFF" />
      <circle
        cx="20.25"
        cy="17"
        r="2.25"
        fill="#4ADE80"
        stroke="#FFFFFF"
        strokeWidth="1.1"
      />
    </svg>
  );
}
