'use client'

import React from 'react'
import { useFieldArray } from 'react-hook-form'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { SectionCard, FormLabelWithCounter, FormActions, SectionImageUpload, ColorPickerField } from '../shared'

interface ServiciosTabProps {
    form: any
    onSubmit: (data: any) => Promise<void>
}

export const ServiciosTab = ({ form, onSubmit }: ServiciosTabProps) => {
    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'items',
    })

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <SectionCard
                    title="Seccion Servicios"
                    desc="Presenta los servicios o propuestas de valor con imagen, titulo, descripcion y boton de accion."
                >
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Titulo de la seccion" current={field.value?.length} max={60} />
                                <FormControl>
                                    <Input {...field} maxLength={60} placeholder="Nuestros Servicios" />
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
                                <FormLabelWithCounter label="Subtitulo" optional current={field.value?.length} max={200} />
                                <FormControl>
                                    <Textarea {...field} maxLength={200} rows={2} placeholder="Descripcion general de los servicios..." />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </SectionCard>

                {fields.map((item, index) => (
                    <SectionCard
                        key={item.id}
                        title={`Servicio ${index + 1}`}
                        desc={index % 2 === 0 ? 'Imagen a la izquierda, texto a la derecha.' : 'Texto a la izquierda, imagen a la derecha.'}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name={`items.${index}.title`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabelWithCounter label="Titulo" current={field.value?.length} max={60} />
                                        <FormControl>
                                            <Input {...field} maxLength={60} placeholder="Nombre del servicio" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`items.${index}.image`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <SectionImageUpload
                                                value={field.value ?? ''}
                                                onChange={field.onChange}
                                                slot={`servicios_${index}`}
                                                label="Imagen"
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name={`items.${index}.description`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabelWithCounter label="Descripcion" current={field.value?.length} max={300} />
                                    <FormControl>
                                        <Textarea {...field} maxLength={300} rows={3} placeholder="Descripcion del servicio..." />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name={`items.${index}.cta_text`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabelWithCounter label="Texto del boton" optional current={field.value?.length} max={30} />
                                        <FormControl>
                                            <Input {...field} maxLength={30} placeholder="Ver mas" />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`items.${index}.cta_url`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>URL del boton <span className="text-muted-foreground">(opcional)</span></FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="https://... o #seccion" />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        </div>
                        {fields.length > 1 && (
                            <div className="flex justify-end">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => remove(index)}
                                    className="text-destructive hover:text-destructive"
                                >
                                    Eliminar servicio
                                </Button>
                            </div>
                        )}
                    </SectionCard>
                ))}

                <Button
                    type="button"
                    variant="outline"
                    onClick={() => append({ title: '', description: '', image: '', cta_text: 'Ver mas', cta_url: '#' })}
                >
                    + Agregar servicio
                </Button>

                <SectionCard title="Colores de fondo" desc="Color de fondo de la seccion.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="bg_color" label="Color de fondo" defaultColor="#fdfbf7" />
                        <ColorPickerField form={form} name="text_color" label="Color de texto base" defaultColor="#472825" />
                    </div>
                </SectionCard>

                <SectionCard title="Colores por elemento" desc="Controla el color de cada parte del contenido de la seccion.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="title_color" label="Titulo de la seccion" defaultColor="#472825" />
                        <ColorPickerField form={form} name="subtitle_color" label="Subtitulo" defaultColor="#64748b" />
                        <ColorPickerField form={form} name="item_title_color" label="Titulo de cada card" defaultColor="#472825" />
                        <ColorPickerField form={form} name="item_text_color" label="Descripcion de cada card" defaultColor="#64748b" />
                        <ColorPickerField form={form} name="cta_color" label="Color del boton CTA" defaultColor="#472825" />
                    </div>
                </SectionCard>

                <FormActions form={form} onReset={() => form.reset()} />
            </form>
        </Form>
    )
}
