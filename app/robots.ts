import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/config/site'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: [
                '/admin/',
                '/login',
                '/update-password',
                '/api/',
                '/*/pago',
            ],
        },
        sitemap: new URL('/sitemap.xml', SITE_URL).toString(),
    }
}
