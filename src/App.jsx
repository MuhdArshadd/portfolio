import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Icons } from './components/icons/Icons.jsx';
import { fileSystem } from './data/index.js';
import { TitleBar } from './components/layout/TitleBar/TitleBar.jsx';
import { ActivityBar } from './components/layout/ActivityBar/ActivityBar.jsx';
import { StatusBar } from './components/layout/StatusBar/StatusBar.jsx';
import { FileContent } from './components/layout/FileContent/FileContent.jsx';
import { GitPanel, ExtensionsPanel, ChatPanel, ExplorerPanel, TerminalPanel } from './components/panels/index.js';
import { LuFlaskConical } from 'react-icons/lu';
import { testFiles, testPage } from './testing/files';
import './index.css';
import './testing/explorer.css';

const TestExplorer = React.lazy(() => import('./testing/TestExplorer'));
const TestingLab = React.lazy(() => import('./testing/TestingLab'));

const pageFiles = {
    home: 'home.jsx',
    about: 'about.html',
    experience: 'experiences.json',
    projects: 'projects.js',
    skills: 'skills.json',
    contact: 'contact.css',
    'git-ignore': '.gitignore',
    'experience-diff': 'experiences.json (Working Tree)',
    'cad-copilot': 'Extension: Cad Copilot',
    testing: testFiles.overview,
    'testing-heartcare': testFiles.heartcare,
    'testing-cinema': testFiles.cinema,
    'testing-expirytrack': testFiles.expiry,
    'testing-mycare': testFiles.mycare,
    'test-runs': testFiles.runs,
};
const filePages = new Map(Object.entries(pageFiles).map(([page, file]) => [file, page]));
const fileFromLocation = () => {
    const page = window.location.hash.slice(1);
    if (!page) return pageFiles.home;
    return Object.hasOwn(pageFiles, page) ? pageFiles[page] : undefined;
};

function App() {
    // --- STATE ---
    const [tourStatus, setTourStatus] = useState('welcome');
    const tour = {
        open: tourStatus === 'welcome' || tourStatus === 'active',
        welcome: tourStatus === 'welcome',
        replay: () => setTourStatus('welcome'),
        start: () => setTourStatus('active'),
        dismiss: () => setTourStatus('closed'),
        complete: () => setTourStatus('completed'),
    };
    const [activeFile, setActiveFile] = useState(() => fileFromLocation() ?? pageFiles.home);
    const [openFiles, setOpenFiles] = useState(() => [...new Set([pageFiles.home, pageFiles.about, activeFile])]);
    const [sidebarVisible, setSidebarVisible] = useState(true);
    const [activeSidebar, setActiveSidebar] = useState(() => testPage(activeFile) ? 'testing' : 'explorer');
    const [expandedFolders, setExpandedFolders] = useState(['PORTFOLIO']);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [extState, updateExtState] = useState('enabled');
    const isBotActive = extState === 'enabled';
    const setExtState = (state) => {
        updateExtState(state);
        if (state !== 'enabled') setIsChatOpen(false);
    };
    const [terminalVisible, setTerminalVisible] = useState(false);
    const [terminalHeight, setTerminalHeight] = useState(250);
    const isDraggingRef = useRef(false);
    const editorContentRef = useRef(null);
    const [testChoices, setTestChoices] = useState({});
    const [mobileTests, setMobileTests] = useState(false);
    const testDialog = useRef(null);
    const activeTest = testPage(activeFile);
    const labOpen = openFiles.some(testPage);

    useEffect(() => {
        if (!mobileTests) return;
        const dialog = testDialog.current;
        const desktop = matchMedia('(min-width: 1001px)');
        const closeOnDesktop = () => { if (desktop.matches) dialog.close(); };
        dialog.showModal();
        desktop.addEventListener('change', closeOnDesktop);
        return () => desktop.removeEventListener('change', closeOnDesktop);
    }, [mobileTests]);

    useEffect(() => {
        if (editorContentRef.current) {
            editorContentRef.current.scrollTop = 0;
            document.querySelector('.tab.active')?.scrollIntoView({block:'nearest',inline:'nearest'});
        }
    }, [activeFile]);

    // --- HELPER FUNCTIONS ---
    const toggleFolder = (folder) => setExpandedFolders(prev => prev.includes(folder) ? prev.filter(f => f !== folder) : [...prev, folder]);
    const selectFile = useCallback((filename) => {
        setActiveFile(filename);
        if (testPage(filename)) {
            setActiveSidebar('testing');
            setSidebarVisible(true);
        } else {
            setActiveSidebar(previous => previous === 'testing' ? 'explorer' : previous);
        }
    }, []);
    const activateFile = (filename, replace = false) => {
        const page = filePages.get(filename);
        if (!page) return;
        if (filename !== fileFromLocation()) {
            const nextUrl = new URL(window.location.href);
            nextUrl.hash = page;
            if (replace) window.history.replaceState(null, '', nextUrl);
            else window.history.pushState(null, '', nextUrl);
        }
        selectFile(filename);
    };
    useEffect(() => {
        function restoreFile() {
            const filename = fileFromLocation();
            if (!filename) return;
            setOpenFiles(files => files.includes(filename) ? files : [...files, filename]);
            selectFile(filename);
        }
        window.addEventListener('hashchange', restoreFile);
        window.addEventListener('popstate', restoreFile);
        return () => {
            window.removeEventListener('hashchange', restoreFile);
            window.removeEventListener('popstate', restoreFile);
        };
    }, [selectFile]);
    const openFile = (filename) => {
        setOpenFiles((currentFiles) => currentFiles.includes(filename) ? currentFiles : [...currentFiles, filename]);
        activateFile(filename);
    };
    const pickTest = (id, test) => setTestChoices(previous => ({ ...previous, [id]: test }));
    const openTest = (id, test, record) => {
        testDialog.current?.close();
        setIsChatOpen(false);
        setTestChoices(previous => ({
            ...previous,
            [id]: test || previous[id],
            record: id === 'runs' ? record : previous.record,
        }));
        openFile(testFiles[id]);
        editorContentRef.current?.scrollTo(0, 0);
    };
    const closeFile = (filenameToClose, e) => {
        if (e) e.stopPropagation();
        const targetFile = filenameToClose || activeFile;
        const closedTest = testPage(targetFile);
        if (closedTest) {
            setTestChoices(previous => {
                const updated = { ...previous };
                delete updated[closedTest];
                if (closedTest === 'runs') delete updated.record;
                return updated;
            });
        }
        const newOpenFiles = openFiles.filter(f => f !== targetFile);
        if (newOpenFiles.length === 0) { 
            setOpenFiles(['home.jsx']); 
            activateFile('home.jsx', true);
        } else { 
            setOpenFiles(newOpenFiles); 
            if (activeFile === targetFile) {
                activateFile(newOpenFiles[newOpenFiles.length - 1], true);
            }
        }
    };
    const getFileIcon = filename => {
        if (testPage(filename)) return <LuFlaskConical size={16} color="var(--mint)"/>;
        const file = fileSystem.find(f => f.name === filename);
        const IconComponent = Icons[file?.icon || 'ExtensionTabIcon'];
        return <IconComponent/>;
    };
    const handleSidebarClick = (panel, reveal = false) => {
        if (!reveal && activeSidebar === panel) setSidebarVisible(!sidebarVisible);
        else {
            setActiveSidebar(panel);
            setSidebarVisible(true);
        }
    };
    const closeAllFiles = () => {
        setTestChoices({});
        setOpenFiles(['home.jsx']);
        activateFile('home.jsx', true);
    };
    const toggleSidebar = () => {
        setSidebarVisible(!sidebarVisible);
    };
    const toggleTerminal = () => {
        setTerminalVisible(!terminalVisible);
    };
    const startResizing = () => {
        isDraggingRef.current = true;
        document.addEventListener('mousemove', resize);
        document.addEventListener('mouseup', stopResizing);
    };

    const resize = (e) => {
        if (isDraggingRef.current) {
            // Calculate height from the bottom of the screen
            // 22px accounts for the Status Bar height at the bottom
            const newHeight = window.innerHeight - e.clientY - 22; 
            
            // Set constraints so it doesn't get too small or crush the editor
            if (newHeight > 100 && newHeight < window.innerHeight * 0.8) {
                setTerminalHeight(newHeight);
            }
        }
    };

    const stopResizing = () => {
        isDraggingRef.current = false;
        document.removeEventListener('mousemove', resize);
        document.removeEventListener('mouseup', stopResizing);
    };
    
    
    const testExplorer = (
        <React.Suspense fallback={<p>Loading tests…</p>}>
            <TestExplorer activeFile={activeFile} openTest={openTest} choices={testChoices}/>
        </React.Suspense>
    );

    // --- MAIN RENDER ---
    return (
        <div className="vscode-container">
            
            <a href="#editor" className="skip-editor">Skip to editor</a>
            <TitleBar
                startTour={tour.replay}
                highlightTour={tourStatus === 'completed'}
                getFileIcon={getFileIcon}
                openFile={name => {
                    const id = testPage(name);
                    if (id) openTest(id);
                    else openFile(name);
                }}
                closeFile={closeFile} 
                closeAllFiles={closeAllFiles} 
                toggleSidebar={toggleSidebar}
                toggleTerminal={toggleTerminal} 
            />

            <div className="main-layout">
                
                <ActivityBar tour={tour}
                    getFileIcon={getFileIcon}
                    openTest={openTest} activeFile={activeFile} tabCount={openFiles.length}
                    activeSidebar={activeSidebar} 
                    sidebarVisible={sidebarVisible} 
                    handleSidebarClick={handleSidebarClick}
                    isChatOpen={isChatOpen}
                    setIsChatOpen={setIsChatOpen}
                    isBotActive={isBotActive}
                    openFile={openFile}
                    closeAllFiles={closeAllFiles}
                />

                {/* Left Sidebars */}
                {sidebarVisible && (
                    activeSidebar === 'testing' ? (
                        <aside className="sidebar test-sidebar" aria-label="Testing">
                            <div className="sidebar-header">Testing</div>
                            {testExplorer}
                        </aside>
                    ) :
                    activeSidebar === 'git' ? <GitPanel openFile={openFile} /> :
                    activeSidebar === 'extensions' ? <ExtensionsPanel openFile={openFile} /> :
                    <ExplorerPanel expandedFolders={expandedFolders} toggleFolder={toggleFolder} activeFile={activeFile} openFile={openFile} getFileIcon={getFileIcon} />
                )}

                <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                    
                    {/* Editor Area (Added flex: 1 so it pushes the terminal down) */}
                    <div className="editor-area" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>

                        <div className="editor-tab-row">
                          <button className={'mobile-testing' + (activeTest ? ' current' : '')}
                              aria-label="Testing" title="Testing" aria-haspopup="dialog"
                              aria-expanded={mobileTests} onClick={() => setMobileTests(true)}>
                              <LuFlaskConical size={21}/>
                          </button>
                          <div className="tabs">
                            {openFiles.map(file => (
                                <div key={file} className={`tab ${activeFile === file ? 'active' : ''}`}>
                                    <button className="file-switch" aria-current={activeFile === file ? 'page' : undefined} onClick={() => activateFile(file)}>{getFileIcon(file)}<span className="tab-text">{file}</span></button>
                                    <button aria-label={'Close ' + file} className="tab-close" onClick={(e) => closeFile(file, e)}><Icons.Close /></button>
                                </div>
                            ))}
                        </div>
                        
                        </div>
                        {mobileTests && (
                            <dialog ref={testDialog} className="test-picker" aria-label="Testing"
                                onClose={() => setMobileTests(false)}
                                onClick={e => { if (e.target === e.currentTarget) testDialog.current.close(); }}>
                                <div>
                                    <header>Testing<button aria-label="Close testing" onClick={() => testDialog.current.close()}><Icons.Close/></button></header>
                                    {testExplorer}
                                </div>
                            </dialog>
                        )}
                        <div className="breadcrumbs">
                            <span className="breadcrumb-item">User</span><span className="breadcrumb-separator">›</span>
                            <span className="breadcrumb-item">PORTFOLIO</span><span className="breadcrumb-separator">›</span>
                            {activeTest && <><span className="breadcrumb-item">Testing</span><span className="breadcrumb-separator">›</span></>}
                            <span className="breadcrumb-item">{activeFile}</span>
                        </div>
                        
                        <div ref={editorContentRef} tabIndex={-1} id="editor" className="editor-content" style={{ flex: 1, overflowY: 'auto' }}>
                            {!activeTest && <FileContent activeFile={activeFile} extState={extState} setExtState={setExtState} openFile={openFile} closeFile={closeFile}/>}
                            {labOpen && <React.Suspense fallback={<p>Loading testing lab…</p>}>
                                <TestingLab active={activeTest} choices={testChoices} openTest={openTest} pick={pickTest}/>
                            </React.Suspense>}
                        </div>
                    </div>                

                    {/* --- TERMINAL (Now sits at the bottom of the Center Column) --- */}
                    {terminalVisible && (
                        <>
                            {/* The Draggable Resizer Handle */}
                            <div 
                                onMouseDown={startResizing}
                                style={{
                                    height: '4px',
                                    cursor: 'ns-resize', // Shows the up/down arrow cursor
                                    backgroundColor: 'transparent',
                                    width: '100%',
                                    zIndex: 100,
                                    marginTop: '-4px' // Pulls it up slightly to overlap the border
                                }}
                                // Hover effect just like VS Code!
                                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#007acc'}
                                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            />
                            
                            {/* Pass the dynamic height down */}
                            <TerminalPanel toggleTerminal={toggleTerminal} height={terminalHeight} />
                        </>
                    )}

                </div> 


                {/* Right Sidebar (Cad Copilot) */}
                {isChatOpen && <ChatPanel onClose={() => setIsChatOpen(false)} />}
            
            </div>

            <StatusBar activeFile={activeFile} />
            <Analytics />         
        </div>
    );
}

export default App;
