import { NextRequest, NextResponse } from 'next/server'
import { expireOrphanedPayments } from '@/lib/payments/expire'

/**
 * GET /api/cron/cleanup-payments
 *
 * Llamado por Vercel Cron una vez al día.
 * Marca como 'expirado' todos los pagos pendientes con mp_payment_id NULL
 * que tienen más de 48 horas de antigüedad (candidatos que nunca completaron el pago).
 *
 * Protegido con CRON_SECRET para evitar llamadas externas no autorizadas.
 */
export async function GET(request: NextRequest) {
    // Verificar el header de autorización que Vercel envía automáticamente
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        console.error('[cron/cleanup-payments] Unauthorized request')
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const expired = await expireOrphanedPayments(48)

        console.log(`[cron/cleanup-payments] ✅ ${expired} pagos huérfanos marcados como 'expirado'`)

        return NextResponse.json({
            ok: true,
            expired,
            timestamp: new Date().toISOString(),
        })
    } catch (error) {
        console.error('[cron/cleanup-payments] Error:', error)
        return NextResponse.json(
            { error: 'Error al limpiar pagos expirados' },
            { status: 500 }
        )
    }
}
