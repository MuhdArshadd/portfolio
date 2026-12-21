import { LuCheck, LuHistory, LuLayoutDashboard } from 'react-icons/lu';
import { projects } from './suites';
import { ProjectIcon } from './ProjectIcon';

export default function TestingLinks({ active, choose }) {
    const links = [
        { id: 'overview', name: 'Testing Lab', icon: <LuLayoutDashboard /> },
        ...projects.map(project => ({ ...project, icon: <ProjectIcon small project={project} /> })),
        { id: 'runs', name: 'Test runs', icon: <LuHistory /> },
    ];

    return links.map(({ id, name, icon, type }) => (
        <button key={id} className="sheet-row" onClick={() => choose(id)}
            aria-current={active === id ? 'page' : undefined}>
            {icon}
            <span>{name}{type && <small>{type}</small>}</span>
            {active === id && <LuCheck aria-hidden="true" />}
        </button>
    ));
}
