import { useState, useRef, useEffect } from 'react';
import { LuFlaskConical } from 'react-icons/lu';
import { Icons } from '../../icons/Icons';
import { MobileNavigation } from './MobileNavigation';
import './ActivityBar.css';

export const ActivityBar = ({
    activeFile, tabCount, activeSidebar, sidebarVisible, handleSidebarClick,
    isChatOpen, setIsChatOpen, isBotActive, openFile, openTest, closeAllFiles
}) => {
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
    const panel = name => ({className:'activity-icon'+(activeSidebar===name && sidebarVisible?' active':''),
        onClick:()=>{setMenu(null);handleSidebarClick(name)}});
    return <div ref={bar} className="workspace-navigation">
        <nav className="activity-bar" aria-label="Editor tools">
            <button {...panel('explorer')} aria-label="Explorer"><Icons.Files/></button>
            <button {...panel('testing')} aria-label="Testing" title="Testing" aria-expanded={activeSidebar === 'testing' && sidebarVisible}>
                <LuFlaskConical size={23} strokeWidth={1.7}/>
            </button>
            <button {...panel('git')} aria-label="Source control">
                <span className="notification-wrapper"><Icons.Git/><span className="notification-badge">1</span></span>
            </button>
            {isBotActive && <button aria-label="Cad Copilot" aria-expanded={isChatOpen} className={'activity-icon bot-pill'+(isChatOpen?' active':'')} onClick={chat}>
                <Icons.Bot/><span className="bot-pill-text">Cad Copilot</span>
            </button>}
            <button {...panel('extensions')} aria-label="Extensions"><Icons.Extensions/></button>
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
        <MobileNavigation openTest={openTest} activeFile={activeFile} tabCount={tabCount} select={select}
            isBotActive={isBotActive} isChatOpen={isChatOpen} chat={chat}
            clearTabs={() => {
                setIsChatOpen(false);
                closeAllFiles();
            }}
        />
    </div>;
};
