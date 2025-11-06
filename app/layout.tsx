import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mockfolio - AI-Assisted Paper Trading",
  description: "Learn trading strategies safely with virtual money",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans">
        <div className="min-h-screen bg-gray-50">
          <div className="bg-yellow-100 border-b border-yellow-400 px-4 py-2 text-center text-sm font-medium text-yellow-800">
            ⚠️ SIMULATION ONLY - No real orders are placed. Learn safely.
          </div>
          {children}
        </div>
      </body>
    </html>
  );
}
