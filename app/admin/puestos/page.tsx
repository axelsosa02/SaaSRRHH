'use client';

import { useCallback, useEffect, useState } from 'react'
import { JobForm } from "@/components/admin/createJob"
import { JobsTable } from "@/components/admin/table-job"
import { Button } from '@/components/ui/button'
import { Archive, Briefcase, PlusCircle } from 'lucide-react'
import { getJobs } from '@/lib/services/puestos/getJobs'
import type { Job } from '@/types/database'

type JobsTab = 'active' | 'archived'

export default function JobsPage() {
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [jobs, setJobs] = useState<Job[]>([])
    const [selectedJob, setSelectedJob] = useState<Job | null>(null)
    const [activeTab, setActiveTab] = useState<JobsTab>('active')

    // 🔥 cargar jobs
    const fetchJobs = useCallback(async () => {
        const data = await getJobs()
        setJobs(data)
    }, [])

    useEffect(() => {
        let active = true
        getJobs().then((data) => {
            if (active) setJobs(data)
        })
        return () => {
            active = false
        }
    }, [])

    const activeJobs = jobs.filter(job => job.activo !== false)
    const archivedJobs = jobs.filter(job => job.activo === false)
    const displayedJobs = activeTab === 'active' ? activeJobs : archivedJobs

    const handleCreate = () => {
        setSelectedJob(null)
        setIsDialogOpen(true)
    }

    const handleEdit = (job: Job) => {
        setSelectedJob(job)
        setIsDialogOpen(true)
    }

    return (
        <div className="w-full space-y-6 p-6">

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-semibold">Puestos</h1>
                    <p className="text-sm text-muted-foreground">
                        Gestioná tus vacantes activas y consultá tus puestos archivados.
                    </p>
                </div>

                <Button onClick={handleCreate}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Crear Puesto
                </Button>
            </div>

            <div className="flex items-center gap-2 border-b">
                <button
                    type="button"
                    onClick={() => setActiveTab('active')}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                        activeTab === 'active'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    <Briefcase className="h-4 w-4" />
                    Activos
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
                        {activeJobs.length}
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('archived')}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                        activeTab === 'archived'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    <Archive className="h-4 w-4" />
                    Archivados
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
                        {archivedJobs.length}
                    </span>
                </button>
            </div>

            <JobsTable
                data={displayedJobs}
                isArchivedView={activeTab === 'archived'}
                onEdit={handleEdit}
                onRefresh={fetchJobs}
            />

            <JobForm
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                job={selectedJob}
                onSuccess={fetchJobs}
            />
        </div>
    )
}