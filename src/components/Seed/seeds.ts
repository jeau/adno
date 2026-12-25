import siegeDePoitiersExport from "./projects/siege-de-poitiers.json"
import chronologieBibliqueExport from "./projects/chronologie-biblique.json"
import { fromAny } from "../../services/format"
import type { Project } from "../../Utils/project"

const EXPORTED_PROJECTS = [
    {
        seedId: "seed-siege-de-poitiers",
        exportedDocument: siegeDePoitiersExport
    },
    {
        seedId: "seed-chronologie-biblique",
        exportedDocument: chronologieBibliqueExport
    }
]

export const seedProjects = EXPORTED_PROJECTS
    .map(({ seedId, exportedDocument }) => fromAny(exportedDocument, { id: seedId }))
    .filter((importedProject): importedProject is Project => importedProject !== null)
    .map(importedProject => ({
        ...importedProject,
        title: `[seed] ${importedProject.title}`
    }))
