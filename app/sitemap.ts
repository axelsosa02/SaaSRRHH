import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/config/site'
import { getPublicOrganizationsForSitemap } from '@/lib/queries/organizations'
import { getPublicJobsForSitemap } from '@/lib/queries/jobs'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [organizations, jobs] = await Promise.all([
        getPublicOrganizationsForSitemap(),
        getPublicJobsForSitemap(),
    ])

    return [
        { url: SITE_URL },
        ...organizations.map(organization => ({
            url: new URL(`/${organization.slug}`, SITE_URL).toString(),
            ...(organization.created_at && { lastModified: new Date(organization.created_at) }),
        })),
        ...jobs.flatMap(job => {
            if (!job.organizations) return []

            return [{
                url: new URL(`/${job.organizations.slug}/vacantes/${job.id}`, SITE_URL).toString(),
                ...(job.created_at && { lastModified: new Date(job.created_at) }),
            }]
        }),
    ]
}
