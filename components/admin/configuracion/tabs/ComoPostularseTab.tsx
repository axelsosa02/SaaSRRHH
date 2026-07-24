'use client'

import React from 'react'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SectionCard, FormLabelWithCounter, FormActions } from '../shared'

interface ComoPostularseTabProps {
    form: any
    onSubmit: (data: any) => Promise<void>
}

export const ComoPostularseTab = ({ form, onSubmit }: ComoPostularseTabProps) => {
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <SectionCard title="Cómo postularse" desc="Los pasos que ve el candidato antes de postularse.">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Título de la sección" current={field.value?.length} max={60} />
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
                                    <FormLabelWithCounter label="Título" current={field.value?.length} max={50} />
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
                                    <FormLabelWithCounter label="Descripción" current={field.value?.length} max={200} />
                                    <FormControl>
                                        <Textarea {...field} maxLength={200} rows={2} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </SectionCard>
                ))}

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
