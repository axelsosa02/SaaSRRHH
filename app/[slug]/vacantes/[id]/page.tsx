import type { Metadata } from 'next'
import { getOrganizationBySlug } from '@/lib/queries/organizations'
import { getPublicJobByIdForOrg } from '@/lib/queries/jobs'
import { notFound } from 'next/navigation'
import { SITE_URL } from '@/lib/config/site'
import { JsonLd, sanitizeJsonLdText } from '@/components/seo/JsonLd'
import { getSocialImageUrl } from '@/lib/seo/social'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { MapPin, Clock, Briefcase, ChevronLeft, Send } from 'lucide-react'

function sanitizeMetadataDescription(value: string, maxLength = 160) {
    const text = sanitizeJsonLdText(value)

    if (text.length <= maxLength) return text

    return `${text.slice(0, maxLength - 1).trimEnd()}…`
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string; id: string }>
}): Promise<Metadata> {
    const { slug, id } = await params
    const org = await getOrganizationBySlug(slug)

    if (!org) {
        return {
            title: 'Vacante no disponible',
            robots: { index: false, follow: false },
        }
    }

    const job = await getPublicJobByIdForOrg(id, org.id)
    if (!job) {
        return {
            title: 'Vacante no disponible',
            robots: { index: false, follow: false },
        }
    }

    const sourceDescription = job.descripcion || `Vacante de ${job.titulo} en ${org.nombre}.`
    const description = sanitizeMetadataDescription(sourceDescription)
    const jobUrl = new URL(`/${slug}/vacantes/${id}`, SITE_URL).toString()
    const socialImageUrl = getSocialImageUrl(org.logo_url)
    const socialTitle = `${sanitizeJsonLdText(job.titulo)} en ${sanitizeJsonLdText(org.nombre)} | FlowATS`

    return {
        title: `${job.titulo} en ${org.nombre}`,
        description,
        alternates: {
            canonical: jobUrl,
        },
        openGraph: {
            type: 'website',
            title: socialTitle,
            description,
            url: jobUrl,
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

export default async function JobDetailPage({
    params,
}: {
    params: Promise<{ slug: string; id: string }>
}) {
    const { slug, id } = await params

    const org = await getOrganizationBySlug(slug)
    if (!org) return notFound()

    const job = await getPublicJobByIdForOrg(id, org.id)
    if (!job) return notFound()

    const colorBrand = org.color_primario || '#472825'
    const organizationUrl = new URL(`/${slug}`, SITE_URL).toString()
    const jobUrl = new URL(`/${slug}/vacantes/${id}`, SITE_URL).toString()
    const jobPostingJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: sanitizeJsonLdText(job.titulo),
        description: sanitizeJsonLdText(job.descripcion || `Vacante de ${job.titulo} en ${org.nombre}.`),
        url: jobUrl,
        ...(job.created_at && { datePosted: job.created_at }),
        ...(job.fecha_limite && { validThrough: job.fecha_limite }),
        hiringOrganization: {
            '@type': 'Organization',
            name: sanitizeJsonLdText(org.nombre),
            url: organizationUrl,
            ...(org.logo_url && { logo: org.logo_url }),
        },
        directApply: true,
    }

    return (
        <>
            <JsonLd data={jobPostingJsonLd} />
            <div className="max-w-7xl mx-auto py-12 px-4 lg:py-20">
            <Link
                href={`/${slug}`}
                className="inline-flex items-center gap-2 text-sm text-[#96786f] hover:text-[#472825] transition-colors mb-8"
            >
                <ChevronLeft className="size-4" />
                Volver a la landing
            </Link>

            <div className="flex flex-col md:flex-row gap-10 w-full min-w-0">
                {/* ── Contenido Principal ── */}
                <div className="space-y-10 w-full min-w-0 overflow-hidden">
                    <div className="space-y-4 w-full min-w-0">
                        <div className="flex items-center gap-3 w-full min-w-0">
                            <div className="shrink-0 p-3 rounded-2xl bg-[#fde4bc] border border-[#d3ab80]/20">
                                <Briefcase className="size-8 text-[#472825]" />
                            </div>
                            <h1 className=" text-2xl md:text-3xl font-bold tracking-tight text-[#472825] wrap-break-word flex-1 min-w-0">
                                {job.titulo}
                            </h1>
                        </div>
                        <div className="flex flex-wrap gap-6 text-[#96786f]">
                            <div className="flex items-center gap-2">
                                <MapPin className="size-5" />
                                {job.localidad}
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="size-5" />
                                {job.modalidad}
                            </div>
                        </div>
                    </div>

                    <div className="prose prose-slate max-w-none prose-headings:text-[#472825] prose-p:text-[#96786f] prose-strong:text-[#472825] w-full min-w-0 overflow-hidden">
                        <h3 className="text-2xl font-bold mb-4">Descripción del puesto</h3>
                        <div className="whitespace-pre-wrap max-w-[500px] break-words leading-relaxed text-lg text-[#96786f] w-full">
                            {job.descripcion}
                        </div>
                    </div>
                </div>

                {/* ── Sidebar de Acción ── */}
                <div className="lg:col-span-1 w-full max-w-2xl">
                    <div className="sticky top-24 p-8 bg-white border border-[#472825]/10 rounded-[2rem] shadow-xl shadow-[#472825]/5 space-y-6">
                        <div className="space-y-2">
                            <h3 className="text-xl font-bold text-[#472825]">¿Te interesa este puesto?</h3>
                            <p className="text-sm text-[#96786f]">
                                Postulate hoy mismo y nuestro equipo revisará tu perfil para esta vacante.
                            </p>
                        </div>

                        <Button
                            asChild
                            className="w-full h-14 text-lg font-bold shadow-lg shadow-[#472825]/10 rounded-xl"
                            style={{ backgroundColor: colorBrand }}
                        >
                            <Link href={`/${slug}/postularse?job=${job.id}`}>
                                <Send className="size-5 mr-2 text-white" />
                                <span className='text-white'>Postularse ahora</span>
                            </Link>
                        </Button>

                        <div className="pt-4 border-t border-slate-100">
                            <p className="text-xs text-center text-[#96786f]">
                                Al postularte, tus datos serán compartidos con el equipo de selección de {org.nombre}.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            </div>
        </>
    )
}
