'use client'

import React from 'react'
import { useFieldArray } from 'react-hook-form'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { SectionCard, FormLabelWithCounter, FormActions, ColorPickerField } from '../shared'

interface QuienesSomosTabProps {
    form: any
    onSubmit: (data: any) => Promise<void>
}

export const QuienesSomosTab = ({ form, onSubmit }: QuienesSomosTabProps) => {
    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'cards',
    })

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <SectionCard title="Quienes somos" desc="Seccion informativa sobre la consultora.">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Badge / etiqueta de seccion" current={field.value?.length} max={60} />
                                <FormControl>
                                    <Input {...field} maxLength={60} placeholder="Mas de 10 anos conectando talento" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Titulo / descripcion grande" current={field.value?.length} max={600} />
                                <FormControl>
                                    <Textarea {...field} maxLength={600} rows={4} placeholder="Somos una consultora especializada en..." />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="description_two"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Descripcion secundaria" current={field.value?.length} max={600} />
                                <FormControl>
                                    <Textarea {...field} maxLength={600} rows={4} placeholder="Texto adicional..." />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="image"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>URL de imagen <span className="text-muted-foreground">(opcional)</span></FormLabel>
                                <FormControl>
                                    <Input {...field} placeholder="https://..." />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </SectionCard>

                <SectionCard title="Cards" desc="Tarjetas de valores o puntos fuertes de la consultora.">
                    {fields.map((card, index) => (
                        <div key={card.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b pb-4 last:border-0 last:pb-0">
                            <FormField
                                control={form.control}
                                name={`cards.${index}.title`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabelWithCounter label="Titulo" current={field.value?.length} max={40} />
                                        <FormControl>
                                            <Input {...field} maxLength={40} placeholder="Titulo de la card" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`cards.${index}.description`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabelWithCounter label="Descripcion" current={field.value?.length} max={150} />
                                        <FormControl>
                                            <Input {...field} maxLength={150} placeholder="Descripcion de la card" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="button" variant="outline" onClick={() => remove(index)} className="mt-2 w-fit">
                                Eliminar Card
                            </Button>
                        </div>
                    ))}
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => append({ title: '', description: '' })}
                        className="mt-2"
                    >
                        Agregar Card
                    </Button>
                </SectionCard>

                <SectionCard title="Colores de fondo" desc="Color de fondo de la seccion.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="bg_color" label="Color de fondo" defaultColor="#ffffff" />
                        <ColorPickerField form={form} name="text_color" label="Color de texto base" defaultColor="#472825" />
                    </div>
                </SectionCard>

                <SectionCard title="Colores por elemento" desc="Controla el color de cada parte del contenido de la seccion.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="title_color" label="Badge / etiqueta" defaultColor="#c1a280" />
                        <ColorPickerField form={form} name="heading_color" label="Titulo / texto grande" defaultColor="#472825" />
                        <ColorPickerField form={form} name="description_color" label="Descripcion secundaria" defaultColor="#96786f" />
                    </div>
                </SectionCard>

                <SectionCard title="Colores de cards" desc="Personaliza las tarjetas de valores.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="card_bg" label="Fondo de cada card" defaultColor="#fdfbf7" />
                        <ColorPickerField form={form} name="card_title_color" label="Titulo de cada card" defaultColor="#472825" />
                        <ColorPickerField form={form} name="card_text_color" label="Texto de cada card" defaultColor="#96786f" />
                    </div>
                </SectionCard>

                <FormActions form={form} onReset={() => form.reset()} />
            </form>
        </Form>
    )
}
