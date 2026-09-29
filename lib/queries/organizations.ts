import { createClientServer } from '@/lib/supabase/server'

export async function getPublicOrganizationsForSitemap() {
    const supabase = await createClientServer()

    const { data, error } = await supabase
        .from('organizations')
        .select('slug, created_at')
        .eq('activo', true)

    if (error) {
        console.error('Error fetching public organizations for sitemap:', error)
        return []
    }

    return data
}

export async function getOrganizationBySlug(slug: string) {
    const supabase = await createClientServer()

    const { data, error } = await supabase
        .from('organizations')
        .select(`
            *,
            plan:plans(*),
            landing_sections (*)
        `)
        .eq('slug', slug)
        .eq('activo', true)
        .order('order', { foreignTable: 'landing_sections', ascending: true })
        .maybeSingle()

    if (error) {
        console.error('Error fetching organization:', error)
        return null
    }

    return data
}
