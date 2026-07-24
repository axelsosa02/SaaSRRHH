'use client'

import React from 'react'
import { Form, FormField, FormItem, FormControl, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SectionCard, FormLabelWithCounter, FormActions } from '../shared'

interface EmailsTabProps {
    form: any
    onSubmit: (data: any) => Promise<void>
}

export const EmailsTab = ({ form, onSubmit }: EmailsTabProps) => {
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <SectionCard
                    title="Correo de bienvenida"
                    desc="Se envía automáticamente al registrarse un candidato."
                >
                    <p className="text-xs text-muted-foreground -mt-2">
                        Usá <code className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-xs">[nombre]</code> para personalizar el mensaje.
                    </p>
                    <FormField
                        control={form.control}
                        name="mail_bienvenida_asunto"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Asunto" current={field.value?.length} max={100} />
                                <FormControl>
                                    <Input {...field} maxLength={100} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="mail_bienvenida"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Cuerpo del mensaje" current={field.value?.length} max={2000} />
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        maxLength={2000}
                                        rows={6}
                                        className="resize-none font-mono text-xs"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </SectionCard>

                <SectionCard
                    title="Correo de rechazo"
                    desc="Se envía cuando marcás un candidato como descalificado."
                >
                    <p className="text-xs text-muted-foreground -mt-2">
                        Usá <code className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-xs">[nombre]</code> para personalizar el mensaje.
                    </p>
                    <FormField
                        control={form.control}
                        name="mail_rechazo_asunto"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Asunto" current={field.value?.length} max={100} />
                                <FormControl>
                                    <Input {...field} maxLength={100} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="mail_rechazo"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabelWithCounter label="Cuerpo del mensaje" current={field.value?.length} max={2000} />
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        maxLength={2000}
                                        rows={6}
                                        className="resize-none font-mono text-xs"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </SectionCard>

                <FormActions form={form} onReset={() => form.reset()} />
            </form>
        </Form>
    )
}
