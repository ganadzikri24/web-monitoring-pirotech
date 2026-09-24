import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL('https://pirotech.id'),
  title: {
    default: "PiRoTech - Pemantauan Pirolisis IoT | SV IPB",
    template: "%s | PiRoTech SV IPB"
  },
  description: "PiRoTech (Plastic Pyrolysis Technology) adalah sistem pemantauan dan pengendalian proses pirolisis plastik menjadi bahan bakar cair secara real-time berbasis IoT. Dikembangkan oleh Program Studi Teknologi Rekayasa Komputer Sekolah Vokasi IPB University.",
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
    title: "PiRoTech - Alat Pirolisis IoT | Sekolah Vokasi IPB",
    description: "Pemantauan dan pengendalian proses pirolisis plastik menjadi bahan bakar cair secara real-time berbasis IoT oleh Teknologi Rekayasa Komputer SV IPB.",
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
    title: "PiRoTech - Alat Pirolisis IoT | Sekolah Vokasi IPB",
    description: "Sistem pirolisis plastik menjadi bahan bakar cair real-time berbasis IoT. Dikembangkan oleh Sekolah Vokasi IPB.",
    images: ["/icon.png"],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/icon.png",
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
      className={`${jakarta.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-app-bg text-foreground">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
