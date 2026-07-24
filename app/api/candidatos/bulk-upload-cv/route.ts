import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(req: Request) {
    try {
        const formData = await req.formData()
        const file = formData.get('file') as File | null
        const candidateId = formData.get('candidateId') as string | null
        const orgId = formData.get('orgId') as string | null

        if (!file || !candidateId || !orgId) {
            return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
        }

        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ]

        // Fallback: inferir MIME type desde la extensión si viene vacío (ej: blobs de JSZip)
        let fileType = file.type
        if (!fileType) {
            const extName = file.name.split('.').pop()?.toLowerCase()
            const extMime: Record<string, string> = {
                pdf: 'application/pdf',
                doc: 'application/msword',
                docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            }
            fileType = extMime[extName ?? ''] ?? ''
        }

        if (!allowedTypes.includes(fileType)) {
            return NextResponse.json({ error: 'Solo PDF o DOCX' }, { status: 400 })
        }

        if (file.size > 5 * 1024 * 1024) {
            return NextResponse.json({ error: 'Máx. 5 MB por CV' }, { status: 400 })
        }

        const supabase = createAdminClient()

        // Mismo path que usa CurriculumTab.tsx para consistencia
        const ext = file.name.split('.').pop() ?? 'pdf'
        const path = `cv/${orgId}/${candidateId}/cv_${Date.now()}.${ext}`

        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        const { error: uploadError } = await supabase.storage
            .from('documents')
            .upload(path, buffer, {
                contentType: fileType,
                upsert: true,
            })

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage.from('documents').getPublicUrl(path)

        // Actualizar el candidato con la URL del CV
        const { error: updateError } = await supabase
            .from('candidates')
            .update({ cv_url: urlData.publicUrl })
            .eq('id', candidateId)

        if (updateError) throw updateError

        return NextResponse.json({ cv_url: urlData.publicUrl })
    } catch (err: any) {
        console.error('[bulk-upload-cv] Error:', err)
        return NextResponse.json({ error: err.message || 'Error al subir CV' }, { status: 500 })
    }
}
