import { useState } from 'react';
import { LuChevronRight, LuHistory, LuLayoutDashboard, LuSearch, LuTestTubeDiagonal } from 'react-icons/lu';
import { projects } from './suites';
import { testPage } from './files';
import { ProjectIcon } from './ProjectIcon';

export default function TestExplorer({ activeFile, choices, openTest }) {
    const [expanded, setExpanded] = useState({});
    const [query, setQuery] = useState('');
    const active = testPage(activeFile);
    const term = query.trim().toLowerCase();
    const rows = projects.map(project => {
        const full = (project.name + ' ' + project.type).toLowerCase().includes(term);
        const tests = project.cases.filter(test => full || test.name.toLowerCase().includes(term));
        return { project, tests };
    }).filter(row => row.tests.length);
    return <div className="testing-tree">
        <label className="test-search"><LuSearch/>
            <input aria-label="Filter tests" type="search" placeholder="Filter tests" value={query}
                onChange={event => setQuery(event.target.value)}/>
        </label>
        <button className="lab-entry" aria-current={active === 'overview' ? 'page' : undefined}
            onClick={() => openTest('overview')}><LuLayoutDashboard/>Testing Lab</button>
        <div className="tree-heading">Test Explorer<span>{rows.reduce((count,row) => count + row.tests.length,0)}</span></div>
        {rows.map(({project, tests}) => {
            const { id, name } = project;
            const isOpen = Boolean(term || expanded[id]);
            return <div key={id}>
                <div className={'tree-project' + (active === id ? ' current' : '')}>
                    <button className="tree-toggle" disabled={Boolean(term)} aria-label={'Toggle ' + name} aria-expanded={isOpen}
                        onClick={() => setExpanded(previous => ({...previous, [id]: !isOpen}))}><LuChevronRight/></button>
                    <button aria-current={active === id ? 'page' : undefined} onClick={() => openTest(id)}>
                        <ProjectIcon project={project} small/>
                        <span>{name}<small>{project.type}</small></span><span className="tree-count">{tests.length}</span>
                    </button>
                </div>
                {isOpen && <div className="tree-cases">
                    {tests.map(test => <button key={test.name} onClick={() => openTest(id, test)}
                        aria-current={active === id && (choices[id] || project.cases[0]) === test ? 'true' : undefined}>
                        <LuTestTubeDiagonal/>{test.name}
                    </button>)}
                </div>}
            </div>;
        })}
        {!rows.length && <p>No matching tests.</p>}
        <button className="lab-entry history-link" aria-current={active === 'runs' ? 'page' : undefined}
            onClick={() => openTest('runs')}><LuHistory/>Test runs</button>
    </div>;
}
