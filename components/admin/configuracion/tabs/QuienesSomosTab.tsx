'use client'

import React from 'react'
import { useFieldArray } from 'react-hook-form'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { SectionCard, FormLabelWithCounter, FormActions } from '../shared'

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
                <SectionCard title="Quiénes somos" desc="Sección informativa sobre la consultora.">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Título" current={field.value?.length} max={60} />
                                <FormControl>
                                    <Input {...field} maxLength={60} placeholder="Más de 10 años conectando talento" />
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
                                <FormLabelWithCounter label="Subtitulo" current={field.value?.length} max={600} />
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        maxLength={600}
                                        rows={4}
                                        placeholder="Somos una consultora especializada en..."
                                    />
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
                                <FormLabelWithCounter label="Descripción" current={field.value?.length} max={600} />
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        maxLength={600}
                                        rows={4}
                                        placeholder="Somos una consultora especializada en..."
                                    />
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
                                <FormLabel>
                                    URL de imagen <span className="text-muted-foreground">(opcional)</span>
                                </FormLabel>
                                <FormControl>
                                    <Input {...field} placeholder="https://..." />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </SectionCard>

                <SectionCard title="Cards" desc="Sección informativa sobre la consultora.">
                    {fields.map((card, index) => (
                        <div key={card.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b pb-4 last:border-0 last:pb-0">
                            <FormField
                                control={form.control}
                                name={`cards.${index}.title`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabelWithCounter label="Título" current={field.value?.length} max={40} />
                                        <FormControl>
                                            <Input {...field} maxLength={40} placeholder="Título de la card" />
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
                                        <FormLabelWithCounter label="Descripción" current={field.value?.length} max={150} />
                                        <FormControl>
                                            <Input {...field} maxLength={150} placeholder="Descripción de la card" />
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
                                                value={field.value || '#ffffff'}
                                                onChange={(e) => field.onChange(e.target.value)}
                                                className="w-9 h-9 rounded-md border cursor-pointer"
                                            />
                                            <Input {...field} placeholder="#ffffff" />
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
