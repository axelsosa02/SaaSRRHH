'use client'

import { useState, useCallback, useRef } from 'react'
import * as XLSX from 'xlsx'
import JSZip from 'jszip'
import { Upload, FileSpreadsheet, X, ChevronRight, CheckCircle2, AlertCircle, AlertTriangle, Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { toast } from 'react-hot-toast'
import type { Area, Availability, Experience } from '@/types/database'

// ── Tipos ──────────────────────────────────────────────────────────────────────

interface BulkImportModalProps {
    open: boolean
    onClose: () => void
    onSuccess: () => void
    orgId: string
    areas: Area[]
    experience: Experience[]
    availability: Availability[]
}

interface ColumnMapping {
    nombre: string
    apellido: string
    nombre_completo: string  // campo combinado alternativo
    email: string
    telefono: string
    area: string
    localidad: string
    provincia: string
    resumen: string
    disponibilidad: string
    experiencia: string
    cv_archivo: string
}

type MappingKey = keyof ColumnMapping

interface ParsedRow {
    nombre?: string
    apellido?: string
    email?: string
    telefono?: string
    area?: string
    localidad?: string
    provincia?: string
    resumen?: string
    disponibilidad_nombre?: string
    experiencia_nombre?: string
    cv_archivo?: string
    _rowIndex: number
    _status: 'ok' | 'error' | 'duplicate_warning'
    _errorMsg?: string
}

interface ImportReport {
    insertados: number
    omitidos: { email: string; fila?: number }[]
    errores: { fila?: number; email?: string; motivo: string }[]
}

// ── Campos del sistema ─────────────────────────────────────────────────────────

const SYSTEM_FIELDS: { key: MappingKey; label: string; required: boolean }[] = [
    { key: 'nombre', label: 'Nombre', required: true },
    { key: 'apellido', label: 'Apellido', required: true },
    { key: 'nombre_completo', label: 'Nombre completo (columna única)', required: false },
    { key: 'email', label: 'Email', required: true },
    { key: 'telefono', label: 'Teléfono', required: false },
    { key: 'area', label: 'Área', required: false },
    { key: 'localidad', label: 'Localidad', required: false },
    { key: 'provincia', label: 'Provincia', required: false },
    { key: 'disponibilidad', label: 'Disponibilidad', required: false },
    { key: 'experiencia', label: 'Experiencia', required: false },
    { key: 'resumen', label: 'Resumen / Descripción', required: false },
    { key: 'cv_archivo', label: 'Nombre del archivo CV (en el ZIP)', required: false },
]

const TEMPLATE_COLUMNS = [
    'nombre', 'apellido', 'email', 'telefono', 'area',
    'localidad', 'provincia', 'disponibilidad', 'experiencia', 'resumen', 'cv_archivo',
]

// ── Componente principal ────────────────────────────────────────────────────────

export function BulkImportModal({
    open,
    onClose,
    onSuccess,
    orgId,
    areas,
    experience,
    availability,
}: BulkImportModalProps) {
    const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
    const [dragging, setDragging] = useState(false)

    // Datos del archivo
    const [fileHeaders, setFileHeaders] = useState<string[]>([])
    const [rawRows, setRawRows] = useState<Record<string, string>[]>([])
    const [zipFiles, setZipFiles] = useState<Record<string, Blob>>({})  // nombre → Blob
    const [fileName, setFileName] = useState('')

    // Mapeo de columnas
    const emptyMapping: ColumnMapping = {
        nombre: '', apellido: '', nombre_completo: '', email: '',
        telefono: '', area: '', localidad: '', provincia: '',
        resumen: '', disponibilidad: '', experiencia: '', cv_archivo: '',
    }
    const [mapping, setMapping] = useState<ColumnMapping>(emptyMapping)

    // Filas procesadas
    const [parsedRows, setParsedRows] = useState<ParsedRow[]>([])

    // Resultado de importación
    const [report, setReport] = useState<ImportReport | null>(null)
    const [importing, setImporting] = useState(false)

    const inputRef = useRef<HTMLInputElement>(null)

    // ── Helpers ────────────────────────────────────────────────────────────────

    const reset = () => {
        setStep(1)
        setDragging(false)
        setFileHeaders([])
        setRawRows([])
        setZipFiles({})
        setFileName('')
        setMapping(emptyMapping)
        setParsedRows([])
        setReport(null)
        setImporting(false)
    }

    const handleClose = () => {
        reset()
        onClose()
    }

    // Auto-mapear si los headers coinciden con la plantilla
    const autoMap = (headers: string[]): ColumnMapping => {
        const m = { ...emptyMapping }
        const lower = headers.map(h => h.toLowerCase().trim())
        TEMPLATE_COLUMNS.forEach(col => {
            const idx = lower.indexOf(col.toLowerCase())
            if (idx !== -1) (m as any)[col] = headers[idx]
        })
        // También intentar variantes comunes
        const aliases: Record<string, MappingKey[]> = {
            'correo': ['email'], 'correo electrónico': ['email'], 'e-mail': ['email'],
            'celular': ['telefono'], 'tel': ['telefono'], 'teléfono': ['telefono'],
            'nombre y apellido': ['nombre_completo'], 'nombre completo': ['nombre_completo'],
            'apellido y nombre': ['nombre_completo'],
            'zona': ['localidad'], 'ciudad': ['localidad'],
            'descripción': ['resumen'], 'descripcion': ['resumen'],
            'disponibilidad horaria': ['disponibilidad'],
            'nivel de experiencia': ['experiencia'],
            'cv': ['cv_archivo'], 'archivo cv': ['cv_archivo'],
        }
        headers.forEach(h => {
            const hl = h.toLowerCase().trim()
            const targets = aliases[hl]
            if (targets) targets.forEach(t => { if (!(m as any)[t]) (m as any)[t] = h })
        })
        return m
    }

    // Parsear un worksheet de XLSX en headers + rows
    const parseSheet = (ws: XLSX.WorkSheet): { headers: string[]; rows: Record<string, string>[] } => {
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' })
        if (json.length === 0) return { headers: [], rows: [] }
        const headers = Object.keys(json[0])
        const rows = json.map(r =>
            Object.fromEntries(headers.map(h => [h, String(r[h] ?? '').trim()]))
        )
        return { headers, rows }
    }

    // ── Procesamiento del archivo ──────────────────────────────────────────────

    const processFile = async (file: File) => {
        setFileName(file.name)
        const ext = file.name.split('.').pop()?.toLowerCase()

        let headers: string[] = []
        let rows: Record<string, string>[] = []
        let zips: Record<string, Blob> = {}

        try {
            if (ext === 'zip') {
                const zip = await JSZip.loadAsync(await file.arrayBuffer())
                // Buscar el Excel/CSV dentro del ZIP
                let excelFile: JSZip.JSZipObject | null = null
                const blobs: Record<string, Blob> = {}

                for (const [name, entry] of Object.entries(zip.files)) {
                    if (entry.dir) continue
                    const entryExt = name.split('.').pop()?.toLowerCase()
                    if (!excelFile && (entryExt === 'xlsx' || entryExt === 'xls' || entryExt === 'csv')) {
                        excelFile = entry
                    } else if (entryExt === 'pdf' || entryExt === 'docx' || entryExt === 'doc') {
                        const rawBlob = await entry.async('blob')
                        // JSZip no asigna MIME type — lo seteamos manualmente por extensión
                        const mimeMap: Record<string, string> = {
                            pdf: 'application/pdf',
                            doc: 'application/msword',
                            docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                        }
                        const blob = new Blob([rawBlob], { type: mimeMap[entryExt] || 'application/octet-stream' })
                        // Usar solo el nombre del archivo (sin carpetas)
                        const baseName = name.split('/').pop()!
                        blobs[baseName] = blob
                    }
                }

                if (!excelFile) {
                    toast.error('El ZIP no contiene ningún archivo Excel o CSV')
                    return
                }

                const buf = await excelFile.async('arraybuffer')
                const wb = XLSX.read(buf)
                const ws = wb.Sheets[wb.SheetNames[0]]
                const parsed = parseSheet(ws)
                headers = parsed.headers
                rows = parsed.rows
                zips = blobs
            } else if (ext === 'csv') {
                const text = await file.text()
                const wb = XLSX.read(text, { type: 'string' })
                const ws = wb.Sheets[wb.SheetNames[0]]
                const parsed = parseSheet(ws)
                headers = parsed.headers
                rows = parsed.rows
            } else {
                // xlsx, xls
                const buf = await file.arrayBuffer()
                const wb = XLSX.read(buf)
                const ws = wb.Sheets[wb.SheetNames[0]]
                const parsed = parseSheet(ws)
                headers = parsed.headers
                rows = parsed.rows
            }
        } catch (e) {
            toast.error('Error al leer el archivo. Verificá que sea un Excel o CSV válido.')
            console.error(e)
            return
        }

        if (rows.length === 0) {
            toast.error('El archivo está vacío o no tiene datos')
            return
        }

        if (rows.length > 500) {
            toast.error('El archivo tiene más de 500 filas. Dividilo en varios archivos.')
            return
        }

        setFileHeaders(headers)
        setRawRows(rows)
        setZipFiles(zips)
        setMapping(autoMap(headers))
        setStep(2)
    }

    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault()
        setDragging(false)
        const file = e.dataTransfer.files[0]
        if (file) await processFile(file)
    }, [])

    const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) await processFile(file)
        e.target.value = ''
    }

    // ── Descargar plantilla ────────────────────────────────────────────────────

    const downloadTemplate = () => {
        const wb = XLSX.utils.book_new()
        const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_COLUMNS])
        XLSX.utils.book_append_sheet(wb, ws, 'Candidatos')
        XLSX.writeFile(wb, 'plantilla_candidatos.xlsx')
    }

    // ── Paso 2 → 3: construir preview ─────────────────────────────────────────

    const buildPreview = () => {
        const seenEmails = new Set<string>()
        const parsed: ParsedRow[] = rawRows.map((row, i) => {
            // Resolver nombre y apellido
            let nombre = mapping.nombre ? row[mapping.nombre]?.trim() : ''
            let apellido = mapping.apellido ? row[mapping.apellido]?.trim() : ''
            if ((!nombre || !apellido) && mapping.nombre_completo) {
                const full = row[mapping.nombre_completo]?.trim() ?? ''
                const parts = full.split(/\s+/)
                nombre = nombre || parts[0] || ''
                apellido = apellido || parts.slice(1).join(' ') || ''
            }

            const email = (mapping.email ? row[mapping.email] : '')?.toLowerCase().trim()
            const telefono = mapping.telefono ? row[mapping.telefono]?.trim() : undefined
            const area = mapping.area ? row[mapping.area]?.trim() : undefined
            const localidad = mapping.localidad ? row[mapping.localidad]?.trim() : undefined
            const provincia = mapping.provincia ? row[mapping.provincia]?.trim() : undefined
            const resumen = mapping.resumen ? row[mapping.resumen]?.trim() : undefined
            const disponibilidad_nombre = mapping.disponibilidad ? row[mapping.disponibilidad]?.trim() : undefined
            const experiencia_nombre = mapping.experiencia ? row[mapping.experiencia]?.trim() : undefined
            const cv_archivo = mapping.cv_archivo ? row[mapping.cv_archivo]?.trim() : undefined

            let status: ParsedRow['_status'] = 'ok'
            let errorMsg: string | undefined

            if (!nombre || !apellido) {
                status = 'error'
                errorMsg = 'Nombre o apellido vacío'
            } else if (!email || !email.includes('@')) {
                status = 'error'
                errorMsg = 'Email inválido o vacío'
            } else if (seenEmails.has(email)) {
                status = 'error'
                errorMsg = 'Email duplicado en el archivo'
            } else {
                seenEmails.add(email)
            }

            return {
                nombre, apellido, email, telefono, area, localidad, provincia,
                resumen, disponibilidad_nombre, experiencia_nombre, cv_archivo,
                _rowIndex: i + 2, // fila 1 = headers
                _status: status,
                _errorMsg: errorMsg,
            }
        })

        setParsedRows(parsed)
        setStep(3)
    }

    // Validar que los campos obligatorios están mapeados
    const mappingValid = () => {
        const hasName = (mapping.nombre && mapping.apellido) || mapping.nombre_completo
        const hasEmail = !!mapping.email
        return hasName && hasEmail
    }

    // ── Importar ───────────────────────────────────────────────────────────────

    const handleImport = async () => {
        const toImport = parsedRows.filter(r => r._status === 'ok')
        if (toImport.length === 0) {
            toast.error('No hay candidatos válidos para importar')
            return
        }

        setImporting(true)
        try {
            const res = await fetch('/api/candidatos/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ candidates: toImport, orgId }),
            })

            const data: ImportReport & { ids?: { email: string; id: string }[] } = await res.json()

            if (!res.ok) {
                toast.error(data.insertados !== undefined ? 'Error parcial' : (data as any).error)
                return
            }

            // Subir CVs si hay archivos en el ZIP
            if (data.ids && data.ids.length > 0 && Object.keys(zipFiles).length > 0) {
                const cvUploads = data.ids
                    .map(({ email, id }) => {
                        const row = toImport.find(r => r.email === email)
                        if (!row?.cv_archivo || !zipFiles[row.cv_archivo]) return null
                        return { id, blob: zipFiles[row.cv_archivo], filename: row.cv_archivo }
                    })
                    .filter(Boolean) as { id: string; blob: Blob; filename: string }[]

                await Promise.allSettled(
                    cvUploads.map(async ({ id, blob, filename }) => {
                        const fd = new FormData()
                        fd.append('file', blob, filename)
                        fd.append('candidateId', id)
                        fd.append('orgId', orgId)
                        await fetch('/api/candidatos/bulk-upload-cv', { method: 'POST', body: fd })
                    })
                )
            }

            setReport(data)
            setStep(4)

            if (data.insertados > 0) {
                toast.success(`Se importaron ${data.insertados} candidato${data.insertados === 1 ? '' : 's'} correctamente`)
            }

            onSuccess()
        } catch (e: any) {
            toast.error(e.message || 'Error al importar')
        } finally {
            setImporting(false)
        }
    }

    // ── Descargar reporte ──────────────────────────────────────────────────────

    const downloadReport = () => {
        if (!report) return
        const rows: unknown[][] = [
            ['Estado', 'Email', 'Fila', 'Detalle'],
            ...report.omitidos.map(o => ['Omitido (ya existe)', o.email, o.fila ?? '', '']),
            ...report.errores.map(e => ['Error', e.email ?? '', e.fila ?? '', e.motivo]),
        ]
        const wb = XLSX.utils.book_new()
        const ws = XLSX.utils.aoa_to_sheet(rows)
        XLSX.utils.book_append_sheet(wb, ws, 'Reporte')
        XLSX.writeFile(wb, `reporte_importacion_${Date.now()}.xlsx`)
    }

    // ── Contadores para paso 3 ─────────────────────────────────────────────────

    const okCount = parsedRows.filter(r => r._status === 'ok').length
    const errCount = parsedRows.filter(r => r._status === 'error').length

    // ── Render ─────────────────────────────────────────────────────────────────

    return (
        <Dialog open={open} onOpenChange={v => { if (!v) handleClose() }}>
            <DialogContent className="max-w-6xl sm:max-w-6xl max-h-[90vh] flex flex-col overflow-hidden p-0">
                <DialogHeader className="px-8 pt-8 pb-6 border-b shrink-0">
                    <DialogTitle className="text-xl font-semibold">Importar candidatos</DialogTitle>
                    <DialogDescription className="text-base text-muted-foreground">
                        Cargá un Excel, CSV o ZIP con los datos de los candidatos
                    </DialogDescription>
                    {/* Steps indicator */}
                    <div className="flex items-center gap-2 pt-2">
                        {(['Subir archivo', 'Mapear columnas', 'Preview', 'Resultado'] as const).map((label, i) => (
                            <div key={label} className="flex items-center gap-2">
                                <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-colors ${step > i + 1 ? 'bg-green-500 text-white' :
                                    step === i + 1 ? 'bg-primary text-primary-foreground' :
                                        'bg-muted text-muted-foreground'
                                    }`}>
                                    {step > i + 1 ? '✓' : i + 1}
                                </div>
                                <span className={`text-xs ${step === i + 1 ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                                    {label}
                                </span>
                                {i < 3 && <ChevronRight className="size-3 text-muted-foreground/50" />}
                            </div>
                        ))}
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto px-8 py-6">

                    {/* ── PASO 1: Subir archivo ── */}
                    {step === 1 && (
                        <div className="space-y-4">
                            <div
                                onDragOver={e => { e.preventDefault(); setDragging(true) }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={handleDrop}
                                onClick={() => inputRef.current?.click()}
                                className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-colors ${dragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30'
                                    }`}
                            >
                                <input
                                    ref={inputRef}
                                    type="file"
                                    className="hidden"
                                    accept=".xlsx,.xls,.csv,.zip"
                                    onChange={handleFileInput}
                                />
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                                        <Upload className="size-7 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground">Arrastrá o hacé click para subir</p>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            Excel (.xlsx, .xls), CSV o ZIP (con CVs incluidos)
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-0.5">Máx. 500 candidatos · 50 MB</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="flex-1 h-px bg-border" />
                                <span className="text-xs text-muted-foreground">o</span>
                                <div className="flex-1 h-px bg-border" />
                            </div>

                            <Button variant="outline" className="w-full gap-2" onClick={downloadTemplate}>
                                <Download className="size-4" />
                                Descargar plantilla Excel
                            </Button>

                            <div className="rounded-xl border bg-muted/30 p-4 text-xs text-muted-foreground space-y-1">
                                <p className="font-medium text-foreground">¿Cómo incluir CVs?</p>
                                <p>Creá un ZIP con tu archivo Excel y los PDFs de cada candidato. En la columna <code className="bg-muted px-1 rounded">cv_archivo</code> escribí el nombre exacto del PDF.</p>
                                <p>Ejemplo: <code className="bg-muted px-1 rounded">juan_perez.pdf</code></p>
                            </div>
                        </div>
                    )}

                    {/* ── PASO 2: Mapear columnas ── */}
                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-sm">{fileName}</p>
                                    <p className="text-xs text-muted-foreground">{rawRows.length} filas detectadas</p>
                                </div>
                                <Badge variant="outline" className="text-xs">
                                    {Object.keys(zipFiles).length > 0 ? `${Object.keys(zipFiles).length} CVs en ZIP` : 'Sin CVs'}
                                </Badge>
                            </div>

                            <p className="text-sm text-muted-foreground">
                                Indicá qué columna de tu archivo corresponde a cada campo del sistema. Los campos con <span className="text-destructive">*</span> son obligatorios.
                            </p>

                            <div className="grid gap-3">
                                {SYSTEM_FIELDS.map(field => (
                                    <div key={field.key} className="grid grid-cols-[1fr_1fr] gap-3 items-center">
                                        <label className="text-sm font-medium">
                                            {field.label}
                                            {field.required && <span className="text-destructive ml-1">*</span>}
                                        </label>
                                        <Select
                                            value={(mapping as any)[field.key] || '__none__'}
                                            onValueChange={v => setMapping(prev => ({ ...prev, [field.key]: v === '__none__' ? '' : v }))}
                                        >
                                            <SelectTrigger className="h-8 text-sm">
                                                <SelectValue placeholder="— No mapear —" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="__none__">— No mapear —</SelectItem>
                                                {fileHeaders.map(h => (
                                                    <SelectItem key={h} value={h}>{h}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                ))}
                            </div>

                            {!mappingValid() && (
                                <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                                    <AlertTriangle className="size-3.5 shrink-0" />
                                    Mapeá al menos nombre + apellido (o nombre completo) y email para continuar.
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── PASO 3: Preview ── */}
                    {step === 3 && (
                        <div className="space-y-4">
                            <div className="flex flex-wrap gap-3">
                                <div className="flex items-center gap-1.5 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-1.5">
                                    <CheckCircle2 className="size-4" />
                                    {okCount} listos para importar
                                </div>
                                {errCount > 0 && (
                                    <div className="flex items-center gap-1.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5">
                                        <AlertCircle className="size-4" />
                                        {errCount} con errores (se omitirán)
                                    </div>
                                )}
                                {Object.keys(zipFiles).length > 0 && (
                                    <div className="flex items-center gap-1.5 text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5">
                                        <FileSpreadsheet className="size-4" />
                                        {Object.keys(zipFiles).length} CVs disponibles
                                    </div>
                                )}
                            </div>

                            <div className="rounded-xl border overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50">
                                        <tr>
                                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Fila</th>
                                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nombre</th>
                                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
                                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">CV</th>
                                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {parsedRows.slice(0, 20).map(row => (
                                            <tr key={row._rowIndex} className={row._status === 'error' ? 'bg-red-50/50' : ''}>
                                                <td className="px-4 py-3 text-muted-foreground">{row._rowIndex}</td>
                                                <td className="px-4 py-3 font-medium">{row.nombre} {row.apellido}</td>
                                                <td className="px-4 py-3 text-muted-foreground">{row.email}</td>
                                                <td className="px-4 py-3">
                                                    {row.cv_archivo ? (
                                                        <span className={zipFiles[row.cv_archivo] ? 'text-green-600' : 'text-amber-500'}>
                                                            {zipFiles[row.cv_archivo] ? '✓ ' : '⚠ '}{row.cv_archivo}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground italic">Sin CV</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {row._status === 'ok' ? (
                                                        <Badge className="text-xs bg-green-100 text-green-700 border-green-200 font-normal px-2 py-0.5">OK</Badge>
                                                    ) : (
                                                        <Badge className="text-xs bg-red-100 text-red-700 border-red-200 font-normal px-2 py-0.5">{row._errorMsg}</Badge>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {parsedRows.length > 20 && (
                                    <div className="px-4 py-3 text-sm text-center text-muted-foreground bg-muted/30 border-t">
                                        Mostrando 20 de {parsedRows.length} filas
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ── PASO 4: Resultado ── */}
                    {step === 4 && report && (
                        <div className="space-y-5">
                            <div className="text-center py-4 space-y-2">
                                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                                    <CheckCircle2 className="size-8 text-green-600" />
                                </div>
                                <h3 className="font-semibold text-lg">Importación completada</h3>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div className="rounded-xl border p-4 text-center">
                                    <p className="text-2xl font-bold text-green-600">{report.insertados}</p>
                                    <p className="text-xs text-muted-foreground mt-1">Importados</p>
                                </div>
                                <div className="rounded-xl border p-4 text-center">
                                    <p className="text-2xl font-bold text-amber-500">{report.omitidos.length}</p>
                                    <p className="text-xs text-muted-foreground mt-1">Ya existían</p>
                                </div>
                                <div className="rounded-xl border p-4 text-center">
                                    <p className="text-2xl font-bold text-red-500">{report.errores.length}</p>
                                    <p className="text-xs text-muted-foreground mt-1">Errores</p>
                                </div>
                            </div>

                            {(report.omitidos.length > 0 || report.errores.length > 0) && (
                                <Button variant="outline" className="w-full gap-2" onClick={downloadReport}>
                                    <Download className="size-4" />
                                    Descargar reporte completo (.xlsx)
                                </Button>
                            )}
                        </div>
                    )}
                </div>

                {/* ── Footer con botones ── */}
                <div className="px-8 py-5 border-t flex justify-between items-center shrink-0 bg-background">
                    <Button
                        variant="ghost"
                        onClick={step === 1 ? handleClose : () => setStep(s => (s - 1) as any)}
                        disabled={importing}
                    >
                        {step === 1 ? 'Cancelar' : '← Atrás'}
                    </Button>

                    <div className="flex gap-2">
                        {step === 2 && (
                            <Button onClick={buildPreview} disabled={!mappingValid()}>
                                Ver preview →
                            </Button>
                        )}
                        {step === 3 && (
                            <Button onClick={handleImport} disabled={importing || okCount === 0}>
                                {importing && <Loader2 className="size-4 mr-2 animate-spin" />}
                                Importar {okCount} candidatos
                            </Button>
                        )}
                        {step === 4 && (
                            <Button onClick={handleClose}>
                                Cerrar
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
