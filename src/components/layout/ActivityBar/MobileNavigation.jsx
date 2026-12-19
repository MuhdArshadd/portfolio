import { useEffect, useRef, useState } from 'react';
import {
    FiArrowUpRight, FiBriefcase, FiCheck, FiCopy, FiFolder, FiGithub,
    FiHelpCircle, FiGrid, FiLinkedin, FiMail, FiMessageSquare, FiSettings, FiX, FiXSquare,
} from 'react-icons/fi';
import { fileSystem } from '../../../data/fileSystem';
import { Icons } from '../../icons/Icons';
import './MobileNavigation.css';

const pageLabels = {
    'home.jsx': 'Home',
    'about.html': 'About me',
    'experiences.json': 'Experience',
    'projects.js': 'Projects',
    'skills.json': 'Skills',
    'contact.css': 'Contact',
    '.gitignore': 'Git ignore',
    'experiences.json (Working Tree)': 'Experience diff',
};
const shortcuts = [
    { file: 'projects.js', icon: <FiFolder /> },
    { file: 'experiences.json', icon: <FiBriefcase /> },
    { file: 'contact.css', icon: <FiMail /> },
];
const extension = 'Extension: Cad Copilot';

const guideKey = 'portfolio.mobileGuide.v1';

function guideSeen() {
    try { return localStorage.getItem(guideKey) === 'done'; }
    catch { return false; }
}

function showGuide(node) {
    node.showModal();
    node.querySelector('h2').focus();
}

function NavigationGuide({ guide, openSheet }) {
    const [second, setSecond] = useState(false);

    useEffect(() => {
        const mobile = matchMedia('(max-width: 1000px)');
        const node = guide.current;
        function sync() {
            if (!mobile.matches) node.close();
            else if (!guideSeen() && !document.querySelector('dialog[open]')) showGuide(node);
        }
        sync();
        mobile.addEventListener('change', sync);
        return () => mobile.removeEventListener('change', sync);
    }, [guide]);

    function finish(destination) {
        try { localStorage.setItem(guideKey, 'done'); }
        catch { /* Navigation still works if storage is blocked. */ }
        guide.current.close();
        if (destination) openSheet(destination);
    }

    return (
        <dialog ref={guide} className="nav-guide" aria-labelledby="guide-heading"
            aria-describedby="guide-copy" onKeyDown={event => event.stopPropagation()} onCancel={() => finish()} onClose={() => setSecond(false)}>
            <div className="guide-card" data-step={second ? 2 : 1}>
                <div aria-live="polite" aria-atomic="true">
                    <span className="guide-progress">QUICK TOUR · {second ? 2 : 1} / 2</span>
                    <h2 id="guide-heading" tabIndex={-1}>{second ? 'Reset your tabs' : 'Explore every page'}</h2>
                    <p id="guide-copy">{second
                        ? <>Tap <strong>Settings</strong>, then <strong>Clear all tabs</strong> to return to Home with just one tab open.</>
                        : <>Tap <strong>Pages</strong> to see the full portfolio. Your current page is highlighted in orange.</>}</p>
                </div>
                <div className="guide-actions">
                    <button onClick={() => second ? setSecond(false) : finish()}>{second ? 'Back' : 'Skip'}</button>
                    <button onClick={() => second ? finish() : setSecond(true)}>{second ? 'Got it' : 'Next →'}</button>
                </div>
            </div>
            <div className="mobile-dock">
                <button className={!second ? 'selected' : ''} onClick={() => finish('Pages')}><FiCopy />Pages</button>
                <button className={second ? 'selected' : ''} onClick={() => finish('Settings')}><FiSettings />Settings</button>
            </div>
        </dialog>
    );
}

export function MobileNavigation({ activeFile, tabCount, select, isBotActive, isChatOpen, chat, clearTabs }) {
    const dialog = useRef(null);
    const guide = useRef(null);
    const [sheet, setSheet] = useState(null);
    const current = shortcuts.some(item => item.file === activeFile) ? activeFile
        : activeFile === extension || isChatOpen ? 'Settings' : 'Pages';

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

    return (
        <nav className="mobile-nav" aria-label="Portfolio">
            <div className="mobile-dock">
                <button aria-haspopup="dialog" aria-expanded={sheet === 'Pages'}
                    className={current === 'Pages' ? 'selected' : ''} onClick={() => setSheet('Pages')}>
                    <FiCopy />Pages
                </button>
                {shortcuts.map(({ file, icon }) => (
                    <button key={file} aria-current={activeFile === file ? 'page' : undefined}
                        onClick={() => select(file)}>
                        {icon}{pageLabels[file]}
                    </button>
                ))}
                <button aria-haspopup="dialog" aria-expanded={sheet === 'Settings'}
                    className={current === 'Settings' ? 'selected' : ''} onClick={() => setSheet('Settings')}>
                    <FiSettings />Settings
                </button>
            </div>
            <NavigationGuide guide={guide} openSheet={setSheet} />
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
                            showGuide(guide.current);
                        }}>
                            <FiHelpCircle />Replay quick tour
                        </button>
                    </>}
                </div>
            </dialog>
        </nav>
    );
}
