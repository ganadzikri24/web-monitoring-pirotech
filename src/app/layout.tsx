import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL('https://pirotech.id'),
  title: {
    default: "PiRoTech - Alat Pirolisis berbasis IoT | SV IPB",
    template: "%s | PiRoTech SV IPB"
  },
  description: "Alat pirolisis inovatif berbasis Internet of Things (IoT) yang mampu mengubah limbah plastik menjadi BBM setara bensin, dikembangkan oleh Program Studi Teknologi Rekayasa Komputer Sekolah Vokasi IPB University yang didukung oleh Program Pengabdian Masyarakat Terpadu Sekolah Vokasi IPB University di Kelurahan Mulyaharja periode 2025-2026.",
  keywords: [
    "PiRoTech (Plastic Pyrolysis Technology)",
    "pirotech ipb web",
    "alat pirolisis sekolah vokasi ipb",
    "alat pirolisis IoT sekolah vokasi ipb",
    "alat pirolisis IoT sekolah vokasi ipb teknologi rekayasa komputer",
    "alat pirolisis sekolah vokasi ipb teknologi rekayasa komputer",
    "Program Studi Teknologi Rekayasa Komputer Sekolah Vokasi IPB University Kembangkan Pelatihan PiRoTech untuk Atasi Sampah Plastik di desa Mulyaharja",
    "Program pengabdian masyarakat teknologi rekayasa komputer sekolah vokasi ipb",
    "pirolisis", 
    "plastik", 
    "bahan bakar cair", 
    "IoT", 
    "monitoring", 
    "IPB"
  ],
  authors: [{ name: "Sekolah Vokasi IPB" }, { name: "Teknologi Rekayasa Komputer" }],
  creator: "Tim Pengabdian Masyarakat SV IPB",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://pirotech.id",
    title: "PiRoTech - Alat Pirolisis berbasis IoT | Sekolah Vokasi IPB",
    description: "Alat pirolisis inovatif berbasis Internet of Things (IoT) yang mampu mengubah limbah plastik menjadi BBM setara bensin, dikembangkan oleh Program Studi Teknologi Rekayasa Komputer Sekolah Vokasi IPB University yang didukung oleh Program Pengabdian Masyarakat Terpadu Sekolah Vokasi IPB University di Kelurahan Mulyaharja periode 2025-2026.",
    siteName: "PiRoTech",
    images: [{
      url: "/icon.png",
      width: 1200,
      height: 630,
      alt: "PiRoTech - Plastic Pyrolysis Technology IoT"
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PiRoTech - Alat Pirolisis berbasis IoT | Sekolah Vokasi IPB",
    description: "Alat pirolisis inovatif berbasis Internet of Things (IoT) yang mampu mengubah limbah plastik menjadi BBM setara bensin, dikembangkan oleh Program Studi Teknologi Rekayasa Komputer Sekolah Vokasi IPB University yang didukung oleh Program Pengabdian Masyarakat Terpadu Sekolah Vokasi IPB University di Kelurahan Mulyaharja periode 2025-2026.",
    images: ["/icon.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-app-bg text-foreground">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
