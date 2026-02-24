import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Gema Company | Academia de Danza",
  description: "Sistema de gestión y contabilidad para Academia de Danza Gema Company",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "12px",
              background: "#1F2937",
              color: "#fff",
            },
            success: {
              iconTheme: {
                primary: "#8B5CF6",
                secondary: "#fff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
