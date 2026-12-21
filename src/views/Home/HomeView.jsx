import { useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiMail, FiMapPin } from 'react-icons/fi';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { LuFlaskConical } from 'react-icons/lu';
import { testFiles } from '../../testing/files';
import { paintSkyline } from './skyline';
import './HomeView.css';
import '../index.css';

const klClock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kuala_Lumpur',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

function City() {
    const canvas = useRef(null);
    const [clock, setClock] = useState(() => klClock.format());
    const hour = Number(clock.split(':')[0]);
    const lighting = hour < 7 || hour >= 19 ? 'night' : hour >= 18 ? 'sunset' : 'day';

    useEffect(() => {
        let timer;
        function updateClock() {
            const now = new Date();
            setClock(klClock.format(now));
            timer = setTimeout(updateClock, 60000 - (now.getTime() % 60000));
        }

        updateClock();
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const node = canvas.current;
        const observer = new ResizeObserver(() => paintSkyline(node, lighting));
        observer.observe(node);
        return () => observer.disconnect();
    }, [lighting]);

    return (
        <div className="city">
            <div className="landscape">
                <canvas ref={canvas} width="480" height="330"
                    aria-label="Pixel art of the Kuala Lumpur skyline and Petronas Towers" role="img" />
                <div className="monorail" aria-hidden="true"><i /><i /><i /><i /></div>
            </div>
            <div className="city-clock">KL <time dateTime={clock}>{clock}</time> MYT</div>
        </div>
    );
}

const descriptions = [
    'I build and test software that solves practical problems.',
    'I automate API and UI tests.',
    'I trace defects across the stack.',
    'I build APIs and mobile apps.',
    'I use AI to explore new technologies and prototype ideas.',
];

function TypedDescription() {
    const [frame, setFrame] = useState({ index: 0, length: descriptions[0].length, erasing: false });
    const [reduceMotion, setReduceMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    const message = descriptions[frame.index];

    useEffect(() => {
        const preference = matchMedia('(prefers-reduced-motion: reduce)');
        const update = ({ matches }) => setReduceMotion(matches);
        preference.addEventListener('change', update);
        return () => preference.removeEventListener('change', update);
    }, []);

    useEffect(() => {
        if (reduceMotion) return;
        const { index, length, erasing } = frame;
        const complete = !erasing && length === message.length;
        const empty = erasing && length === 0;
        const delay = complete ? 3800 : empty ? 240 : erasing ? 24 : 45;

        const timer = setTimeout(() => {
            if (complete) setFrame({ index, length, erasing: true });
            else if (empty) setFrame({ index: (index + 1) % descriptions.length, length: 0, erasing: false });
            else setFrame({ index, length: length + (erasing ? -1 : 1), erasing });
        }, delay);

        return () => clearTimeout(timer);
    }, [frame, message.length, reduceMotion]);

    return (
        <div className="intro-description">
            <p className="sr-only">{descriptions.join(' ')}</p>
            <p className="intro-typing" aria-hidden="true">
                {descriptions.map(description => <span key={description} className="typing-measure">{description}</span>)}
                <span>{reduceMotion ? descriptions[0] : message.slice(0, frame.length)}</span>
            </p>
        </div>
    );
}

export const HomeView = ({ openFile }) => (
    <main className="workspace-home">
        <div className="intro-grid">
            <div className="intro-copy">
                <div className="intro-meta">
                    <span>Available for hire</span>
                    <FiMapPin aria-hidden="true" /> Kuala Lumpur, MY
                </div>
                <div className="intro-identity">
                    <h1>Muhammad<br />Arshad</h1>
                    <img src="/profile.jpg" alt="Muhammad Arshad" width="140" height="140" />
                </div>
                <h2><span aria-hidden="true">&gt; </span>Software Engineer{' '}<wbr />| Development &amp; Test Automation</h2>
                <TypedDescription />
                <p className="intro-bio">
                    I specialize in software and firmware testing, with a focus on <strong>test automation</strong> for
                    APIs and user interfaces. My background in <strong>backend and mobile development</strong> helps
                    me trace defects across systems and verify fixes.
                </p>
                <dl className="intro-facts">
                    <div><dt>Engineering perspective</dt><dd>QA + DEV</dd></div>
                    <div><dt>Test automation coverage</dt><dd>API + UI</dd></div>
                    <div><dt>CGPA &middot; First Class</dt><dd>3.88</dd></div>
                </dl>
                <div className="intro-actions">
                    <button onClick={() => openFile('projects.js')}>View projects <FiArrowRight /></button>
                    <button className="intro-lab" onClick={() => openFile(testFiles.overview)}>
                        <LuFlaskConical aria-hidden="true" /> Testing Lab
                    </button>
                    <button onClick={() => openFile('contact.css')}><FiMail /> Get in touch</button>
                </div>
                <div className="intro-links">
                    <a href="https://github.com/MuhdArshadd" target="_blank" rel="noreferrer"><FaGithub /> GitHub</a>
                    <a href="https://www.linkedin.com/in/muhdarshad50/" target="_blank" rel="noreferrer"><FaLinkedin /> LinkedIn</a>
                </div>
            </div>
            <City />
        </div>
    </main>
);
