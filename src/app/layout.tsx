import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CEO Hub",
  description: "Seu centro de comando para contas, conteúdo e operações.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
