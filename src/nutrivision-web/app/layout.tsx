import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Lora, Pangolin } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import { ServiceWorkerRegister } from "@/providers/sw-register";
import { AuthProvider } from "@/providers/auth-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

const sans = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});
/** Chữ viết tay cho tiêu đề, con số lớn – chất "sổ tay". */
const hand = Pangolin({
  variable: "--font-pangolin",
  subsets: ["latin", "vietnamese"],
  weight: "400",
  display: "swap",
});
/** Serif nghiêng cho lời chú thích. */
const serif = Lora({
  variable: "--font-lora",
  subsets: ["latin", "vietnamese"],
  style: ["italic"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "NutriVision AI – Sổ tay dinh dưỡng", template: "%s | NutriVision AI" },
  description:
    "NutriVision AI giúp bạn nhận diện món ăn từ ảnh, tính calo và dinh dưỡng, theo dõi mục tiêu hằng ngày và báo cáo sức khỏe.",
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "NutriVision", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1a17" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${sans.variable} ${hand.variable} ${serif.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans">
        <ThemeProvider>
          <QueryProvider>
            <AuthProvider>
              <TooltipProvider delayDuration={150}>{children}</TooltipProvider>
              <Toaster position="top-center" richColors closeButton />
              <ServiceWorkerRegister />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
