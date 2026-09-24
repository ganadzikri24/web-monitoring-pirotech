import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Panduan Penggunaan',
  description: 'Panduan penggunaan lengkap untuk sistem pemantauan dan pengendalian proses pirolisis plastik (PiRoTech).',
};

export default function PanduanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
