import { createClientServer } from '@/lib/supabase/server'

type PublicSitemapJob = {
    id: string
    created_at: string | null
    organizations: { slug: string } | null
}

function getCurrentDateInArgentina() {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Argentina/Buenos_Aires',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date())

    const year = parts.find(part => part.type === 'year')?.value
    const month = parts.find(part => part.type === 'month')?.value
    const day = parts.find(part => part.type === 'day')?.value

    if (!year || !month || !day) {
        throw new Error('No se pudo calcular la fecha actual de Argentina')
    }

    return `${year}-${month}-${day}`
}

export async function getActiveJobsByOrg(orgId: string) {
    const supabase = await createClientServer()
    const currentDate = getCurrentDateInArgentina()

    const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('org_id', orgId)
        .eq('visibility', true)
        .eq('activo', true)
        .or(`fecha_limite.is.null,fecha_limite.gte.${currentDate}`)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching jobs:', error)
        return []
    }

    return data
}

export async function getPublicJobByIdForOrg(id: string, orgId: string) {
    const supabase = await createClientServer()
    const currentDate = getCurrentDateInArgentina()

    const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', id)
        .eq('org_id', orgId)
        .eq('visibility', true)
        .eq('activo', true)
        .or(`fecha_limite.is.null,fecha_limite.gte.${currentDate}`)
        .maybeSingle()

    if (error) {
        console.error('Error fetching job:', error)
        return null
    }

    return data
}

export async function getPublicJobsForSitemap(): Promise<PublicSitemapJob[]> {
    const supabase = await createClientServer()
    const currentDate = getCurrentDateInArgentina()

    const { data, error } = await supabase
        .from('jobs')
        .select('id, created_at, organizations!inner(slug)')
        .eq('visibility', true)
        .eq('activo', true)
        .eq('organizations.activo', true)
        .or(`fecha_limite.is.null,fecha_limite.gte.${currentDate}`)

    if (error) {
        console.error('Error fetching public jobs for sitemap:', error)
        return []
    }

    return data as PublicSitemapJob[]
}
