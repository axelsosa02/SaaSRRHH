'use client'

import { useState, useMemo } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Settings, Loader2, ImageIcon, CreditCard } from 'lucide-react'
import { MercadoPagoConnect } from '@/components/admin/MercadoPagoConnect'
import { toast } from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { cn } from '@/lib/utils'
import { upsertSection } from '@/lib/services/configuracion landing/landingSections'
import { updateOrgGeneral, updateOrgLogo, updateOrgEmails, updateOrgPago, uploadSectionImage, updateOrgNavItems, type OrgConfig } from '@/lib/services/configuracion landing/organizacion'
import { ALL_NAV_ITEMS } from '@/components/landing/Navbar'
import { SectionPreview } from '@/components/admin/SectionPreview'
// En tus imports
import type {
    SectionMap,
    HeroContent,
    QuienesSomosContent,
    ComoPostularseContent,
    ContactoContent,
    FooterContent,
    ServiciosContent
} from '@/types/landingSections'


/**
 * Tipos de pestañas disponibles en el panel de configuración
 */
type Tab = 'general' | 'hero' | 'quienes_somos' | 'como_postularse' | 'servicios' | 'contacto' | 'emails'

/**
 * Definición de las pestañas para la navegación del panel
 */
const TABS: { id: Tab; label: string }[] = [
    { id: 'general', label: 'General' },
    { id: 'hero', label: 'Hero' },
    { id: 'quienes_somos', label: 'Quiénes somos' },
    { id: 'como_postularse', label: 'Cómo postularse' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'contacto', label: 'Contacto y footer' },
    { id: 'emails', label: 'Correos automáticos' },
]

import { FormLabelWithCounter, SectionCard, FormActions } from './configuracion/shared'
import { GeneralTab } from './configuracion/tabs/GeneralTab'
import { HeroTab } from './configuracion/tabs/HeroTab'
import { QuienesSomosTab } from './configuracion/tabs/QuienesSomosTab'
import { ComoPostularseTab } from './configuracion/tabs/ComoPostularseTab'
import { ServiciosTab } from './configuracion/tabs/ServiciosTab'
import { ContactoTab } from './configuracion/tabs/ContactoTab'
import { EmailsTab } from './configuracion/tabs/EmailsTab'

// ─── ESQUEMAS DE VALIDACIÓN (Zod) ──────────────────────────────────────────────
// Se definen por separado para mantener la claridad y facilitar la inferencia de tipos.

/** Esquema para datos básicos y colores de marca de la organización */
const generalSchema = z.object({
    nombre: z.string().min(1, 'Requerido').max(100, 'Máximo 100 caracteres'),
    email_contacto: z.string().email('Email inválido'),
    whatsapp: z.string().max(20, 'Máximo 20 caracteres').optional(),
    color_primario: z.string().min(1, 'Requerido'),
    color_secundario: z.string().min(1, 'Requerido'),
})

const heroSchema = z.object({
    title: z.string().min(1, 'Requerido').max(50, 'Máximo 50 caracteres'),
    subtitle: z.string().max(120, 'Máximo 120 caracteres').optional(),
    cta_text: z.string().min(1, 'Requerido').max(20, 'Máximo 20 caracteres'),
    cta_url: z.string().optional(),
    cta_secondary_text: z.string().max(20, 'Máximo 20 caracteres').optional(),
    cta_secondary_url: z.string().optional(),
    cta_tertiary_text: z.string().max(60, 'Máximo 60 caracteres').optional(),
    background_image: z.string().optional(),
    bg_color: z.string().optional(),
    text_color: z.string().optional(),
})

const quienesSomosCardSchema = z.object({
    title: z.string().min(1, 'Requerido').max(40, 'Máximo 40 caracteres'),
    description: z.string().min(1, 'Requerido').max(150, 'Máximo 150 caracteres'),
})

const quienesSomosSchema = z.object({
    title: z.string().min(1, 'Requerido').max(60, 'Máximo 60 caracteres'),
    description: z.string().min(1, 'Requerido').max(600, 'Máximo 600 caracteres'),
    description_two: z.string().max(600, 'Máximo 600 caracteres').optional(),
    image: z.string().optional(),
    cards: z.array(quienesSomosCardSchema),
    bg_color: z.string().optional(),
    text_color: z.string().optional(),
})

const comoPostularseSchema = z.object({
    title: z.string().min(1, 'Requerido').max(60, 'Máximo 60 caracteres'),
    step1_titulo: z.string().min(1, 'Requerido').max(50, 'Máximo 50 caracteres'),
    step1_descripcion: z.string().min(1, 'Requerido').max(200, 'Máximo 200 caracteres'),
    step2_titulo: z.string().min(1, 'Requerido').max(50, 'Máximo 50 caracteres'),
    step2_descripcion: z.string().min(1, 'Requerido').max(200, 'Máximo 200 caracteres'),
    step3_titulo: z.string().min(1, 'Requerido').max(50, 'Máximo 50 caracteres'),
    step3_descripcion: z.string().min(1, 'Requerido').max(200, 'Máximo 200 caracteres'),
    step4_titulo: z.string().max(50, 'Máximo 50 caracteres').optional(),
    step4_descripcion: z.string().max(200, 'Máximo 200 caracteres').optional(),
    bg_color: z.string().optional(),
    text_color: z.string().optional(),
})

const contactoSchema = z.object({
    email: z.string().email('Email inválido'),
    telefono: z.string().max(30, 'Máximo 30 caracteres').optional(),
    direccion: z.string().max(100, 'Máximo 100 caracteres').optional(),
    horario: z.string().max(100, 'Máximo 100 caracteres').optional(),
    footer_texto: z.string().max(300, 'Máximo 300 caracteres').optional(),
    bg_color: z.string().optional(),
    text_color: z.string().optional(),
})

const serviciosItemSchema = z.object({
    title: z.string().min(1, 'Requerido').max(60, 'Máximo 60 caracteres'),
    description: z.string().min(1, 'Requerido').max(300, 'Máximo 300 caracteres'),
    image: z.string().optional(),
    cta_text: z.string().max(30, 'Máximo 30 caracteres').optional(),
    cta_url: z.string().optional(),
})

const serviciosSchema = z.object({
    title: z.string().min(1, 'Requerido').max(60, 'Máximo 60 caracteres'),
    subtitle: z.string().max(200, 'Máximo 200 caracteres').optional(),
    items: z.array(serviciosItemSchema).min(1, 'Agregá al menos un servicio'),
    bg_color: z.string().optional(),
    text_color: z.string().optional(),
})

const emailsSchema = z.object({
    mail_bienvenida_asunto: z.string().min(1, 'Requerido').max(100, 'Máximo 100 caracteres'),
    mail_bienvenida: z.string().min(1, 'Requerido').max(2000, 'Máximo 2000 caracteres'),
    mail_rechazo_asunto: z.string().min(1, 'Requerido').max(100, 'Máximo 100 caracteres'),
    mail_rechazo: z.string().min(1, 'Requerido').max(2000, 'Máximo 2000 caracteres'),
})

// ─── Tipos inferidos ──────────────────────────────────────────────────────────

type GeneralValues = z.infer<typeof generalSchema>
type HeroValues = z.infer<typeof heroSchema>
type QuienesSomosValues = z.infer<typeof quienesSomosSchema>
type ComoPostularseValues = z.infer<typeof comoPostularseSchema>
type ServiciosValues = z.infer<typeof serviciosSchema>
type ContactoValues = z.infer<typeof contactoSchema>
type EmailsValues = z.infer<typeof emailsSchema>

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
    org: OrgConfig
    sections: SectionMap
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getStr(obj: any, key: string): string {
    return obj?.[key] ?? ''
}

// ─── Componente principal ─────────────────────────────────────────────────────

/**
 * Componente Principal: ConfiguracionClient
 * Maneja la edición de toda la configuración de la organización y su landing page.
 * Utiliza react-hook-form con validación zod para cada sección.
 */
export function ConfiguracionClient({ org, sections }: Props) {
    // Estado para la navegación interna del panel
    const [activeTab, setActiveTab] = useState<Tab>('general')

    // Estado para el logo (permite actualización inmediata sin recargar)
    const [logoUrl, setLogoUrl] = useState<string | null>(org.logo_url)
    const [uploadingLogo, setUploadingLogo] = useState(false)

    // Estado para cobro por postulación
    const [cobroPostulacion, setCobroPostulacion] = useState<boolean>(org.cobro_postulacion ?? true)
    const [montoPostulacion, setMontoPostulacion] = useState<number>(org.monto_postulacion ?? 7000)
    const [savingCobro, setSavingCobro] = useState(false)

    // Estado para los ítems del navbar
    const [navItemsSelected, setNavItemsSelected] = useState<string[]>(
        org.nav_items && org.nav_items.length > 0
            ? org.nav_items
            : ALL_NAV_ITEMS.map(i => i.id)
    )
    const [savingNav, setSavingNav] = useState(false)

    // Estado para los links de cortesía generados
    const [generatedLink, setGeneratedLink] = useState<string>('')
    const [generatingLink, setGeneratingLink] = useState(false)

    // Estado MP (leído del server, actualizado por el widget)
    const mpConnected = org.mp_connected ?? false
    const mpUserId = org.mp_user_id ?? null

    // Desestructuración de las secciones de la landing para facilitar el acceso
    const hero = sections.hero as HeroContent | undefined
    const quienes = sections.quienes_somos as QuienesSomosContent | undefined
    const como = sections.como_postularse as ComoPostularseContent | undefined
    const servicios = sections.servicios as ServiciosContent | undefined
    const contacto = sections.contacto as ContactoContent | undefined
    const footer = sections.footer as FooterContent | undefined

    // Verifica si la pestaña está restringida por el plan
    const isTabRestricted = (tabId: Tab) => {
        const isLandingTab = ['hero', 'quienes_somos', 'como_postularse', 'servicios', 'contacto'].includes(tabId)
        return isLandingTab && org.plan?.has_custom_landing === false
    }

    //verificamos si la seccion de menu de navegacion es visible dependiendo el plan
    const isNavRestricted = org.plan?.has_custom_landing === false;

    // ── CONFIGURACIÓN DE FORMULARIOS ──────────────────────────────────────────
    // Cada formulario se inicializa con los valores actuales de la base de datos (org o sections).

    /** Formulario General (Nombre, Email, Colores) */
    const generalForm = useForm<GeneralValues>({
        resolver: zodResolver(generalSchema),
        defaultValues: {
            nombre: org.nombre || '',
            email_contacto: org.email_contacto || '',
            whatsapp: org.whatsapp || '',
            color_primario: org.color_primario || '#1E3A5F',
            color_secundario: org.color_secundario || '#378ADD',
        },
    })

    /** Formulario Hero (Sección principal de la landing) */
    const heroForm = useForm<HeroValues>({
        resolver: zodResolver(heroSchema),
        defaultValues: {
            title: getStr(hero, 'title'),
            subtitle: getStr(hero, 'subtitle'),
            cta_text: getStr(hero, 'cta_text') || 'Quiero postularme',
            cta_url: getStr(hero, 'cta_url'),
            cta_secondary_text: getStr(hero, 'cta_secondary_text'),
            cta_secondary_url: getStr(hero, 'cta_secondary_url'),
            cta_tertiary_text: getStr(hero, 'cta_tertiary_text'),
            background_image: getStr(hero, 'background_image'),
            bg_color: getStr(hero, 'bg_color') || '#ffffff',
            text_color: getStr(hero, 'text_color') || '#472825',
        },
    })

    /** Formulario Quiénes Somos */
    const quienesSomosForm = useForm<QuienesSomosValues>({
        resolver: zodResolver(quienesSomosSchema),
        defaultValues: {
            title: getStr(quienes, 'title'),
            description: getStr(quienes, 'description'),
            description_two: getStr(quienes, 'description_two'),
            image: getStr(quienes, 'image'),
            cards: quienes?.cards || [
                {
                    title: '',
                    description: '',
                },
            ],
            bg_color: getStr(quienes, 'bg_color') || '#ffffff',
            text_color: getStr(quienes, 'text_color') || '#472825',
        },
    })

    const { fields, append, remove } = useFieldArray({
        control: quienesSomosForm.control,
        name: "cards"
    })


    /** Formulario Pasos de Postulación (Estructura dinámica de steps) */
    const comoPostularseForm = useForm<ComoPostularseValues>({
        resolver: zodResolver(comoPostularseSchema),
        defaultValues: {
            title: getStr(como, 'title') || 'Cómo postularte',
            step1_titulo: como?.steps?.[0]?.titulo || 'Revisá las vacantes',
            step1_descripcion: como?.steps?.[0]?.descripcion || '',
            step2_titulo: como?.steps?.[1]?.titulo || 'Abonás el arancel',
            step2_descripcion: como?.steps?.[1]?.descripcion || '',
            step3_titulo: como?.steps?.[2]?.titulo || 'Completás el formulario',
            step3_descripcion: como?.steps?.[2]?.descripcion || '',
            step4_titulo: como?.steps?.[3]?.titulo || '',
            step4_descripcion: como?.steps?.[3]?.descripcion || '',
            bg_color: getStr(como, 'bg_color') || '',
            text_color: getStr(como, 'text_color') || '',
        },
    })

    /** Formulario Servicios */
    const serviciosForm = useForm<ServiciosValues>({
        resolver: zodResolver(serviciosSchema),
        defaultValues: {
            title: getStr(servicios, 'title') || 'Nuestros Servicios',
            subtitle: getStr(servicios, 'subtitle'),
            items: servicios?.items && servicios.items.length > 0
                ? servicios.items
                : [
                    { title: '', description: '', image: '', cta_text: 'Ver más', cta_url: '#' },
                    { title: '', description: '', image: '', cta_text: 'Ver más', cta_url: '#' },
                ],
            bg_color: getStr(servicios, 'bg_color') || '#fdfbf7',
            text_color: getStr(servicios, 'text_color') || '#472825',
        },
    })

    const { fields: serviciosFields, append: appendServicio, remove: removeServicio } = useFieldArray({
        control: serviciosForm.control,
        name: 'items',
    })

    /** Formulario Contacto y Footer */
    const contactoForm = useForm<ContactoValues>({
        resolver: zodResolver(contactoSchema),
        defaultValues: {
            email: getStr(contacto, 'email') || org.email_contacto || '',
            telefono: getStr(contacto, 'telefono'),
            direccion: getStr(contacto, 'direccion'),
            horario: getStr(contacto, 'horario'),
            footer_texto: getStr(footer, 'texto'),
            bg_color: getStr(contacto, 'bg_color') || '#fdfbf7',
            text_color: getStr(contacto, 'text_color') || '#472825',
        },
    })

    /** Formulario Correos Automáticos (Mensajes de bienvenida y rechazo) */
    const emailsForm = useForm<EmailsValues>({
        resolver: zodResolver(emailsSchema),
        defaultValues: {
            mail_bienvenida_asunto: org.mail_bienvenida_asunto || 'Recibimos tu postulación',
            mail_bienvenida: org.mail_bienvenida || `Hola [nombre],\n\nRecibimos tu postulación con éxito.\n\nSaludos,\n${org.nombre}`,
            mail_rechazo_asunto: org.mail_rechazo_asunto || 'Actualización sobre tu postulación',
            mail_rechazo: org.mail_rechazo || `Hola [nombre],\n\nLamentablemente no continuamos con tu candidatura.\n\nSaludos,\n${org.nombre}`,
        },
    })

    // ── VALORES EN TIEMPO REAL (watch) ────────────────────────────────────────
    const heroWatch = heroForm.watch()
    const quienesSomosWatch = quienesSomosForm.watch()
    const comoPostularseWatch = comoPostularseForm.watch()
    const serviciosWatch = serviciosForm.watch()
    const contactoWatch = contactoForm.watch()

    // Tabs que muestran preview de la landing
    const PREVIEW_TABS = ['hero', 'quienes_somos', 'como_postularse', 'servicios', 'contacto'] as const
    type PreviewTabType = typeof PREVIEW_TABS[number]
    const isPreviewTab = (tab: string): tab is PreviewTabType => PREVIEW_TABS.includes(tab as PreviewTabType)

    // Convertir los datos planos del form de pasos en el formato que espera ComoPostularseSection
    const comoPostularsePreviewData = {
        title: comoPostularseWatch.title,
        steps: [
            { numero: 1, titulo: comoPostularseWatch.step1_titulo, descripcion: comoPostularseWatch.step1_descripcion },
            { numero: 2, titulo: comoPostularseWatch.step2_titulo, descripcion: comoPostularseWatch.step2_descripcion },
            { numero: 3, titulo: comoPostularseWatch.step3_titulo, descripcion: comoPostularseWatch.step3_descripcion },
            ...(comoPostularseWatch.step4_titulo ? [{ numero: 4, titulo: comoPostularseWatch.step4_titulo, descripcion: comoPostularseWatch.step4_descripcion || '' }] : []),
        ],
        bg_color: comoPostularseWatch.bg_color,
        text_color: comoPostularseWatch.text_color,
    }

    // ── MANEJADORES DE GUARDADO (Handlers) ────────────────────────────────────
    // Se dividen por sección para permitir guardados parciales.

    /** Guarda información general en la tabla 'organizations' */
    const onSaveGeneral = async (data: GeneralValues) => {
        try {
            await updateOrgGeneral(data)
            toast.success('Información guardada')
        } catch { toast.error('Error al guardar') }
    }

    /** Guarda los ítems del navbar */
    const onSaveNavItems = async () => {
        setSavingNav(true)
        try {
            await updateOrgNavItems(navItemsSelected)
            toast.success('Navegación guardada')
        } catch { toast.error('Error al guardar la navegación') }
        finally { setSavingNav(false) }
    }

    /** Guarda/Actualiza la sección Hero en 'landing_sections' */
    const onSaveHero = async (data: HeroValues) => {
        try {
            await upsertSection('hero', data, 1)
            toast.success('Hero guardado')
        } catch { toast.error('Error al guardar') }
    }

    /** Guarda/Actualiza la sección Quiénes Somos en 'landing_sections' */
    const onSaveQuienesSomos = async (data: QuienesSomosValues) => {
        try {
            await upsertSection('quienes_somos', data, 2)
            toast.success('Quiénes somos guardado')
        } catch { toast.error('Error al guardar') }
    }

    /** Procesa y guarda los pasos de postulación (convirtiendo campos planos en array) */
    const onSaveComoPostularse = async (data: ComoPostularseValues) => {
        try {
            const steps = [
                { numero: 1, titulo: data.step1_titulo, descripcion: data.step1_descripcion },
                { numero: 2, titulo: data.step2_titulo, descripcion: data.step2_descripcion },
                { numero: 3, titulo: data.step3_titulo, descripcion: data.step3_descripcion },
                ...(data.step4_titulo ? [{ numero: 4, titulo: data.step4_titulo, descripcion: data.step4_descripcion || '' }] : []),
            ]
            await upsertSection('como_postularse', { title: data.title, steps, bg_color: data.bg_color, text_color: data.text_color }, 3)
            toast.success('Pasos guardados')
        } catch { toast.error('Error al guardar') }
    }

    /** Guarda/Actualiza la sección Servicios en 'landing_sections' */
    const onSaveServicios = async (data: ServiciosValues) => {
        try {
            await upsertSection('servicios', data, 3)
            toast.success('Servicios guardados')
        } catch { toast.error('Error al guardar') }
    }

    /** Guarda Contacto y Footer como dos secciones independientes en 'landing_sections' */
    const onSaveContacto = async (data: ContactoValues) => {
        try {
            await Promise.all([
                upsertSection('contacto', {
                    email: data.email,
                    telefono: data.telefono,
                    direccion: data.direccion,
                    horario: data.horario,
                    bg_color: data.bg_color,
                    text_color: data.text_color,
                }, 4),
                upsertSection('footer', { texto: data.footer_texto || '' }, 5),
            ])
            toast.success('Contacto y footer guardados')
        } catch { toast.error('Error al guardar') }
    }

    /** Gestiona la subida del logo a Supabase Storage y actualiza la URL en la DB */
    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Validaciones básicas de tipo y tamaño
        const allowed = ['image/png', 'image/svg+xml', 'image/jpeg', 'image/webp']
        if (!allowed.includes(file.type)) { toast.error('Solo PNG, SVG, JPG o WEBP'); return }
        if (file.size > 2 * 1024 * 1024) { toast.error('Máx. 2 MB'); return }

        setUploadingLogo(true)
        try {
            const url = await updateOrgLogo(file)

            setLogoUrl(url)
            toast.success('Logo actualizado')
        } catch { toast.error('Error al subir el logo') }
        finally { setUploadingLogo(false); e.target.value = '' }
    }

    /** Guarda la configuración de correos en la tabla 'organizations' */
    const onSaveEmails = async (data: EmailsValues) => {
        try {
            await updateOrgEmails(data)
            toast.success('Correos automáticos guardados')
        } catch { toast.error('Error al guardar') }
    }

    const previewPanel = useMemo(() => isPreviewTab(activeTab) ? (
        <div className="hidden xl:block xl:col-span-5 relative">
            <div className="sticky top-6 h-[calc(100vh-6rem)] flex flex-col border rounded-2xl shadow-lg overflow-hidden bg-white">
                <SectionPreview
                    activeTab={activeTab as PreviewTabType}
                    heroData={heroWatch as any}
                    quienesSomosData={quienesSomosWatch as any}
                    comoPostularseData={comoPostularsePreviewData as any}
                    serviciosData={serviciosWatch as any}
                    contactoData={contactoWatch as any}
                    slug={org.slug || 'preview'}
                    colorBrand={org.color_primario || '#472825'}
                />
            </div>
        </div>
    ) : null, [activeTab, heroWatch, quienesSomosWatch, comoPostularsePreviewData, serviciosWatch, contactoWatch, org.slug, org.color_primario]) // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="flex flex-col gap-6 p-6">

            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Settings className="h-4 w-4" />
                </div>
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Configuración</h1>
                    <p className="text-sm text-muted-foreground">Personalizá tu organización y la landing page pública</p>
                </div>
            </div>

            <div className="flex flex-wrap gap-1 bg-muted border rounded-lg p-1 w-fit">
                {TABS.map(tab => {
                    const restricted = isTabRestricted(tab.id)
                    return (
                        <button
                            key={tab.id}
                            disabled={restricted}
                            onClick={() => !restricted && setActiveTab(tab.id)}
                            className={cn(
                                'px-4 py-1.5 text-sm rounded-md transition-colors flex items-center gap-1.5',
                                activeTab === tab.id
                                    ? 'bg-background text-foreground font-medium shadow-sm border'
                                    : 'text-muted-foreground hover:text-foreground',
                                restricted && 'opacity-60 cursor-not-allowed hover:text-muted-foreground'
                            )}
                        >
                            {tab.label}
                            {restricted && (
                                <span className="text-[9px] bg-amber-500/10 text-amber-600 px-1.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider">
                                    Pro
                                </span>
                            )}
                        </button>
                    )
                })}
            </div>

            {/* ── TAB GENERAL ──────────────────────────────────────────────── */}
            {activeTab === 'general' && (
                <GeneralTab
                    generalForm={generalForm}
                    onSaveGeneral={onSaveGeneral}
                    logoUrl={logoUrl ?? ''}
                    uploadingLogo={uploadingLogo}
                    handleLogoUpload={handleLogoUpload}
                    isNavRestricted={isNavRestricted}
                    navItemsSelected={navItemsSelected}
                    setNavItemsSelected={setNavItemsSelected}
                    onSaveNavItems={onSaveNavItems}
                    savingNav={savingNav}
                    cobroPostulacion={cobroPostulacion}
                    setCobroPostulacion={setCobroPostulacion}
                    montoPostulacion={montoPostulacion}
                    setMontoPostulacion={setMontoPostulacion}
                    savingCobro={savingCobro}
                    setSavingCobro={setSavingCobro}
                    updateOrgPago={updateOrgPago}
                    mpConnected={mpConnected}
                    mpUserId={mpUserId}
                    generatingLink={generatingLink}
                    setGeneratingLink={setGeneratingLink}
                    generatedLink={generatedLink}
                    setGeneratedLink={setGeneratedLink}
                />
            )}

            {/* ── TAB HERO ─────────────────────────────────────────────────── */}
            {activeTab === 'hero' && !isTabRestricted('hero') && (
                <div className="grid grid-cols-1 xl:grid-cols-10 gap-6 items-start">
                    <div className="xl:col-span-5">
                        <HeroTab form={heroForm} onSubmit={onSaveHero} />
                    </div>
                    {previewPanel}
                </div>
            )}

            {/* ── TAB QUIÉNES SOMOS ────────────────────────────────────────── */}
            {activeTab === 'quienes_somos' && !isTabRestricted('quienes_somos') && (
                <div className="grid grid-cols-1 xl:grid-cols-10 gap-6 items-start">
                    <div className="xl:col-span-5">
                        <QuienesSomosTab form={quienesSomosForm} onSubmit={onSaveQuienesSomos} />
                    </div>
                    {previewPanel}
                </div>
            )}

            {/* ── TAB CÓMO POSTULARSE ──────────────────────────────────────── */}
            {activeTab === 'como_postularse' && !isTabRestricted('como_postularse') && (
                <div className="grid grid-cols-1 xl:grid-cols-10 gap-6 items-start">
                    <div className="xl:col-span-5">
                        <ComoPostularseTab form={comoPostularseForm} onSubmit={onSaveComoPostularse} />
                    </div>
                    {previewPanel}
                </div>
            )}

            {/* ── TAB SERVICIOS ────────────────────────────────────────────── */}
            {activeTab === 'servicios' && !isTabRestricted('servicios') && (
                <div className="grid grid-cols-1 xl:grid-cols-10 gap-6 items-start">
                    <div className="xl:col-span-5">
                        <ServiciosTab form={serviciosForm} onSubmit={onSaveServicios} />
                    </div>
                    {previewPanel}
                </div>
            )}

            {/* ── TAB CONTACTO ─────────────────────────────────────────────── */}
            {activeTab === 'contacto' && !isTabRestricted('contacto') && (
                <div className="grid grid-cols-1 xl:grid-cols-10 gap-6 items-start">
                    <div className="xl:col-span-5">
                        <ContactoTab form={contactoForm} onSubmit={onSaveContacto} orgNombre={org.nombre || ''} />
                    </div>
                    {previewPanel}
                </div>
            )}

            {/* ── TAB EMAILS ───────────────────────────────────────────────── */}
            {activeTab === 'emails' && (
                <EmailsTab form={emailsForm} onSubmit={onSaveEmails} />
            )}
        </div>
    )
}