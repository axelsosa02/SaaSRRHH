import { SITE_URL } from '@/lib/config/site'

export const GLOBAL_SOCIAL_IMAGE_URL = new URL('/social-image', SITE_URL).toString()

export function getSocialImageUrl(logoUrl: string | null) {
    if (!logoUrl) return GLOBAL_SOCIAL_IMAGE_URL

    try {
        const url = new URL(logoUrl)
        return url.protocol === 'https:' ? url.toString() : GLOBAL_SOCIAL_IMAGE_URL
    } catch {
        return GLOBAL_SOCIAL_IMAGE_URL
    }
}
