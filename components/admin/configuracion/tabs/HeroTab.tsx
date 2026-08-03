'use client'

import React from 'react'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SectionCard, FormLabelWithCounter, FormActions, ColorPickerField } from '../shared'

interface HeroTabProps {
    form: any
    onSubmit: (data: any) => Promise<void>
}

export const HeroTab = ({ form, onSubmit }: HeroTabProps) => {
    const bgImage = form.watch('background_image')
    const overlayOpacity = form.watch('bg_overlay_opacity') ?? 0

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <SectionCard title="Seccion Hero" desc="Primera seccion visible de la landing. Lo primero que ve el candidato.">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Titulo principal" current={field.value?.length} max={50} />
                                <FormControl>
                                    <Input {...field} maxLength={50} placeholder="Conectamos el talento con las mejores oportunidades" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="subtitle"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Subtitulo" current={field.value?.length} max={120} />
                                <FormControl>
                                    <Textarea {...field} maxLength={120} placeholder="Somos especialistas en reclutamiento..." />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="cta_tertiary_text"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Subtitulo 2 (badge superior)" current={field.value?.length} max={60} />
                                <FormControl>
                                    <Textarea {...field} maxLength={60} placeholder="Consultora de Recursos Humanos" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="cta_text"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabelWithCounter label="Texto boton principal" current={field.value?.length} max={30} />
                                    <FormControl>
                                        <Input {...field} maxLength={30} placeholder="Quiero postularme" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="cta_url"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL boton principal</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="https://... o #seccion" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="cta_secondary_text"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabelWithCounter label="Texto boton secundario" current={field.value?.length} max={30} optional />
                                    <FormControl>
                                        <Input {...field} maxLength={30} placeholder="Quienes somos" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="cta_secondary_url"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL boton secundario <span className="text-muted-foreground">(opcional)</span></FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="https://... o #seccion" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </SectionCard>

                <SectionCard title="Fondo" desc="Color solido o imagen de fondo con overlay de opacidad.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="bg_color" label="Color de fondo" defaultColor="#ffffff" />
                        <FormField
                            control={form.control}
                            name="background_image"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL de imagen de fondo <span className="text-muted-foreground">(opcional)</span></FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="https://..." />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>

                    {bgImage && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-dashed">
                            <ColorPickerField form={form} name="bg_overlay_color" label="Color del overlay" defaultColor="#000000" />
                            <FormField
                                control={form.control}
                                name="bg_overlay_opacity"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Opacidad del overlay: <span className="font-bold">{overlayOpacity}%</span></FormLabel>
                                        <FormControl>
                                            <input
                                                type="range"
                                                min={0}
                                                max={100}
                                                step={1}
                                                value={field.value ?? 0}
                                                onChange={(e) => field.onChange(Number(e.target.value))}
                                                className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-primary"
                                            />
                                        </FormControl>
                                        <p className="text-xs text-muted-foreground">0% = transparente - 100% = opaco</p>
                                    </FormItem>
                                )}
                            />
                        </div>
                    )}
                </SectionCard>

                <SectionCard title="Colores de texto" desc="Controla el color de cada elemento de texto individualmente.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="title_color" label="Titulo principal" defaultColor="#472825" />
                        <ColorPickerField form={form} name="subtitle_color" label="Subtitulo" defaultColor="#96786f" />
                        <ColorPickerField form={form} name="badge_color" label="Texto del badge (chip superior)" defaultColor="#c1a280" />
                        <ColorPickerField form={form} name="badge_bg" label="Fondo del badge" defaultColor="#c1a280" optional />
                    </div>
                </SectionCard>

                <SectionCard title="Colores de botones" desc="Personaliza los colores de los botones de accion.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="btn_primary_bg" label="Fondo boton principal" defaultColor="#472825" />
                        <ColorPickerField form={form} name="btn_primary_text" label="Texto boton principal" defaultColor="#ffffff" />
                        <ColorPickerField form={form} name="btn_secondary_color" label="Color boton secundario" defaultColor="#472825" />
                    </div>
                </SectionCard>

                <FormActions form={form} onReset={() => form.reset()} />
            </form>
        </Form>
    )
}
