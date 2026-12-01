'use client'

import { Archive, ArchiveRestore, Eye, EyeOff, Kanban, Loader2, Pencil } from "lucide-react"
import { setJobActiveStatus, toggleJobVisibility } from "@/lib/services/puestos/jobs"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "react-hot-toast"
import Swal from "sweetalert2"
import type { Job } from "@/types/database"
import { Button } from "@/components/ui/button"

interface JobProps {
    data: Job[]
    isArchivedView?: boolean
    onEdit: (job: Job) => void
    onRefresh: () => void
}

export function JobsTable({ data, isArchivedView = false, onEdit, onRefresh }: JobProps) {
    const [loadingId, setLoadingId] = useState<string | null>(null)
    const router = useRouter()

    const handleToggleVisibility = async (id: string, currentVisibility: boolean) => {
        setLoadingId(id)
        try {
            //lo que hacemos es pasarle el id y la visibilidad contraria
            await toggleJobVisibility(id, !currentVisibility)
            //en caso de que todo vaya bien, actualizamos la tabla y mostramos un mensaje de exito
            toast.success("Visibilidad actualizada")
            onRefresh()
        } catch (error) {
            console.error(error)
            //en caso de que algo falle, mostramos un mensaje de error
            toast.error("Error al actualizar visibilidad")
        } finally {
            setLoadingId(null)
        }
    }

    const handleArchiveToggle = async (job: Job, archive: boolean) => {
        const result = await Swal.fire({
            title: archive ? `¿Archivar "${job.titulo}"?` : `¿Restaurar "${job.titulo}"?`,
            text: archive
                ? "El puesto dejará de mostrarse en el portal público, pero conservará toda su información, candidatos y tablero intactos."
                : "El puesto volverá a la lista de puestos activos.",
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#6b7280",
            confirmButtonText: archive ? "Sí, archivar" : "Sí, restaurar",
            cancelButtonText: "Cancelar",
        })

        if (!result.isConfirmed) return

        setLoadingId(job.id)
        try {
            const response = await setJobActiveStatus(job.id, !archive)
            if (!response.ok && response.reason === 'plan_limit') {
                toast.error(
                    `Llegaste al límite de ${response.limit} puestos activos del plan ${response.planName}. Archivá otro puesto o mejorá tu plan para restaurarlo.`,
                    { duration: 5000 }
                )
                return
            }

            toast.success(archive ? "Puesto archivado correctamente" : "Puesto restaurado correctamente")
            onRefresh()
        } catch (error) {
            console.error(error)
            toast.error(archive ? "Error al archivar el puesto" : "Error al restaurar el puesto")
        } finally {
            setLoadingId(null)
        }
    }

    const colCount = isArchivedView ? 5 : 6

    return (
        <div className="w-full overflow-x-auto border rounded-xl bg-card shadow-sm">
            <table className="w-full min-w-[1100px] text-base">
                <thead className="bg-muted/50 border-b">
                    <tr>
                        <th className="p-4 text-left font-semibold text-muted-foreground uppercase text-xs tracking-wider">Título</th>
                        <th className="p-4 text-left font-semibold text-muted-foreground uppercase text-xs tracking-wider">Área</th>
                        <th className="p-4 text-left font-semibold text-muted-foreground uppercase text-xs tracking-wider">Modalidad</th>
                        <th className="p-4 text-left font-semibold text-muted-foreground uppercase text-xs tracking-wider">Localidad</th>
                        {!isArchivedView && (
                            <th className="p-4 text-center font-semibold text-muted-foreground uppercase text-xs tracking-wider">Visible</th>
                        )}
                        <th className="p-4 text-right font-semibold text-muted-foreground uppercase text-xs tracking-wider">Acciones</th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-border">
                    {data.length > 0 ? (
                        data.map((job) => (
                            <tr key={job.id} className="transition-colors hover:bg-muted/30">
                                <td className="p-4 font-medium">
                                    <div className="flex items-center gap-2">
                                        <span>{job.titulo}</span>
                                        {isArchivedView && (
                                            <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                                Archivado
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="p-4 text-muted-foreground">{job.area}</td>
                                <td className="p-4">
                                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[13px] font-medium text-primary">
                                        {job.modalidad}
                                    </span>
                                </td>
                                <td className="p-4 text-muted-foreground">{job.localidad}</td>
                                {!isArchivedView && (
                                    <td className="p-4 text-center">
                                        <div className="flex items-center justify-center">
                                            <label className="relative inline-flex items-center cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    className="sr-only"
                                                    checked={job.visibility}  // Estado actual en la UI
                                                    onChange={() => handleToggleVisibility(job.id, job.visibility)} //lo que hace es pasarle el id y la visibilidad contraria
                                                    disabled={loadingId === job.id} //aqui ponemos el loading para que no se pueda editar mientras se esta editando
                                                />
                                                <div className={`
                                                    flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200
                                                    ${job.visibility
                                                        ? 'bg-green-500/10 text-green-600 border-green-200'
                                                        : 'bg-muted text-muted-foreground border-border'}
                                                    border hover:scale-105 active:scale-95
                                                    ${loadingId === job.id ? 'opacity-50 cursor-not-allowed' : ''}
                                                `}>
                                                    {loadingId === job.id ? (
                                                        <Loader2 className="h-5 w-5 animate-spin" />
                                                    ) : (
                                                        job.visibility ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />
                                                    )}
                                                </div>
                                            </label>
                                        </div>
                                    </td>
                                )}
                                <td className="p-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="cursor-pointer"
                                            onClick={() => router.push(`/admin/puestos/${job.id}`)}
                                        >
                                            <Kanban className="h-4 w-4 mr-1" />
                                            Proceso
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className="cursor-pointer"
                                            onClick={() => onEdit(job)}
                                        >
                                            <Pencil className="h-3.5 w-3.5 mr-1" />
                                            Editar
                                        </Button>
                                        <Button
                                            variant={isArchivedView ? "default" : "outline"}
                                            size="sm"
                                            className="cursor-pointer"
                                            disabled={loadingId === job.id}
                                            onClick={() => handleArchiveToggle(job, !isArchivedView)}
                                        >
                                            {loadingId === job.id ? (
                                                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                            ) : isArchivedView ? (
                                                <ArchiveRestore className="h-4 w-4 mr-1" />
                                            ) : (
                                                <Archive className="h-4 w-4 mr-1" />
                                            )}
                                            {isArchivedView ? "Desarchivar" : "Archivar"}
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={colCount} className="p-8 text-center text-muted-foreground">
                                {isArchivedView
                                    ? "No hay puestos archivados."
                                    : "No hay puestos activos registrados."}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    )
}
