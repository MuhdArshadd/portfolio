import { lazy, Suspense, useState, useRef, useEffect } from 'react';
import { LuFlaskConical } from 'react-icons/lu';
import { Icons } from '../../icons/Icons';
import { MobileNavigation } from './MobileNavigation';
import { ExplorerPanel } from '../../panels/ExplorerPanel/ExplorerPanel';
import { QuickTour } from './QuickTour';
import { fileMenu } from '../TitleBar/fileMenu';
import './ActivityBar.css';

const loadTestExplorer = () => import('../../../testing/TestExplorer');
const TestExplorer = lazy(loadTestExplorer);
const mobileLayout = window.matchMedia('(max-width: 1000px)');

function ToolButtons({ selected, choose, isBotActive, isChatOpen, chat }) {
    const panel = name => ({
        className: 'activity-icon' + (selected === name ? ' active' : ''),
        onClick: () => choose(name),
    });
    return <>
            <button {...panel('explorer')} aria-label="Explorer"><Icons.Files/></button>
            <button {...panel('testing')} aria-label="Testing" title="Testing" aria-expanded={selected === 'testing'}>
                <LuFlaskConical size={23} strokeWidth={1.7}/>
            </button>
            <button {...panel('git')} aria-label="Source control">
                <span className="notification-wrapper"><Icons.Git/><span className="notification-badge">1</span></span>
            </button>
            {isBotActive && <button aria-label="Cad Copilot" aria-expanded={isChatOpen} className={'activity-icon bot-pill'+(isChatOpen?' active':'')} onClick={chat}>
                <Icons.Bot/><span className="bot-pill-text">Cad Copilot</span>
            </button>}
            <button {...panel('extensions')} aria-label="Extensions"><Icons.Extensions/></button>
    </>;
}

function ResetTabsPreview({ reset }) {
    const [expanded, setExpanded] = useState(true);
    return (
        <div className="tour-file-menu">
            <button className="title-menu-item" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>File</button>
            {expanded && (
                <div className="title-dropdown">
                    {fileMenu.map((item, i) => {
                        if (item.divider) return <div key={i} className="title-dropdown-divider" />;
                        const target = item.command === 'closeAll';
                        return (
                            <button key={item.label} className="title-dropdown-item" disabled={!target}
                                onClick={target ? reset : undefined}>
                                <span>{item.label}</span>
                                {item.shortcut && <span className="title-shortcut">{item.shortcut}</span>}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function DesktopTour({ tour, isBotActive, isChatOpen, chat, handleSidebarClick, select, openTest, activeFile, getFileIcon, closeAllFiles }) {
    const [expanded, setExpanded] = useState(true);
    useEffect(() => { void loadTestExplorer(); }, []);
    const steps = [
        ['Meet the sidebar', <ul className="tour-tools">
            <li><Icons.Files/><span>Click <strong>Files</strong> to browse the portfolio.</span></li>
            <li><LuFlaskConical/><span>Click <strong>Testing</strong> to try interactive demos.</span></li>
            <li><Icons.Git/><span><strong>Source Control</strong> shows how Git tracks changes to a file.</span></li>
            {isBotActive && <li><Icons.Bot/><span>Ask <strong>Cad Copilot</strong> about my work.</span></li>}
            <li><Icons.Extensions/><span>Use <strong>Extensions</strong> to manage Cad Copilot.</span></li>
        </ul>],
        ['Open a page', <>Click a file in <strong>Explorer</strong> to open a page. Try <strong>projects.js</strong> for my work. Use the tabs at the top to switch between pages.</>],
        ['Try a test', <>Choose a project in <strong>Test Explorer</strong> to try a demo, or open <strong>Testing Lab</strong> for the full collection.</>],
        ['Start fresh', <>Open <strong>File</strong> at the top left and choose <strong>Close All Tabs</strong> to return to Home with one tab open. Choose <strong>Done</strong> to keep your tabs.</>],
    ];
    function reveal(panel) {
        tour.dismiss();
        handleSidebarClick(panel, true);
    }

    return <QuickTour steps={steps} tour={tour}>
        {(index, move) => index === 3 ? (
            <ResetTabsPreview reset={() => { tour.dismiss(); closeAllFiles(); }} />
        ) : <>
            <div className="activity-bar tour-rail">
                <ToolButtons selected={[null, 'explorer', 'testing'][index]} isBotActive={isBotActive}
                    isChatOpen={isChatOpen} chat={() => { tour.dismiss(); chat(); }}
                    choose={name => {
                        if (name === 'explorer') move(1);
                        else if (name === 'testing') move(2);
                        else reveal(name);
                    }} />
            </div>
            {index === 1 && <div className="tour-preview">
                <ExplorerPanel expandedFolders={expanded ? ['PORTFOLIO'] : []}
                    toggleFolder={() => setExpanded(!expanded)} activeFile={activeFile}
                    getFileIcon={getFileIcon} openFile={file => { reveal('explorer'); select(file); }}/>
            </div>}
            {index === 2 && <div className="tour-preview">
                <aside className="sidebar test-sidebar" aria-label="Testing">
                    <div className="sidebar-header">Testing</div>
                    <Suspense fallback={<p className="tour-loading">Loading tests…</p>}>
                        <TestExplorer activeFile={activeFile} choices={{}}
                            openTest={(...args) => { tour.dismiss(); openTest(...args); }}/>
                    </Suspense>
                </aside>
            </div>}
        </>}
    </QuickTour>;
}

export const ActivityBar = ({
    tour, getFileIcon, activeFile, tabCount, activeSidebar, sidebarVisible, handleSidebarClick,
    isChatOpen, setIsChatOpen, isBotActive, openFile, openTest, closeAllFiles
}) => {
    const [mobile, setMobile] = useState(mobileLayout.matches);
    useEffect(() => {
        const update = () => setMobile(mobileLayout.matches);
        mobileLayout.addEventListener('change', update);
        return () => mobileLayout.removeEventListener('change', update);
    }, []);
    const [menu,setMenu] = useState(null);
    const bar = useRef(null);
    const toggle = name => setMenu(menu === name ? null : name);
    const select = file => {
        setMenu(null);
        setIsChatOpen(false);
        openFile(file);
    };
    useEffect(() => {
        if (!menu) return;
        const dismiss = e => {
            if (e.key === 'Escape' || !bar.current?.contains(e.target)) setMenu(null);
        };
        document.addEventListener('pointerdown',dismiss);
        document.addEventListener('keydown',dismiss);
        return () => {
            document.removeEventListener('pointerdown',dismiss);
            document.removeEventListener('keydown',dismiss);
        };
    }, [menu]);

    const socials = <>
        <a href="https://www.linkedin.com/in/muhdarshad50/" target="_blank" rel="noreferrer">LinkedIn Profile</a>
        <a href="https://github.com/MuhdArshadd" target="_blank" rel="noreferrer">GitHub</a>
    </>;
    const chat = () => {setIsChatOpen(!isChatOpen); setMenu(null)};
    return <div ref={bar} className="workspace-navigation">
        <nav className="activity-bar" aria-label="Editor tools">
            <ToolButtons selected={sidebarVisible ? activeSidebar : null}
                choose={name => { setMenu(null); handleSidebarClick(name); }}
                isBotActive={isBotActive} isChatOpen={isChatOpen} chat={chat} />
            <div className="activity-spacer"/>
            <div className="rail-menu">
                <button className="activity-icon" aria-label="Account" aria-expanded={menu==='account'} onClick={()=>toggle('account')}><Icons.Account/></button>
                {menu==='account' && <div className="activity-popup menu-account"><small>Signed in as Muhammad Arshad</small>{socials}</div>}
            </div>
            <div className="rail-menu">
                <button className="activity-icon" aria-label="Settings" aria-expanded={menu==='settings'} onClick={()=>toggle('settings')}><Icons.Settings/></button>
                {menu==='settings' && <div className="activity-popup menu-settings">
                    <button onClick={()=>{window.dispatchEvent(new CustomEvent('open-command-palette'));setMenu(null)}}>Command Palette…</button>
                    <button onClick={()=>select('contact.css')}>Restart to Hire Arshad (1)</button>
                </div>}
            </div>
        </nav>
        {tour.open && !mobile && (
            <DesktopTour tour={tour} isBotActive={isBotActive} isChatOpen={isChatOpen}
                chat={chat} handleSidebarClick={handleSidebarClick} select={select}
                openTest={openTest} activeFile={activeFile} getFileIcon={getFileIcon} closeAllFiles={closeAllFiles} />
        )}
        <MobileNavigation tour={tour} mobile={mobile} openTest={openTest} activeFile={activeFile} tabCount={tabCount} select={select}
            isBotActive={isBotActive} isChatOpen={isChatOpen} chat={chat}
            clearTabs={() => {
                setIsChatOpen(false);
                closeAllFiles();
            }}
        />
    </div>;
};
