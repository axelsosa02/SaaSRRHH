import { HeroContent } from '@/types/landingSections'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface HeroSectionProps {
    content: HeroContent
    slug: string
    colorBrand: string
}

export function HeroSection({ content, slug, colorBrand }: HeroSectionProps) {
    const titleColor = content.title_color || '#472825'
    const subtitleColor = content.subtitle_color || '#96786f'
    const badgeColor = content.badge_color || '#c1a280'
    const badgeBg = content.badge_bg || undefined
    const btnPrimaryBg = content.btn_primary_bg || '#472825'
    const btnPrimaryText = content.btn_primary_text || '#ffffff'
    const btnSecondaryColor = content.btn_secondary_color || '#472825'
    const overlayColor = content.bg_overlay_color || '#000000'
    const overlayOpacity = (content.bg_overlay_opacity ?? 0) / 100

    return (
        <section
            className="relative min-h-[80dvh] md:h-[80dvh] w-full py-16 md:py-24 lg:py-36 flex items-center overflow-hidden"
            style={{ backgroundColor: content.bg_color || '#ffffff' }}
        >
            {/* Imagen de fondo */}
            {content.background_image && (
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <img
                        src={content.background_image}
                        alt="Background"
                        className="w-full h-full object-cover"
                    />
                    {/* Overlay de opacidad */}
                    {overlayOpacity > 0 && (
                        <div
                            className="absolute inset-0"
                            style={{ backgroundColor: overlayColor, opacity: overlayOpacity }}
                        />
                    )}
                </div>
            )}

            <div className="container max-w-7xl mx-auto px-6 flex flex-col w-full items-center justify-center relative z-10">
                <div className="max-w-full md:max-w-3xl lg:max-w-5xl space-y-6 md:space-y-8 text-center">

                    {content.cta_tertiary_text && (
                        <h2
                            className="text-center uppercase tracking-wider font-bold border border-current/30 bg-current/5 py-2 px-6 rounded-full inline-block max-w-full wrap-break-word"
                            style={{
                                color: badgeColor,
                                backgroundColor: badgeBg || `${badgeColor}12`,
                                borderColor: `${badgeColor}44`,
                            }}
                        >
                            {content.cta_tertiary_text}
                        </h2>
                    )}

                    <h1
                        className="text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl leading-[1.1] wrap-break-word"
                        style={{ color: titleColor }}
                    >
                        {content.title}
                    </h1>

                    {content.subtitle && (
                        <p
                            className="text-lg md:text-xl text-center mx-auto leading-relaxed font-medium max-w-xl wrap-break-word whitespace-pre-line"
                            style={{ color: subtitleColor }}
                        >
                            {content.subtitle}
                        </p>
                    )}

                    <div className="pt-6 flex flex-wrap items-center justify-center gap-6">
                        <Button
                            asChild
                            size="lg"
                            className="px-10 h-14 text-lg font-bold transition-all shadow-xl rounded-xl border border-transparent cursor-pointer"
                            style={{ backgroundColor: btnPrimaryBg, color: btnPrimaryText }}
                        >
                            <Link href={content.cta_url || '#'}>
                                {content.cta_text}
                            </Link>
                        </Button>

                        {content.cta_secondary_text && (
                            <Button
                                asChild
                                size="lg"
                                className="px-10 h-14 text-lg font-bold bg-transparent transition-all rounded-xl cursor-pointer"
                                style={{
                                    color: btnSecondaryColor,
                                    borderColor: btnSecondaryColor,
                                    border: `1.5px solid ${btnSecondaryColor}`,
                                }}
                            >
                                <Link href={content.cta_secondary_url || '#'}>
                                    {content.cta_secondary_text}
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </section>
    )
}
