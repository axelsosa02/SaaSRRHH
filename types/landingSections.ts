// --- LANDING SECTION TYPES ---------------------------------------------------

export type SectionType =
    | 'hero'
    | 'quienes_somos'
    | 'como_postularse'
    | 'contacto'
    | 'footer'
    | 'servicios'

// Colores base por seccion
interface SectionColors {
    bg_color?: string
    text_color?: string
    accent_color?: string
}

// --- Hero --------------------------------------------------------------------

export interface HeroContent extends SectionColors {
    title: string
    subtitle?: string
    cta_text: string
    cta_url?: string
    cta_secondary_text?: string
    cta_secondary_url?: string
    cta_tertiary_text?: string
    background_image?: string
    title_color?: string
    subtitle_color?: string
    badge_color?: string
    badge_bg?: string
    btn_primary_bg?: string
    btn_primary_text?: string
    btn_secondary_color?: string
    bg_overlay_color?: string
    bg_overlay_opacity?: number
}

// --- Quienes Somos -----------------------------------------------------------

export interface QuienesSomosCard {
    title: string
    description: string
}

export interface QuienesSomosContent extends SectionColors {
    title: string
    description: string
    description_two?: string
    image?: string
    cards: QuienesSomosCard[]
    title_color?: string
    heading_color?: string
    description_color?: string
    card_bg?: string
    card_title_color?: string
    card_text_color?: string
}

// --- Como Postularse ---------------------------------------------------------

export interface ComoPostularseContent extends SectionColors {
    title: string
    steps: {
        numero: number
        titulo: string
        descripcion: string
    }[]
    title_color?: string
    step_num_color?: string
    step_title_color?: string
    step_text_color?: string
    badge_color?: string
}

// --- Contacto ----------------------------------------------------------------

export interface ContactoContent extends SectionColors {
    email: string
    telefono?: string
    direccion?: string
    horario?: string
    badge_color?: string
    heading_color?: string
    label_color?: string
    value_color?: string
    icon_color?: string
    icon_bg?: string
    cta_bg?: string
}

// --- Footer ------------------------------------------------------------------

export interface FooterContent extends SectionColors {
    texto: string
}

// --- Servicios ---------------------------------------------------------------

export interface ServiciosItem {
    title: string
    description: string
    image?: string
    cta_text?: string
    cta_url?: string
}

export interface ServiciosContent extends SectionColors {
    title: string
    subtitle?: string
    items: ServiciosItem[]
    title_color?: string
    subtitle_color?: string
    item_title_color?: string
    item_text_color?: string
    cta_color?: string
}

// Union de todos los content posibles
export type SectionContent =
    | HeroContent
    | QuienesSomosContent
    | ComoPostularseContent
    | ContactoContent
    | FooterContent
    | ServiciosContent

export interface LandingSection {
    id: string
    org_id: string
    type: SectionType
    content: any
    order: number
    is_active: boolean
}

// Map de secciones
export type SectionMap = Partial<Record<SectionType, SectionContent>>
