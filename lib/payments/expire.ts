import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Marca como 'expirado' todos los pagos que llevan más de EXPIRY_HOURS
 * en estado 'pendiente' con mp_payment_id NULL (nunca completaron el pago).
 *
 * Retorna la cantidad de registros expirados.
 */
export async function expireOrphanedPayments(expiryHours = 48): Promise<number> {
    const supabase = createAdminClient()

    const expiryDate = new Date()
    expiryDate.setHours(expiryDate.getHours() - expiryHours)

    const { data, error } = await supabase
        .from('payments')
        .update({ estado: 'expirado' })
        .eq('estado', 'pendiente')
        .is('mp_payment_id', null)
        .lt('created_at', expiryDate.toISOString())
        .select('id')

    if (error) throw error

    return data?.length ?? 0
}
