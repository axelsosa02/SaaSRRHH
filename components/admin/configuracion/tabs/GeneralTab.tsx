'use client'

import React from 'react'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Loader2, ImageIcon, CreditCard } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { SectionCard, FormLabelWithCounter, FormActions } from '../shared'
import { ALL_NAV_ITEMS } from '@/components/landing/Navbar'
import { MercadoPagoConnect } from '@/components/admin/MercadoPagoConnect'

interface GeneralTabProps {
    generalForm: any
    onSaveGeneral: (data: any) => Promise<void>
    logoUrl: string
    uploadingLogo: boolean
    handleLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>
    isNavRestricted: boolean
    navItemsSelected: string[]
    setNavItemsSelected: React.Dispatch<React.SetStateAction<string[]>>
    onSaveNavItems: () => Promise<void>
    savingNav: boolean
    cobroPostulacion: boolean
    setCobroPostulacion: React.Dispatch<React.SetStateAction<boolean>>
    montoPostulacion: number
    setMontoPostulacion: React.Dispatch<React.SetStateAction<number>>
    savingCobro: boolean
    setSavingCobro: React.Dispatch<React.SetStateAction<boolean>>
    updateOrgPago: (cobro: boolean, monto: number) => Promise<void>
    mpConnected: boolean
    mpUserId: string | null
    generatingLink: boolean
    setGeneratingLink: React.Dispatch<React.SetStateAction<boolean>>
    generatedLink: string
    setGeneratedLink: React.Dispatch<React.SetStateAction<string>>
}

export const GeneralTab = ({
    generalForm,
    onSaveGeneral,
    logoUrl,
    uploadingLogo,
    handleLogoUpload,
    isNavRestricted,
    navItemsSelected,
    setNavItemsSelected,
    onSaveNavItems,
    savingNav,
    cobroPostulacion,
    setCobroPostulacion,
    montoPostulacion,
    setMontoPostulacion,
    savingCobro,
    setSavingCobro,
    updateOrgPago,
    mpConnected,
    mpUserId,
    generatingLink,
    setGeneratingLink,
    generatedLink,
    setGeneratedLink,
}: GeneralTabProps) => {
    return (
        <>
            <Form {...generalForm}>
                <form onSubmit={generalForm.handleSubmit(onSaveGeneral)} className="flex flex-col gap-4">
                    <SectionCard title="Datos de la organización" desc="Información general usada en toda la plataforma.">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={generalForm.control}
                                name="nombre"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabelWithCounter label="Nombre" current={field.value?.length} max={100} />
                                        <FormControl>
                                            <Input {...field} maxLength={100} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={generalForm.control}
                                name="email_contacto"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email de contacto</FormLabel>
                                        <FormControl>
                                            <Input {...field} type="email" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={generalForm.control}
                            name="whatsapp"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabelWithCounter label="WhatsApp" current={field.value?.length} max={20} optional />
                                    <FormControl>
                                        <Input {...field} maxLength={20} placeholder="+54 341 555 1234" />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={generalForm.control}
                                name="color_primario"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Color primario</FormLabel>
                                        <FormControl>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="color"
                                                    value={field.value}
                                                    onChange={(e) => field.onChange(e.target.value)}
                                                    className="w-9 h-9 rounded-md border cursor-pointer"
                                                />
                                                <Input {...field} placeholder="#1E3A5F" />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={generalForm.control}
                                name="color_secundario"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Color secundario</FormLabel>
                                        <FormControl>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="color"
                                                    value={field.value}
                                                    onChange={(e) => field.onChange(e.target.value)}
                                                    className="w-9 h-9 rounded-md border cursor-pointer"
                                                />
                                                <Input {...field} placeholder="#378ADD" />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </SectionCard>

                    <SectionCard title="Logo" desc="PNG, SVG, JPG o WEBP · máx. 2 MB">
                        <label className="cursor-pointer block">
                            <div className="border-2 border-dashed rounded-xl p-8 text-center hover:border-primary/50 hover:bg-muted/30 transition-colors">
                                {uploadingLogo ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                        <p className="text-sm text-muted-foreground">Subiendo logo...</p>
                                    </div>
                                ) : logoUrl ? (
                                    <div className="flex flex-col items-center gap-3">
                                        <img src={logoUrl} alt="Logo" className="h-16 object-contain" />
                                        <p className="text-xs text-primary">Click para reemplazar</p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                                            <ImageIcon className="h-6 w-6 text-primary" />
                                        </div>
                                        <p className="text-sm font-medium">Subir logo</p>
                                        <p className="text-xs text-muted-foreground">PNG · SVG · JPG · máx. 2 MB</p>
                                    </div>
                                )}
                            </div>
                            <input
                                type="file"
                                className="hidden"
                                accept=".png,.svg,.jpg,.jpeg,.webp"
                                onChange={handleLogoUpload}
                                disabled={uploadingLogo}
                            />
                        </label>
                    </SectionCard>

                    <FormActions form={generalForm} onReset={() => generalForm.reset()} />
                </form>
            </Form>

            {/* ── Card de navegación ── */}
            <SectionCard
                title={
                    <div className="flex items-center gap-2">
                        <span>Menú de navegación</span>
                        {isNavRestricted && (
                            <span className="text-[9px] bg-amber-500/10 text-amber-600 px-1.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider">
                                Pro
                            </span>
                        )}
                    </div>
                }
                desc="Elegí qué ítems se muestran en la barra de navegación de tu landing."
            >
                <div className={`flex flex-col gap-3 ${isNavRestricted ? 'pointer-events-none opacity-50 cursor-not-allowed' : ''}`}>
                    {ALL_NAV_ITEMS.map((item) => (
                        <label key={item.id} className="flex items-center gap-3 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                disabled={isNavRestricted}
                                checked={navItemsSelected.includes(item.id)}
                                onChange={(e) => {
                                    if (e.target.checked) {
                                        setNavItemsSelected((prev) => [...prev, item.id])
                                    } else {
                                        setNavItemsSelected((prev) => prev.filter((id) => id !== item.id))
                                    }
                                }}
                                className="h-4 w-4 rounded border-gray-300 text-primary"
                            />
                            <span className="text-sm font-medium">{item.label}</span>
                        </label>
                    ))}
                </div>
                <div className="flex justify-end mt-4">
                    <Button onClick={onSaveNavItems} disabled={savingNav || isNavRestricted}>
                        {savingNav && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        Guardar navegación
                    </Button>
                </div>
            </SectionCard>

            {/* ── Card de cobro (fuera del form para guardado independiente) ── */}
            <SectionCard
                title="Cobro por postulación"
                desc="Activá esta opción si querés cobrar un arancel a los candidatos antes de acceder al formulario de postulación (via Mercado Pago)."
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div
                            className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                                cobroPostulacion ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                            }`}
                        >
                            <CreditCard className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-sm font-medium">{cobroPostulacion ? 'Pago requerido' : 'Acceso gratuito'}</p>
                            <p className="text-xs text-muted-foreground">
                                {cobroPostulacion
                                    ? `Los candidatos deben abonar $${montoPostulacion.toLocaleString('es-AR')} ARS para postularse.`
                                    : 'Los candidatos acceden al formulario directamente sin pagar.'}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        disabled={savingCobro}
                        onClick={async () => {
                            const nuevoValor = !cobroPostulacion
                            setSavingCobro(true)
                            try {
                                await updateOrgPago(nuevoValor, montoPostulacion)
                                setCobroPostulacion(nuevoValor)
                                toast.success(nuevoValor ? 'Pago habilitado' : 'Acceso gratuito habilitado')
                            } catch {
                                toast.error('Error al guardar')
                            } finally {
                                setSavingCobro(false)
                            }
                        }}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 ${
                            cobroPostulacion ? 'bg-primary' : 'bg-muted-foreground/30'
                        }`}
                        role="switch"
                        aria-checked={cobroPostulacion}
                    >
                        {savingCobro ? (
                            <Loader2 className="absolute left-1/2 -translate-x-1/2 h-3 w-3 animate-spin text-white" />
                        ) : (
                            <span
                                className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                                    cobroPostulacion ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        )}
                    </button>
                </div>

                {cobroPostulacion && (
                    <div className="mt-4 pt-4 border-t border-border space-y-3">
                        <div>
                            <label htmlFor="monto-postulacion" className="text-sm font-medium">
                                Monto a cobrar (ARS)
                            </label>
                            <p className="text-xs text-muted-foreground mb-2">
                                Ingresá el monto que los candidatos deberán pagar para acceder al formulario de postulación.
                            </p>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                                    <Input
                                        id="monto-postulacion"
                                        type="number"
                                        min={100}
                                        step={100}
                                        value={montoPostulacion}
                                        onChange={(e) => setMontoPostulacion(Number(e.target.value))}
                                        className="pl-7"
                                    />
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={savingCobro}
                                    onClick={async () => {
                                        if (montoPostulacion < 100) {
                                            toast.error('El monto mínimo es $100 ARS')
                                            return
                                        }
                                        setSavingCobro(true)
                                        try {
                                            await updateOrgPago(cobroPostulacion, montoPostulacion)
                                            toast.success(`Monto actualizado a $${montoPostulacion.toLocaleString('es-AR')} ARS`)
                                        } catch {
                                            toast.error('Error al guardar el monto')
                                        } finally {
                                            setSavingCobro(false)
                                        }
                                    }}
                                >
                                    {savingCobro ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar monto'}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </SectionCard>

            {/* ── Widget de Mercado Pago ── */}
            {cobroPostulacion && <MercadoPagoConnect mpConnected={mpConnected} mpUserId={mpUserId} />}

            {/* ── Links de cortesía (Bypass de pago) ── */}
            {cobroPostulacion && (
                <SectionCard
                    title="Links de postulación de cortesía (Bypass de pago)"
                    desc="Si un candidato ya pagó pero tuvo un problema técnico (como cerrar la ventana o perder la sesión), podés generarle un link único para que se postule de forma gratuita. Este link es de un solo uso y expira en 24 horas."
                >
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                onClick={async () => {
                                    setGeneratingLink(true)
                                    try {
                                        const res = await fetch('/api/admin/payments/free-token', { method: 'POST' })
                                        const data = await res.json()
                                        if (data.success) {
                                            const url = `${window.location.origin}/${data.slug}/postularse?token=${data.token}`
                                            setGeneratedLink(url)
                                            toast.success('Link generado exitosamente')
                                        } else {
                                            toast.error(data.error || 'Error al generar link')
                                        }
                                    } catch {
                                        toast.error('Error de red al generar link')
                                    } finally {
                                        setGeneratingLink(false)
                                    }
                                }}
                                disabled={generatingLink}
                                className="w-fit"
                            >
                                {generatingLink && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                Generar link de cortesía
                            </Button>
                            {generatedLink && (
                                <Button type="button" variant="outline" onClick={() => setGeneratedLink('')}>
                                    Limpiar
                                </Button>
                            )}
                        </div>

                        {generatedLink && (
                            <div className="flex items-center gap-2 p-3 bg-muted rounded-xl border">
                                <input
                                    type="text"
                                    readOnly
                                    value={generatedLink}
                                    className="flex-1 bg-transparent text-xs outline-none select-all font-mono"
                                />
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => {
                                        navigator.clipboard.writeText(generatedLink)
                                        toast.success('Copiado al portapapeles')
                                    }}
                                >
                                    Copiar
                                </Button>
                            </div>
                        )}
                    </div>
                </SectionCard>
            )}
        </>
    )
}
