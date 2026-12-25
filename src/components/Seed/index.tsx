import { projectDB } from "../../services/db"
import { seedProjects } from "./seeds"

export default function Seed() {
    const createSeedProjects = async () => {
        for (const seedProject of seedProjects) {
            await projectDB.delete(seedProject.id)
            await projectDB.add(seedProject.id, seedProject)
        }

        window.location.hash = '#/'
    }

    return (
        <div className="flex flex-col items-start gap-4 p-8">
            <h1 className="text-2xl font-bold">Projets de test</h1>

            <p>Crée les projets ci-dessous dans ce navigateur. Ceux qui existent déjà sont remis à neuf.</p>

            <button type="button" className="btn btn-primary" onClick={createSeedProjects}>
                Créer les {seedProjects.length} projets
            </button>

            <ul className="list-disc pl-6">
                {seedProjects.map(seedProject => <li key={seedProject.id}>{seedProject.title}</li>)}
            </ul>
        </div>
    )
}
