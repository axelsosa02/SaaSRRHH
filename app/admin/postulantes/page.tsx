import { PostulantesTable } from "@/components/admin/postulantes-table"
import { getCandidates } from "@/lib/data/candidates"
import { getAreas } from "@/lib/services/areas/getAreas"
import { getExperience } from "@/lib/services/experiencia/getExperience"
import { getAvailability } from "@/lib/services/disponibilidad/getAvailability"
import { getCurrentUserWithOrg } from "@/lib/services/users"
import { getActiveJobsByOrg } from "@/lib/queries/jobs"
import { Users } from "lucide-react"
import { getTagsByOrg } from "@/lib/data/getTags"
import { getOrgConfig } from "@/lib/services/configuracion landing/organizacion-server"

export default async function PostulantesPage() {

    const currentUser = await getCurrentUserWithOrg()
    const orgId = currentUser?.org_id ?? ''

    const [postulantes, areas, experience, availability, jobs, tags, org] = await Promise.all([
        getCandidates(),
        getAreas(orgId),
        getExperience(orgId),
        getAvailability(orgId),
        orgId ? getActiveJobsByOrg(orgId) : Promise.resolve([]),
        getTagsByOrg(orgId),
        getOrgConfig(),
    ])

    const planName = org?.plan?.name ?? 'starter'
    const hasBulkImport = planName === 'pro' || planName === 'agency'

    return (
        <div className="flex flex-col gap-6 p-6">
            {/* ── Encabezado ── */}
            <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Users className="size-5" />
                </div>
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">Postulantes</h1>
                    <p className="text-sm text-muted-foreground">
                        {postulantes.length} postulantes registrados
                    </p>
                </div>
            </div>

            {/* ── Tabla con filtros ── */}
            <PostulantesTable
                data={postulantes}
                areas={areas}
                experience={experience}
                availability={availability}
                orgId={orgId}
                jobs={jobs}
                tags={tags}
                hasBulkImport={hasBulkImport}
            />
        </div>
    )
}
