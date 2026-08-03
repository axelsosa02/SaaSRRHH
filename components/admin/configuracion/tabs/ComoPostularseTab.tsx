'use client'

import React from 'react'
import { Form, FormField, FormItem, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SectionCard, FormLabelWithCounter, FormActions, ColorPickerField } from '../shared'

interface ComoPostularseTabProps {
    form: any
    onSubmit: (data: any) => Promise<void>
}

export const ComoPostularseTab = ({ form, onSubmit }: ComoPostularseTabProps) => {
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <SectionCard title="Como postularse" desc="Los pasos que ve el candidato antes de postularse.">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Titulo de la seccion" current={field.value?.length} max={60} />
                                <FormControl>
                                    <Input {...field} maxLength={60} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </SectionCard>

                {[1, 2, 3, 4].map((n) => (
                    <SectionCard key={n} title={`Paso ${n}${n === 4 ? ' (opcional)' : ''}`}>
                        <FormField
                            control={form.control}
                            name={`step${n}_titulo` as any}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabelWithCounter label="Titulo" current={field.value?.length} max={50} />
                                    <FormControl>
                                        <Input {...field} maxLength={50} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`step${n}_descripcion` as any}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabelWithCounter label="Descripcion" current={field.value?.length} max={200} />
                                    <FormControl>
                                        <Textarea {...field} maxLength={200} rows={2} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </SectionCard>
                ))}

                <SectionCard title="Colores de fondo" desc="Color de fondo de la seccion.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="bg_color" label="Color de fondo" defaultColor="#ffffff" />
                        <ColorPickerField form={form} name="text_color" label="Color de texto base" defaultColor="#472825" />
                    </div>
                </SectionCard>

                <SectionCard title="Colores por elemento" desc="Controla el color de cada parte del contenido de los pasos.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ColorPickerField form={form} name="badge_color" label="Badge Paso a paso" defaultColor="#c1a280" />
                        <ColorPickerField form={form} name="title_color" label="Titulo de la seccion" defaultColor="#472825" />
                        <ColorPickerField form={form} name="step_num_color" label="Numeros grandes de cada paso" defaultColor="#c1a280" />
                        <ColorPickerField form={form} name="step_title_color" label="Titulo de cada paso" defaultColor="#472825" />
                        <ColorPickerField form={form} name="step_text_color" label="Descripcion de cada paso" defaultColor="#96786f" />
                    </div>
                </SectionCard>

                <FormActions form={form} onReset={() => form.reset()} />
            </form>
        </Form>
    )
}
