'use client'

import React from 'react'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { SectionCard, FormLabelWithCounter, FormActions, ColorPickerField } from '../shared'

interface ContactoTabProps {
    form: any
    onSubmit: (data: any) => Promise<void>
    orgNombre: string
}

export const ContactoTab = ({ form, onSubmit, orgNombre }: ContactoTabProps) => {
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <SectionCard title="Contacto" desc="Datos que aparecen en la seccion de contacto.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input {...field} type="email" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="telefono"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabelWithCounter label="Telefono" optional current={field.value?.length} max={30} />
                                    <FormControl>
                                        <Input {...field} maxLength={30} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="direccion"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabelWithCounter label="Direccion" optional current={field.value?.length} max={100} />
                                    <FormControl>
                                        <Input {...field} maxLength={100} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="horario"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabelWithCounter label="Horario" optional current={field.value?.length} max={100} />
                                    <FormControl>
                                        <Input {...field} maxLength={100} placeholder="Lun-Vie 9:00 a 18:00" />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                </SectionCard>

                <SectionCard title="Footer" desc="Texto que aparece al pie de la landing.">
                    <FormField
                        control={form.control}
                        name="footer_texto"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Texto del footer" current={field.value?.length} max={300} />
                                <FormControl>
                                    <Input {...field} maxLength={300} placeholder={`(C) ${new Date().getFullYear()} ${orgNombre}`} />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </SectionCard>

                <SectionCard title="Colores de fondo" desc="Color de fondo de la seccion.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="bg_color" label="Color de fondo" defaultColor="#fdfbf7" />
                        <ColorPickerField form={form} name="text_color" label="Color de texto base" defaultColor="#472825" />
                    </div>
                </SectionCard>

                <SectionCard title="Colores por elemento" desc="Controla el color de cada parte del contenido de la seccion.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="badge_color" label="Badge (Contacto)" defaultColor="#c1a280" />
                        <ColorPickerField form={form} name="heading_color" label="Titulo (Ponete en contacto)" defaultColor="#472825" />
                        <ColorPickerField form={form} name="label_color" label="Labels (Email, Telefono...)" defaultColor="#472825" />
                        <ColorPickerField form={form} name="value_color" label="Valores (el texto del dato)" defaultColor="#96786f" />
                        <ColorPickerField form={form} name="icon_color" label="Color de los iconos" defaultColor="#c1a280" />
                        <ColorPickerField form={form} name="icon_bg" label="Fondo de los iconos" defaultColor="#ffffff" />
                        <ColorPickerField form={form} name="cta_bg" label="Fondo del panel CTA derecho" defaultColor="#472825" />
                    </div>
                </SectionCard>

                <FormActions form={form} onReset={() => form.reset()} />
            </form>
        </Form>
    )
}
