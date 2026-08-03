import { ContactoContent } from '@/types/landingSections'
import { Mail, Phone, MapPin, Clock } from 'lucide-react'

interface ContactoSectionProps {
    content: ContactoContent
    colorBrand: string
}

export function ContactoSection({ content, colorBrand }: ContactoSectionProps) {
    const badgeColor = content.badge_color || '#c1a280'
    const headingColor = content.heading_color || '#472825'
    const labelColor = content.label_color || '#472825'
    const valueColor = content.value_color || '#96786f'
    const iconColor = content.icon_color || '#c1a280'
    const iconBg = content.icon_bg || '#ffffff'
    const ctaBg = content.cta_bg || '#472825'

    return (
        <section
            id="contacto"
            className="py-24 w-full border-t border-[#c1a280]/15"
            style={{
                backgroundColor: content.bg_color || '#fdfbf7',
                color: content.text_color || '#472825',
            }}
        >
            <div className="container max-w-7xl px-6 mx-auto">
                <div className="grid gap-12 lg:grid-cols-2 w-full min-w-0">
                    <div className="space-y-10 min-w-0 overflow-hidden">
                        <span
                            className="text-xs uppercase tracking-widest font-bold block"
                            style={{ color: badgeColor }}
                        >
                            Contacto
                        </span>
                        <h2
                            className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-2!"
                            style={{ color: headingColor }}
                        >
                            Ponete en contacto
                        </h2>

                        <div className="grid gap-8">
                            <div className="flex gap-5">
                                <div
                                    className="shrink-0 p-4 rounded-2xl border border-[#c1a280]/20 shadow-sm h-fit"
                                    style={{ backgroundColor: iconBg }}
                                >
                                    <Mail className="size-6" style={{ color: iconColor }} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-bold" style={{ color: labelColor }}>Email</p>
                                    <p className="text-lg font-medium break-all" style={{ color: valueColor }}>{content.email}</p>
                                </div>
                            </div>

                            {content.telefono && (
                                <div className="flex gap-5">
                                    <div
                                        className="shrink-0 p-4 rounded-2xl border border-[#c1a280]/20 shadow-sm h-fit"
                                        style={{ backgroundColor: iconBg }}
                                    >
                                        <Phone className="size-6" style={{ color: iconColor }} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-bold" style={{ color: labelColor }}>Telefono</p>
                                        <p className="text-lg font-medium break-all" style={{ color: valueColor }}>{content.telefono}</p>
                                    </div>
                                </div>
                            )}

                            {content.direccion && (
                                <div className="flex gap-5">
                                    <div
                                        className="shrink-0 p-4 rounded-2xl border border-[#c1a280]/20 shadow-sm h-fit"
                                        style={{ backgroundColor: iconBg }}
                                    >
                                        <MapPin className="size-6" style={{ color: iconColor }} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-bold" style={{ color: labelColor }}>Direccion</p>
                                        <p className="text-lg font-medium wrap-break-word" style={{ color: valueColor }}>{content.direccion}</p>
                                    </div>
                                </div>
                            )}

                            {content.horario && (
                                <div className="flex gap-5">
                                    <div
                                        className="shrink-0 p-4 rounded-2xl border border-[#c1a280]/20 shadow-sm h-fit"
                                        style={{ backgroundColor: iconBg }}
                                    >
                                        <Clock className="size-6" style={{ color: iconColor }} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-bold" style={{ color: labelColor }}>Horario de atencion</p>
                                        <p className="text-lg font-medium wrap-break-word" style={{ color: valueColor }}>{content.horario}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div
                        className="rounded-[2.5rem] p-10 lg:p-16 text-white flex flex-col justify-center items-center text-center gap-8 shadow-xl shadow-black/15 border border-white/10 relative overflow-hidden"
                        style={{ backgroundColor: ctaBg }}
                    >
                        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-white rounded-full blur-[80px] opacity-5 pointer-events-none" />
                        <h3 className="text-3xl sm:text-4xl font-extrabold leading-tight">Listo para el proximo paso?</h3>
                        <p className="text-white/80 text-lg max-w-sm font-medium">
                            Estamos buscando talentos como vos. No dudes en enviarnos tu perfil para futuras vacantes.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}
