import { ClerkProvider } from '@clerk/nextjs';
import { Inter } from "next/font/google"; 
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "designSight  Collaborative Design Feedback Platform",
  description: "designSight is a space where designers share their work, discuss ideas, and receive AI-powered feedback to improve designs effortlessly.",
};


export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
