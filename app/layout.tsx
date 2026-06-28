import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";


const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Potiguar Energia Solar — Portal do Cliente",
  description:
    "Acesse o portal da Potiguar Energia Solar para monitorar sua geração de energia, acompanhar economia e gerenciar sua conta.",
  keywords: ["energia solar", "potiguar energia", "energia renovável", "rio grande do norte"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
