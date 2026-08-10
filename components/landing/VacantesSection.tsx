'use client'

import { useState } from 'react'
import { Job } from '@/types/database'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Briefcase, MapPin, Clock, Calendar, ChevronDown } from 'lucide-react'

interface VacantesSectionProps {
    jobs: Job[]
    slug: string
    colorBrand: string
}

const PAGE_SIZE = 5

export function VacantesSection({ jobs, slug, colorBrand }: VacantesSectionProps) {
    // Cuantas vacantes mostramos actualmente
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

    if (jobs.length === 0) return null

    // Solo las primeras visibleCount vacantes
    const visibleJobs = jobs.slice(0, visibleCount)
    // Hay mas vacantes para mostrar?
    const hasMore = visibleCount < jobs.length
    // Cuantas quedan ocultas
    const remaining = jobs.length - visibleCount

    const loadMore = () => {
        setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, jobs.length))
    }

    return (
        <section id="vacantes" className="py-16 md:py-24 bg-white w-full overflow-hidden">
            <div className="container max-w-7xl mx-auto px-4 sm:px-6">

                {/* Encabezado */}
                <div className="text-center max-w-3xl mx-auto mb-10 md:mb-16">
                    <span className="text-xs uppercase tracking-widest text-[#c1a280] font-bold block mb-3">
                        Oportunidades
                    </span>
                    <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight text-[#472825] mb-4 leading-tight">
                        Vacantes Disponibles
                    </h2>
                    <p className="text-[#96786f] text-base md:text-lg font-medium">
                        Explora nuestras oportunidades actuales y encontra tu proximo desafio profesional.
                    </p>
                </div>

                {/* Lista de vacantes */}
                <div className="flex flex-col gap-4 md:gap-6 max-w-4xl mx-auto w-full">
                    {visibleJobs.map((job) => (
                        <div
                            key={job.id}
                            className="group relative p-5 sm:p-6 md:p-8 bg-[#fdfbf7] border border-[#c1a280]/20 rounded-2xl md:rounded-3xl hover:border-[#c1a280] hover:shadow-xl hover:shadow-[#c1a280]/5 transition-all animate-in fade-in duration-300"
                        >
                            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                                {/* Info del puesto */}
                                <div className="flex flex-col gap-3 min-w-0">
                                    {/* Icono + titulo */}
                                    <div className="flex items-start gap-3 min-w-0">
                                        <div className="shrink-0 p-2.5 rounded-xl bg-[#c1a280]/10 border border-[#c1a280]/20 group-hover:bg-[#c1a280]/20 transition-colors mt-0.5">
                                            <Briefcase className="size-5 text-[#472825]" />
                                        </div>
                                        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#472825] group-hover:text-[#c1a280] transition-colors leading-snug break-words min-w-0 flex-1">
                                            {job.titulo}
                                        </h3>
                                    </div>

                                    {/* Badges meta-info */}
                                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#96786f] font-semibold pl-1">
                                        <div className="flex items-center gap-1.5">
                                            <MapPin className="size-3.5 text-[#c1a280] shrink-0" />
                                            <span className="break-words">{job.localidad}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="size-3.5 text-[#c1a280] shrink-0" />
                                            <span>{job.modalidad}</span>
                                        </div>
                                        {job.fecha_limite && (
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="size-3.5 text-[#c1a280] shrink-0" />
                                                <span>
                                                    Hasta {new Date(job.fecha_limite).toLocaleDateString('es-AR')}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Boton ver vacante */}
                                <Button
                                    asChild
                                    variant="outline"
                                    className="w-full md:w-auto shrink-0 h-11 md:h-12 px-6 md:px-8 rounded-xl border-2 border-[#472825] text-[#472825] hover:bg-[#472825] hover:text-[#c1a280] transition-all font-extrabold cursor-pointer"
                                >
                                    <Link href={`/${slug}/vacantes/${job.id}`}>
                                        Ver vacante
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Boton cargar mas — solo aparece si hay mas vacantes */}
                {hasMore && (
                    <div className="flex flex-col items-center gap-3 mt-10">
                        <button
                            onClick={loadMore}
                            className="group flex items-center gap-2 px-8 py-3.5 rounded-xl border-2 border-[#c1a280]/40 text-[#472825] font-bold text-sm tracking-wide hover:border-[#472825] hover:bg-[#472825] hover:text-white transition-all duration-200 cursor-pointer"
                        >
                            <span>Cargar mas vacantes</span>
                            <ChevronDown className="size-4 group-hover:translate-y-0.5 transition-transform duration-200" />
                        </button>
                        <p className="text-xs text-[#96786f] font-medium">
                            Mostrando {visibleCount} de {jobs.length} vacantes
                        </p>
                    </div>
                )}
            </div>
        </section>
    )
}
