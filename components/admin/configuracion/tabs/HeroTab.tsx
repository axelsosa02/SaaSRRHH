'use client'

import React from 'react'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SectionCard, FormLabelWithCounter, FormActions } from '../shared'

interface HeroTabProps {
    form: any
    onSubmit: (data: any) => Promise<void>
}

export const HeroTab = ({ form, onSubmit }: HeroTabProps) => {
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <SectionCard title="Sección Hero" desc="Primera sección visible de la landing. Lo primero que ve el candidato.">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter
                                    label="Título principal"
                                    current={field.value?.length}
                                    max={50}
                                />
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
                                <FormLabelWithCounter label="Subtítulo" current={field.value?.length} max={120} />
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
                                <FormLabelWithCounter label="Subtítulo 2" current={field.value?.length} max={60} />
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
                                    <FormLabelWithCounter label="Texto botón principal" current={field.value?.length} max={30} />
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
                                    <FormLabel>URL botón principal</FormLabel>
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
                                    <FormLabelWithCounter
                                        label="Texto botón secundario"
                                        current={field.value?.length}
                                        max={30}
                                        optional
                                    />
                                    <FormControl>
                                        <Input {...field} maxLength={30} placeholder="Quiénes somos" />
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
                                    <FormLabel>
                                        URL botón secundario <span className="text-muted-foreground">(opcional)</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="https://... o #seccion (por defecto #vacantes)" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <FormField
                        control={form.control}
                        name="background_image"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    URL de imagen de fondo <span className="text-muted-foreground">(opcional)</span>
                                </FormLabel>
                                <FormControl>
                                    <Input {...field} placeholder="https://..." />
                                </FormControl>
                            </FormItem>
                        )}
                    />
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
