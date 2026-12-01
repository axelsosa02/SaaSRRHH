import { getUser } from "@/actions/auth/getUser";
import { createClient } from "@/lib/supabase/client"
import { checkJobLimit } from "@/lib/services/plan-limits";
import { JobInput } from "@/types/forms";

async function getCurrentOrgId() {
    const supabase = createClient()
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) throw new Error("No se encontró el usuario")

    const { data: profile } = await supabase
        .from('users')
        .select('org_id')
        .eq('id', userData.user.id)
        .single()

    if (!profile?.org_id) throw new Error("No se encontró la organización")

    return { supabase, orgId: profile.org_id }
}

export async function createJob(data: JobInput) {
    const { supabase, orgId } = await getCurrentOrgId()

    const { error } = await supabase.from('jobs').insert({
        org_id: orgId,
        titulo: data.titulo,
        descripcion: data.descripcion,
        area: data.area,
        modalidad: data.modalidad,
        localidad: data.localidad,
        visibility: data.visibility ?? true,
        fecha_limite: data.fecha_limite,
        activo: true,
    })

    if (error) throw error
}

export async function updateJob(id: string, data: JobInput) {
    const supabase = createClient()

    const userData = await getUser()

    if (!userData?.id) throw new Error("No se encontró el usuario")

    const { data: profile } = await supabase
        .from('users')
        .select('org_id')
        .eq('id', userData.id)
        .single()

    if (!profile?.org_id) throw new Error("No se encontró la organización")

    const { error } = await supabase.from('jobs').update({
        org_id: profile.org_id,
        titulo: data.titulo,
        descripcion: data.descripcion,
        area: data.area,
        modalidad: data.modalidad,
        localidad: data.localidad,
        visibility: data.visibility,
    }).eq('id', id).eq('org_id', profile.org_id)

    if (error) throw error
}

export async function toggleJobVisibility(id: string, visibility: boolean) {
    const { supabase, orgId } = await getCurrentOrgId()

    //hacemos el update de la visibilidad del puesto (solo si pertenece a la org)
    const { error } = await supabase
        .from('jobs')
        .update({ visibility })
        .eq('id', id)
        .eq('org_id', orgId)

    if (error) throw error
}

export type ArchiveJobResult =
    | { ok: true }
    | { ok: false; reason: 'plan_limit'; limit: number | null; planName: string }

/**
 * Archiva (activo = false) o restaura (activo = true) un puesto conservando toda su información.
 * Al restaurar valida el límite de puestos activos del plan de la organización.
 */
export async function setJobActiveStatus(id: string, activo: boolean): Promise<ArchiveJobResult> {
    const { supabase, orgId } = await getCurrentOrgId()

    if (activo) {
        const check = await checkJobLimit(orgId)
        if (!check.allowed) {
            return {
                ok: false,
                reason: 'plan_limit',
                limit: check.limit,
                planName: check.planName,
            }
        }
    }

    const { error } = await supabase
        .from('jobs')
        .update({ activo })
        .eq('id', id)
        .eq('org_id', orgId)

    if (error) throw error

    return { ok: true }
}