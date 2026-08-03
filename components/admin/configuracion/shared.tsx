'use client'

import React, { useState } from 'react'
import { FormLabel, FormField, FormItem, FormControl } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Loader2, ImageIcon } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { uploadSectionImage } from '@/lib/services/configuracion landing/organizacion'

/** Contador de caracteres en tiempo real junto al label del campo */
export const FormLabelWithCounter = ({
    label,
    current = 0,
    max,
    optional,
}: {
    label: React.ReactNode
    current?: number
    max: number
    optional?: boolean
}) => (
    <div className="flex items-center justify-between pb-1">
        <FormLabel className="pb-0!">
            {label} {optional && <span className="text-muted-foreground font-normal">(opcional)</span>}
        </FormLabel>
        <span className="text-xs text-muted-foreground font-medium">
            {current}/{max}
        </span>
    </div>
)

/** Contenedor estilizado para cada grupo de campos */
export const SectionCard = ({
    title,
    desc,
    children,
}: {
    title: React.ReactNode
    desc?: string
    children: React.ReactNode
}) => (
    <div className="border rounded-xl p-5 bg-card space-y-4">
        <div>
            <h2 className="text-sm font-medium">{title}</h2>
            {desc && <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>}
        </div>
        {children}
    </div>
)

/** Botonera estándar de guardado/cancelado para los formularios */
export const FormActions = ({ form, onReset }: { form: any; onReset: () => void }) => (
    <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onReset}>
            Cancelar
        </Button>
        <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Guardar cambios
        </Button>
    </div>
)

/**
 * Campo de color reutilizable: input[type=color] + Input de texto hex sincronizados.
 * Se usa con react-hook-form via FormField.
 */
export const ColorPickerField = ({
    form,
    name,
    label,
    defaultColor = '#472825',
    optional = false,
}: {
    form: any
    name: string
    label: string
    defaultColor?: string
    optional?: boolean
}) => (
    <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
            <FormItem>
                <FormLabel>
                    {label}{optional && <span className="text-muted-foreground font-normal ml-1">(opcional)</span>}
                </FormLabel>
                <FormControl>
                    <div className="flex items-center gap-2">
                        <input
                            type="color"
                            value={field.value || defaultColor}
                            onChange={(e) => field.onChange(e.target.value)}
                            className="w-9 h-9 rounded-md border cursor-pointer shrink-0"
                        />
                        <Input {...field} placeholder={defaultColor} />
                    </div>
                </FormControl>
            </FormItem>
        )}
    />
)

/**
 * Campo de imagen con subida desde el dispositivo.
 * Al seleccionar un archivo lo sube a Storage y actualiza el campo del form con la URL publica.
 * Tambien acepta pegar una URL manualmente como fallback.
 */
export const SectionImageUpload = ({
    value,
    onChange,
    slot,
    label = 'Imagen',
}: {
    value: string
    onChange: (url: string) => void
    slot: string
    label?: string
}) => {
    const [uploading, setUploading] = useState(false)

    const handleFile = async (file: File) => {
        const allowed = ['image/png', 'image/svg+xml', 'image/jpeg', 'image/webp']
        if (!allowed.includes(file.type)) {
            toast.error('Solo PNG, SVG, JPG o WEBP')
            return
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Max. 5 MB')
            return
        }
        setUploading(true)
        try {
            const url = await uploadSectionImage(file, slot)
            onChange(url)
            toast.success('Imagen subida')
        } catch {
            toast.error('Error al subir la imagen')
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="space-y-2">
            <p className="text-sm font-medium">
                {label} <span className="text-muted-foreground">(opcional)</span>
            </p>

            {/* Preview o zona de subida */}
            <label className="cursor-pointer block">
                <div className="border-2 border-dashed rounded-xl p-4 text-center hover:border-primary/50 hover:bg-muted/30 transition-colors">
                    {uploading ? (
                        <div className="flex flex-col items-center gap-2 py-2">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                            <p className="text-xs text-muted-foreground">Subiendo imagen...</p>
                        </div>
                    ) : value ? (
                        <div className="flex flex-col items-center gap-2">
                            <img src={value} alt="Preview" className="h-28 w-full object-cover rounded-lg" />
                            <p className="text-xs text-primary">Click para reemplazar</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2 py-2">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                <ImageIcon className="h-5 w-5 text-primary" />
                            </div>
                            <p className="text-xs font-medium">Subir imagen</p>
                            <p className="text-xs text-muted-foreground">PNG . JPG . WEBP . max. 5 MB</p>
                        </div>
                    )}
                </div>
                <input
                    type="file"
                    className="hidden"
                    accept=".png,.jpg,.jpeg,.webp,.svg"
                    disabled={uploading}
                    onChange={e => {
                        const f = e.target.files?.[0]
                        if (f) handleFile(f)
                        e.target.value = ''
                    }}
                />
            </label>

            {/* URL manual como fallback */}
            <Input
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder="O pega una URL externa: https://..."
                className="text-xs"
            />

            {/* Boton limpiar */}
            {value && (
                <button
                    type="button"
                    onClick={() => onChange('')}
                    className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                >
                    x Quitar imagen
                </button>
            )}
        </div>
    )
}
