import {Metadata, Viewport} from "next";

export const metadata: Metadata = {
  title: "Editor Pro Max — preview",
  description: "Preview and render Editor Pro Max compositions",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, sans-serif",
          background: "#0a0a0a",
          color: "#eee",
        }}
      >
        {children}
      </body>
    </html>
  );
}
