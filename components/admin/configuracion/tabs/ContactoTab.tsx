'use client'

import React from 'react'
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { SectionCard, FormLabelWithCounter, FormActions } from '../shared'

interface ContactoTabProps {
    form: any
    onSubmit: (data: any) => Promise<void>
    orgNombre: string
}

export const ContactoTab = ({ form, onSubmit, orgNombre }: ContactoTabProps) => {
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <SectionCard title="Contacto" desc="Datos que aparecen en la sección de contacto.">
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
                                    <FormLabelWithCounter label="Teléfono" optional current={field.value?.length} max={30} />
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
                                    <FormLabelWithCounter label="Dirección" optional current={field.value?.length} max={100} />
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
                                        <Input {...field} maxLength={100} placeholder="Lun–Vie 9:00 a 18:00" />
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
                                    <Input {...field} maxLength={300} placeholder={`© ${new Date().getFullYear()} ${orgNombre}`} />
                                </FormControl>
                            </FormItem>
                        )}
                    />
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
