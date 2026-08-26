import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "بوابة نتائج الطلبة | جامعة الأزهر - غزة",
  description: "البوابة الإلكترونية للاستعلام عن نتائج طلبة جامعة الأزهر - غزة باستخدام الرقم الجامعي.",
  openGraph: {
    title: "بوابة نتائج الطلبة | جامعة الأزهر - غزة",
    description: "استعلم عن نتيجتك بالرقم الجامعي.",
    type: "website",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "بوابة نتائج الطلبة | جامعة الأزهر - غزة",
    description: "استعلم عن نتيجتك بالرقم الجامعي.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/al-azhar-university-logo.jpg",
    shortcut: "/al-azhar-university-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
