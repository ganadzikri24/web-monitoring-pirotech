import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hubungi Kami',
  description: 'Hubungi tim pengembang PiRoTech (Plastic Pyrolysis Technology) dari Program Studi Teknologi Rekayasa Komputer Sekolah Vokasi IPB University.',
};

export default function HubungiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
