import React, { useState } from 'react';
import { Icons } from '../../components/icons/Icons';
import { extensionChangelogData } from '../../data/index.js'; 
import './ExtensionView.css'; 
import '../index.css';

export const ExtensionView = ({ extState, setExtState }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [autoUpdate, setAutoUpdate] = useState(true);
    
    // 'status', 'install', 'settings', or null
    const [openMenu, setOpenMenu] = useState(null); 

    function closeDropdown(event, action) {
        event.currentTarget.closest('.ext-dropdown').previousElementSibling.focus();
        setOpenMenu(null);
        action?.();
    }

    function handleEscape(event) {
        if (event.key !== 'Escape' || !openMenu) return;
        event.currentTarget.querySelector('button[aria-expanded="true"]')?.focus();
        setOpenMenu(null);
    }

    return (
        <div className="ext-container animate-view">
            
            <div className="ext-header-row">
                <div className={`ext-icon-box ${extState === 'uninstalled' ? 'uninstalled' : 'enabled'}`}>
                    <div className={`ext-icon-inner ${extState === 'uninstalled' ? 'dimmed' : ''}`}>
                        <Icons.Bot />
                    </div>
                </div>
                <div>
                    <h1 className="ext-title">Cad Copilot</h1>
                    <div className="ext-meta-row">
                        <span style={{ color: '#4fc1ff' }}>Arshad Specialist</span>
                        <span>Portfolio extension demo</span>
                    </div>
                    <p className="ext-desc">Open the sidebar chat to explore my experience, skills and projects.</p>
                    
                    {/* --- BULLETPROOF OVERLAY ACTIONS ROW --- */}
                    <div className="ext-actions-row" onKeyDown={handleEscape} style={{ position: 'relative', zIndex: openMenu ? 9999 : 1 }}>
                        
                        {/* 1. The Invisible Backdrop (Closes menu when clicking outside) */}
                        {openMenu && (
                            <div 
                                style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9998 }} 
                                onClick={() => setOpenMenu(null)}
                            />
                        )}

                        {/* 2. Disable/Enable Dropdown */}
                        <div style={{ position: 'relative', zIndex: openMenu === 'status' ? 9999 : 1 }}>
                            <button 
                                aria-expanded={openMenu === 'status'}
                                onClick={() => setOpenMenu(openMenu === 'status' ? null : 'status')}
                                className="ext-btn primary"
                            >
                                {extState === 'disabled' ? 'Enable' : 'Disable'} <span>⌄</span>
                            </button>
                            {openMenu === 'status' && (
                                <div className="ext-dropdown">
                                    <button type="button" className="ext-dropdown-item" onClick={event => closeDropdown(event, () => setExtState('enabled'))}>
                                        {extState === 'enabled' ? <Icons.Check /> : <span style={{width: '16px'}}></span>} Enabled
                                    </button>
                                    <button type="button" className="ext-dropdown-item" onClick={event => closeDropdown(event, () => setExtState('disabled'))}>
                                        {extState === 'disabled' ? <Icons.Check /> : <span style={{width: '16px'}}></span>} Disabled
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* 3. Uninstall/Install Dropdown */}
                        <div style={{ position: 'relative', zIndex: openMenu === 'install' ? 9999 : 1 }}>
                            <button 
                                aria-expanded={openMenu === 'install'}
                                onClick={() => setOpenMenu(openMenu === 'install' ? null : 'install')}
                                className="ext-btn secondary"
                            >
                                {extState === 'uninstalled' ? 'Install' : 'Uninstall'} <span>⌄</span>
                            </button>
                            {openMenu === 'install' && (
                                <div className="ext-dropdown">
                                    <button type="button" className="ext-dropdown-item" onClick={event => closeDropdown(event, () => setExtState('enabled'))}>
                                        {extState !== 'uninstalled' ? <Icons.Check /> : <span style={{width: '16px'}}></span>} Installed
                                    </button>
                                    <button type="button" className="ext-dropdown-item" onClick={event => closeDropdown(event, () => setExtState('uninstalled'))}>
                                        {extState === 'uninstalled' ? <Icons.Check /> : <span style={{width: '16px'}}></span>} Uninstalled
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* 4. Settings Gear Dropdown */}
                        <div style={{ position: 'relative', zIndex: openMenu === 'settings' ? 9999 : 1 }}>
                            <button 
                                aria-expanded={openMenu === 'settings'}
                                onClick={() => setOpenMenu(openMenu === 'settings' ? null : 'settings')}
                                aria-label="Extension settings"
                                className="ext-btn secondary icon-only"
                            >
                                <Icons.Settings />
                            </button>
                            {openMenu === 'settings' && (
                                <div className="ext-dropdown">
                                    <button type="button" className="ext-dropdown-item" aria-pressed={autoUpdate}
                                        onClick={event => closeDropdown(event, () => setAutoUpdate(!autoUpdate))}>
                                        {autoUpdate ? <Icons.Check /> : <span style={{width: '16px'}}></span>} Auto Update
                                    </button>
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="ext-tabs-row">
                <button type="button" aria-pressed={activeTab === 'details'} onClick={() => setActiveTab('details')} className={`ext-tab ${activeTab === 'details' ? 'active' : ''}`}>
                    Details
                </button>
                <button type="button" aria-pressed={activeTab === 'changelog'} onClick={() => setActiveTab('changelog')} className={`ext-tab ${activeTab === 'changelog' ? 'active' : ''}`}>
                    Changelog
                </button>
            </div>

            {/* Markdown Body: Details Tab */}
            {activeTab === 'details' && (
                <div className="ext-body">
                    <h2 className="ext-h2">Cad Copilot</h2>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', marginTop: '15px' }}>
                        <span className="ext-tag dark">version 1.2.5</span>
                        <span className={`ext-tag ${extState === 'uninstalled' ? 'grey' : 'blue'}`}>
                            {extState === 'uninstalled' ? 'not installed' : 'installed in demo'}
                        </span>
                    </div>
                    <p>Cad Copilot is a simulated extension. It offers preset answers about my work inside the portfolio.</p>
                    
                    <h3 className="ext-h3">Features</h3>
                        <p>Use the assistant to explore the following topics.</p>                    <ul style={{ paddingLeft: '20px', marginTop: '10px' }}>
                        <li>Quick guidance for exploring the portfolio.</li>
                        <li>Answers about my technical skills and project experience.</li>
                        <li>Pre-configured shortcut buttons because typing is exhausting and I don't want to implement real chatbot lol.</li>
                        <li>A concerning amount of self-awareness and fourth-wall breaks.</li>
                    </ul>
                    
                    <h3 className="ext-h3">Sponsors</h3>
                    <p style={{ color: '#858585' }}>This project is proudly sponsored by excessive caffeine, 3 AM debugging sessions, and the burning desire to finally land a permanent role.</p>
                </div>
            )}

            {/* Markdown Body: Changelog Tab */}
            {activeTab === 'changelog' && (
                <div className="ext-body">
                    <h2 className="ext-h2">Changelog</h2>
                    
                    {extensionChangelogData.map((log, index) => (
                        <div key={index} className="ext-changelog-block">
                            <h3 className="ext-changelog-version">{log.version}</h3>
                            <ul style={{ margin: 0, paddingLeft: '20px' }}>
                                {log.updates.map((update, i) => (
                                    <li key={i}>{update}</li>
                                ))}
                            </ul>
                        </div>
                    ))}

                </div>
            )}
        </div>
    );
};