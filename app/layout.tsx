import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Haunted AI Game Master",
  description: "A psychological horror game powered by AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
