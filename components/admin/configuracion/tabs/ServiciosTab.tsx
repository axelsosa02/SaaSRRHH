'use client'

import React from 'react'
import { useFieldArray } from 'react-hook-form'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { SectionCard, FormLabelWithCounter, FormActions, SectionImageUpload } from '../shared'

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
                    title="Sección Servicios"
                    desc="Presentá los servicios o propuestas de valor con imagen, título, descripción y botón de acción."
                >
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Título de la sección" current={field.value?.length} max={60} />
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
                                <FormLabelWithCounter
                                    label="Subtítulo"
                                    optional
                                    current={field.value?.length}
                                    max={200}
                                />
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        maxLength={200}
                                        rows={2}
                                        placeholder="Descripción general de los servicios..."
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </SectionCard>

                {fields.map((item, index) => (
                    <SectionCard
                        key={item.id}
                        title={`Servicio ${index + 1}`}
                        desc={
                            index % 2 === 0
                                ? 'Imagen a la izquierda, texto a la derecha.'
                                : 'Texto a la izquierda, imagen a la derecha.'
                        }
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name={`items.${index}.title`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabelWithCounter label="Título" current={field.value?.length} max={60} />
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
                                    <FormLabelWithCounter label="Descripción" current={field.value?.length} max={300} />
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            maxLength={300}
                                            rows={3}
                                            placeholder="Descripción del servicio..."
                                        />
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
                                        <FormLabelWithCounter
                                            label="Texto del botón"
                                            optional
                                            current={field.value?.length}
                                            max={30}
                                        />
                                        <FormControl>
                                            <Input {...field} maxLength={30} placeholder="Ver más" />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`items.${index}.cta_url`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>
                                            URL del botón <span className="text-muted-foreground">(opcional)</span>
                                        </FormLabel>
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
                    onClick={() => append({ title: '', description: '', image: '', cta_text: 'Ver más', cta_url: '#' })}
                >
                    + Agregar servicio
                </Button>

                <SectionCard title="Colores de sección">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="bg_color"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Color de fondo</FormLabel>
                                    <FormControl>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="color"
                                                value={field.value || '#fdfbf7'}
                                                onChange={(e) => field.onChange(e.target.value)}
                                                className="w-9 h-9 rounded-md border cursor-pointer"
                                            />
                                            <Input {...field} placeholder="#fdfbf7" />
                                        </div>
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="text_color"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Color de texto</FormLabel>
                                    <FormControl>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="color"
                                                value={field.value || '#472825'}
                                                onChange={(e) => field.onChange(e.target.value)}
                                                className="w-9 h-9 rounded-md border cursor-pointer"
                                            />
                                            <Input {...field} placeholder="#472825" />
                                        </div>
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                </SectionCard>
                <FormActions form={form} onReset={() => form.reset()} />
            </form>
        </Form>
    )
}
