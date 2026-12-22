import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
    FiArrowUpRight, FiBriefcase, FiChevronDown, FiChevronRight, FiCode, FiCheck, FiCopy, FiFolder, FiGithub,
    FiHelpCircle, FiGrid, FiLinkedin, FiMail, FiMessageSquare, FiSettings, FiX, FiXSquare,
} from 'react-icons/fi';
import { LuFlaskConical } from 'react-icons/lu';
import { testPage } from '../../../testing/files';
import { fileSystem } from '../../../data/fileSystem';
import { Icons } from '../../icons/Icons';
import { QuickTour } from './QuickTour';
import './MobileNavigation.css';

const TestingLinks = lazy(() => import('../../../testing/TestingLinks'));

const pageLabels = {
    'home.jsx': 'Home',
    'about.html': 'About me',
    'experiences.json': 'Experience',
    'skills.json': 'Skills',
    'contact.css': 'Contact',
    '.gitignore': 'Git ignore',
    'experiences.json (Working Tree)': 'Experience diff',
};
const shortcuts = [
    { file: 'experiences.json', icon: <FiBriefcase /> },
    { file: 'contact.css', icon: <FiMail /> },
];
const extension = 'Extension: Cad Copilot';

const mobileSteps = [
    ['Explore every page', <>Tap <strong>Pages</strong> to find Home, About me and Skills. Each page opens in a tab so you can switch back later.</>],
    ['Explore my projects', <>Choose <strong>Development</strong> to see what I’ve built, or expand <strong>Testing</strong> to try the interactive demos.</>],
    ['See where I’ve worked', <>Tap <strong>Experience</strong> to explore my roles, the work I did and the skills I used.</>],
    ['Get in touch', <>Tap <strong>Contact</strong> to send me a message about a role, a project or a question.</>],
    ['Start fresh', <>In <strong>Settings</strong>, choose <strong>Clear all tabs</strong> to return to Home. Tap the question mark at the top to replay this tour.</>],
];

export function MobileNavigation({ tourOpen, setTourOpen, openTest, activeFile, tabCount, select, isBotActive, isChatOpen, chat, clearTabs }) {
    const dialog = useRef(null);
    const [sheet, setSheet] = useState(null);
    const [testingExpanded, setTestingExpanded] = useState(false);
    const testingPage = testPage(activeFile);
    const projectsActive = activeFile === 'projects.js' || Boolean(testingPage);
    const pagesActive = !projectsActive && !shortcuts.some(item => item.file === activeFile) && activeFile !== extension && !isChatOpen;

    useEffect(() => {
        if (!sheet) return;
        const node = dialog.current;
        const desktop = matchMedia('(min-width: 1001px)');
        const closeOnDesktop = () => { if (desktop.matches) node.close(); };
        node.showModal();
        desktop.addEventListener('change', closeOnDesktop);
        return () => desktop.removeEventListener('change', closeOnDesktop);
    }, [sheet]);

    function navigate(file) {
        dialog.current.close();
        select(file);
    }

    const destinations = [
        { name: 'Pages', icon: <FiCopy />, active: pagesActive },
        { name: 'Projects', icon: <FiFolder />, active: projectsActive },
        ...shortcuts.map(({ file, icon }) => ({
            name: pageLabels[file], icon, file, active: activeFile === file,
        })),
        { name: 'Settings', icon: <FiSettings />, active: isChatOpen || activeFile === extension },
    ];

    function dock(highlight) {
        const guiding = highlight !== undefined;
        return (
            <div className="mobile-dock">
                {destinations.map(({ name, icon, active, file }, index) => (
                    <button key={name}
                        aria-haspopup={file ? undefined : 'dialog'}
                        aria-expanded={file ? undefined : sheet === name}
                        aria-current={guiding ? (highlight === index ? 'step' : undefined) : (active ? 'page' : undefined)}
                        onClick={() => {
                            if (guiding) setTourOpen(false);
                            if (file) return select(file);
                            if (name === 'Projects') setTestingExpanded(Boolean(testingPage));
                            setSheet(name);
                        }}>
                        {icon}{name}
                    </button>
                ))}
            </div>
        );
    }

    return (
        <nav className="mobile-nav" aria-label="Portfolio">
            {dock()}
            {tourOpen && (
                <QuickTour mobile steps={mobileSteps} onDismiss={() => setTourOpen(false)}>
                    {index => dock(index)}
                </QuickTour>
            )}
            <dialog ref={dialog} className="mobile-sheet" aria-labelledby="mobile-sheet-title"
                onClose={() => setSheet(null)} onClick={event => {
                    if (event.target === event.currentTarget) dialog.current.close();
                }}>
                <div className="sheet-surface">
                    <header>
                        <h2 id="mobile-sheet-title">{sheet}</h2>
                        <button aria-label="Close" onClick={() => dialog.current.close()}><FiX /></button>
                    </header>
                    {sheet === 'Pages' && fileSystem.filter(file => file.name in pageLabels).map(file => {
                        const FileIcon = Icons[file.icon];
                        const active = file.name === activeFile;
                        return (
                            <button key={file.name} className="sheet-row" aria-current={active ? 'page' : undefined}
                                onClick={() => navigate(file.name)}>
                                <span className="file-glyph"><FileIcon /></span>
                                {pageLabels[file.name]}
                                <small>{file.name.endsWith('(Working Tree)') ? 'Working tree' : file.name}</small>
                                {active && <FiCheck aria-hidden="true" />}
                            </button>
                        );
                    })}
                    {sheet === 'Projects' && <>
                        <button className="sheet-row project-destination"
                            aria-current={activeFile === 'projects.js' ? 'page' : undefined}
                            onClick={() => {
                                navigate('projects.js');
                                requestAnimationFrame(() => document.getElementById('development-projects-title')?.scrollIntoView({ block: 'start' }));
                            }}>
                            <FiCode />Development<FiChevronRight />
                        </button>
                        <button className="sheet-row project-destination" aria-expanded={testingExpanded}
                            aria-controls="mobile-test-projects" onClick={() => setTestingExpanded(!testingExpanded)}>
                            <LuFlaskConical />Testing<FiChevronDown />
                        </button>
                        <div id="mobile-test-projects" hidden={!testingExpanded}>
                            {testingExpanded && <Suspense fallback={<p>Loading projects…</p>}>
                                <TestingLinks active={testingPage} choose={id => {
                                    dialog.current.close();
                                    openTest(id);
                                }} />
                            </Suspense>}
                        </div>
                    </>}
                    {sheet === 'Settings' && <>
                        <button className="sheet-row clear-tabs" onClick={() => {
                            dialog.current.close();
                            clearTabs();
                        }}>
                            <FiXSquare />Clear all tabs<small>{tabCount} open</small>
                        </button>
                        <button className="sheet-row" onClick={() => navigate(extension)}>
                            <FiGrid />Extensions<small>Cad Copilot</small>
                        </button>
                        {isBotActive && <button className="sheet-row" onClick={() => {
                            dialog.current.close();
                            chat();
                        }}>
                            <FiMessageSquare />{isChatOpen ? 'Close' : 'Open'} Cad Copilot
                        </button>}
                        <a className="sheet-row" href="https://www.linkedin.com/in/muhdarshad50/" target="_blank" rel="noreferrer">
                            <FiLinkedin />LinkedIn profile<FiArrowUpRight />
                        </a>
                        <a className="sheet-row" href="https://github.com/MuhdArshadd" target="_blank" rel="noreferrer">
                            <FiGithub />GitHub<FiArrowUpRight />
                        </a>
                        <button className="sheet-row" onClick={() => {
                            dialog.current.close();
                            setTourOpen(true);
                        }}>
                            <FiHelpCircle />Replay quick tour
                        </button>
                    </>}
                </div>
            </dialog>
        </nav>
    );
}
