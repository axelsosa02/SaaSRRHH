import type { Metadata } from 'next'
import { getOrganizationBySlug } from '@/lib/queries/organizations'
import { getActiveJobsByOrg } from '@/lib/queries/jobs'
import { notFound, redirect } from 'next/navigation'
import { SITE_URL } from '@/lib/config/site'
import { JsonLd, sanitizeJsonLdText } from '@/components/seo/JsonLd'
import { getSocialImageUrl } from '@/lib/seo/social'

// Importación de componentes de la landing
import { HeroSection } from '@/components/landing/HeroSection'
import { QuienesSomosSection } from '@/components/landing/QuienesSomosSection'
import { ComoPostularseSection } from '@/components/landing/ComoPostularseSection'
import { VacantesSection } from '@/components/landing/VacantesSection'
import { ContactoSection } from '@/components/landing/ContactoSection'
import { Footer } from '@/components/landing/Footer'

// Importación de tipos
import {
    HeroContent,
    QuienesSomosContent,
    ComoPostularseContent,
    ContactoContent,
    FooterContent,
    LandingSection,
    ServiciosContent
} from '@/types/landingSections'
import ServicioSection from '@/components/landing/Servicios'

function sanitizeMetadataDescription(value: string, maxLength = 160) {
    const text = sanitizeJsonLdText(value)

    if (text.length <= maxLength) return text

    return `${text.slice(0, maxLength - 1).trimEnd()}…`
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>
}): Promise<Metadata> {
    const { slug } = await params
    const org = await getOrganizationBySlug(slug)

    if (!org) {
        return {
            title: 'Organización no disponible',
            robots: { index: false, follow: false },
        }
    }

    const sections = org.landing_sections as LandingSection[]
    const hero = sections.find(section => section.type === 'hero' && section.is_active)
    const heroContent = hero?.content as HeroContent | undefined
    const sourceDescription = heroContent?.subtitle || heroContent?.title || `Conocé las oportunidades laborales de ${org.nombre}.`
    const description = sanitizeMetadataDescription(sourceDescription)
    const organizationUrl = new URL(`/${slug}`, SITE_URL).toString()
    const socialImageUrl = getSocialImageUrl(org.logo_url)
    const socialTitle = `${sanitizeJsonLdText(org.nombre)} | FlowATS`

    return {
        title: org.nombre,
        description,
        alternates: {
            canonical: organizationUrl,
        },
        openGraph: {
            type: 'website',
            title: socialTitle,
            description,
            url: organizationUrl,
            siteName: 'FlowATS',
            locale: 'es_AR',
            images: [socialImageUrl],
        },
        twitter: {
            card: 'summary_large_image',
            title: socialTitle,
            description,
            images: [socialImageUrl],
        },
    }
}

export default async function Page({ params, }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params

    // Obtenemos la organización con sus secciones
    const orgData = await getOrganizationBySlug(slug)
    if (!orgData) return notFound()

    const { landing_sections, ...org } = orgData
    const typedOrg = org

    // Redirección si el plan no tiene landing personalizada (Plan Starter)
    if (typedOrg.plan && typedOrg.plan.has_custom_landing === false) {
        redirect(`/${slug}/postularse`)
    }

    const sections = landing_sections as LandingSection[]

    // Obtenemos los puestos activos
    const jobs = await getActiveJobsByOrg(org.id)

    // Helper para obtener contenido por tipo
    const getSection = (type: string) => sections.find(s => s.type === type && s.is_active)

    const colorBrand = '#c1a280'
    const organizationUrl = new URL(`/${slug}`, SITE_URL).toString()
    const organizationJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: sanitizeJsonLdText(org.nombre),
        url: organizationUrl,
        ...(org.logo_url && { logo: org.logo_url }),
        ...(org.email_contacto && { email: sanitizeJsonLdText(org.email_contacto) }),
        ...(org.whatsapp && { telephone: sanitizeJsonLdText(org.whatsapp) }),
    }

    // Orden visual deseado de las secciones (independiente del campo `order` en DB)
    const SECTION_ORDER: Record<string, number> = {
        hero: 1,
        quienes_somos: 2,
        servicios: 3,
        como_postularse: 4,
        contacto: 5,
        footer: 6,
    }

    return (
        <>
            <JsonLd data={organizationJsonLd} />
            <div className="flex flex-col w-full">
            {/* Renderizado dinámico de secciones */}
            {sections
                .filter(s => s.is_active)
                .sort((a, b) => (SECTION_ORDER[a.type] ?? 99) - (SECTION_ORDER[b.type] ?? 99))
                .map((section) => {
                    switch (section.type) {
                        case 'hero':
                            return (
                                <HeroSection
                                    key={section.id}
                                    content={section.content as HeroContent}
                                    slug={slug}
                                    colorBrand={colorBrand}
                                />
                            )
                        case 'quienes_somos':
                            return (
                                <QuienesSomosSection
                                    key={section.id}
                                    content={section.content as QuienesSomosContent}
                                />
                            )
                        case 'servicios':
                            return (
                                <ServicioSection
                                    key={section.id}
                                    content={section.content as ServiciosContent}
                                    colorBrand={colorBrand}
                                />
                            )
                        case 'como_postularse':
                            return (
                                <ComoPostularseSection
                                    key={section.id}
                                    content={section.content as ComoPostularseContent}
                                    colorBrand={colorBrand}
                                />
                            )
                        case 'contacto':
                            return (
                                <ContactoSection
                                    key={section.id}
                                    content={section.content as ContactoContent}
                                    colorBrand={colorBrand}
                                />
                            )
                        default:
                            return null
                    }
                })}

            {/* Sección de Vacantes (siempre visible si hay puestos) */}
            <VacantesSection
                jobs={jobs}
                slug={slug}
                colorBrand={colorBrand}
            />

            {/* Footer */}
            {getSection('footer') && (
                <Footer
                    content={getSection('footer')!.content as FooterContent}
                    nombre={org.nombre}
                />
            )}
            </div>
        </>
    )
}
