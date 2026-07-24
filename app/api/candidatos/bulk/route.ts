import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Máximo de candidatos por lote
const MAX_BATCH = 500

export interface BulkCandidateInput {
    nombre: string
    apellido: string
    email: string
    telefono?: string
    area?: string
    localidad?: string
    provincia?: string
    resumen?: string
    disponibilidad_nombre?: string   // nombre textual → se resuelve a ID
    experiencia_nombre?: string      // nombre textual → se resuelve a ID
    cv_archivo?: string              // nombre del archivo en el ZIP (informativo)
    _rowIndex?: number               // índice original en el archivo, para el reporte
}

export interface BulkCandidateResult {
    insertados: number
    omitidos: { email: string; fila?: number }[]
    errores: { fila?: number; email?: string; motivo: string }[]
    ids: { email: string; id: string }[]  // para hacer upload de CVs después
}

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { candidates, orgId } = body as {
            candidates: BulkCandidateInput[]
            orgId: string
        }

        if (!orgId || !Array.isArray(candidates) || candidates.length === 0) {
            return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
        }

        if (candidates.length > MAX_BATCH) {
            return NextResponse.json(
                { error: `Máximo ${MAX_BATCH} candidatos por importación` },
                { status: 400 }
            )
        }

        const supabase = createAdminClient()

        // ── Verificar plan Pro o Agency ────────────────────────────────────────
        const { data: org } = await supabase
            .from('organizations')
            .select('plans(name, max_candidates)')
            .eq('id', orgId)
            .single()

        const plan = org?.plans as unknown as { name: string; max_candidates: number | null } | null

        if (!plan || !['pro', 'agency'].includes(plan.name)) {
            return NextResponse.json(
                { error: 'La importación masiva requiere un plan Pro o Agency.' },
                { status: 403 }
            )
        }

        // ── Verificar cupo disponible ──────────────────────────────────────────
        if (plan.max_candidates !== null) {
            const { count: currentCount } = await supabase
                .from('candidates')
                .select('*', { count: 'exact', head: true })
                .eq('org_id', orgId)

            const cupoDisponible = plan.max_candidates - (currentCount ?? 0)
            if (cupoDisponible <= 0) {
                return NextResponse.json(
                    { error: 'No tenés cupo disponible para importar candidatos.' },
                    { status: 403 }
                )
            }
            // Recortar el lote si supera el cupo
            if (candidates.length > cupoDisponible) {
                candidates.splice(cupoDisponible)
            }
        }

        // ── Resolver disponibilidad y experiencia por nombre ───────────────────
        const [{ data: availabilities }, { data: experiences }] = await Promise.all([
            supabase.from('availabilities').select('id, nombre').eq('org_id', orgId),
            supabase.from('experiences').select('id, nombre').eq('org_id', orgId),
        ])

        const availMap = new Map(
            (availabilities ?? []).map(a => [a.nombre.toLowerCase().trim(), a.id])
        )
        const expMap = new Map(
            (experiences ?? []).map(e => [e.nombre.toLowerCase().trim(), e.id])
        )

        // ── Obtener emails ya existentes en la org ─────────────────────────────
        const incomingEmails = candidates.map(c => c.email?.toLowerCase().trim()).filter(Boolean)
        const { data: existing } = await supabase
            .from('candidates')
            .select('email')
            .eq('org_id', orgId)
            .in('email', incomingEmails)

        const existingEmails = new Set((existing ?? []).map(c => c.email.toLowerCase().trim()))

        // ── Procesar cada candidato ────────────────────────────────────────────
        const result: BulkCandidateResult = {
            insertados: 0,
            omitidos: [],
            errores: [],
            ids: [],
        }

        for (const candidate of candidates) {
            const email = candidate.email?.toLowerCase().trim()
            const fila = candidate._rowIndex

            // Validación básica
            if (!candidate.nombre?.trim() || !candidate.apellido?.trim() || !email) {
                result.errores.push({ fila, email, motivo: 'Nombre, apellido o email faltante' })
                continue
            }

            // Email duplicado → skip
            if (existingEmails.has(email)) {
                result.omitidos.push({ email, fila })
                continue
            }

            // Resolver IDs de lookup
            const availability_id = candidate.disponibilidad_nombre
                ? availMap.get(candidate.disponibilidad_nombre.toLowerCase().trim()) ?? null
                : null

            const experiencie_id = candidate.experiencia_nombre
                ? expMap.get(candidate.experiencia_nombre.toLowerCase().trim()) ?? null
                : null

            const { data: inserted, error: insertError } = await supabase
                .from('candidates')
                .insert({
                    org_id: orgId,
                    nombre: candidate.nombre.trim(),
                    apellido: candidate.apellido.trim(),
                    email,
                    telefono: candidate.telefono?.trim() || null,
                    area: candidate.area?.trim() || null,
                    localidad: candidate.localidad?.trim() || null,
                    provincia: candidate.provincia?.trim() || null,
                    resumen: candidate.resumen?.trim() || null,
                    availability_id,
                    experiencie_id,
                    cv_url: null,
                    estado_global: 'activo',
                    pago_requerido: false,
                })
                .select('id, email')
                .single()

            if (insertError || !inserted) {
                result.errores.push({ fila, email, motivo: insertError?.message ?? 'Error al insertar' })
            } else {
                result.insertados++
                result.ids.push({ email: inserted.email, id: inserted.id })
                existingEmails.add(email) // evitar duplicados dentro del mismo lote
            }
        }

        return NextResponse.json(result)
    } catch (err: any) {
        console.error('[bulk] Error:', err)
        return NextResponse.json({ error: err.message || 'Error interno' }, { status: 500 })
    }
}
