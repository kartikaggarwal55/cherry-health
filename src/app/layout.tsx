import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { getAuthFromCookie } from "@/lib/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CherryHealth - Healthcare Cost Estimator",
  description:
    "Estimate your out-of-pocket healthcare costs with in-network provider pricing",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const auth = await getAuthFromCookie();

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} font-sans antialiased bg-gray-50 text-gray-900`}
      >
        <Navbar email={auth?.email} />
        <main>{children}</main>
      </body>
    </html>
  );
}
