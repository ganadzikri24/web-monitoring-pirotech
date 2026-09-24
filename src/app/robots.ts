import { MetadataRoute } from 'next'
 
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/dashboard',
        '/dashboard/',
        '/log-activity',
        '/notifikasi',
        '/overview',
        '/pengaturan',
        '/profil',
        '/login'
      ],
    },
    sitemap: 'https://pirotech.id/sitemap.xml',
  }
}
