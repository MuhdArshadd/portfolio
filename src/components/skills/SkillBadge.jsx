import { FaJava } from 'react-icons/fa';
import {
    SiBitbucket, SiCmake, SiCplusplus, SiCucumber, SiDart, SiExpress, SiFirebase,
    SiFlutter, SiGit, SiGithub, SiGitlab, SiGooglemaps, SiJavascript,
    SiJira, SiJsonwebtokens, SiMysql, SiNodedotjs, SiOpenai, SiPostgresql, SiPostman,
    SiPython, SiReact, SiSelenium, SiSupabase, SiSwagger, SiTailwindcss,
    SiTensorflow, SiTypescript, SiVercel, SiVite,
} from 'react-icons/si';
import { VscAzure } from 'react-icons/vsc';
import cloudBuildLogo from './logos/cloud-build.svg';
import karateLogo from './logos/karate.png';
import playwrightLogo from './logos/playwright.svg';
import './SkillBadge.css';

const logos = {
    'Azure PostgreSQL': [VscAzure, '#45a7f5'],
    Bitbucket: [SiBitbucket, '#4d9aff'],
    'C++': [SiCplusplus, '#68a9e5'],
    CMake: [SiCmake, '#76aafa'],
    'Cucumber BDD': [SiCucumber, '#4ed797'],
    Dart: [SiDart, '#59c9f8'],
    'Express.js': [SiExpress, '#ededed'],
    Firebase: [SiFirebase, '#ffc44d'],
    Flutter: [SiFlutter, '#54c5f8'],
    Git: [SiGit, '#f4715e'],
    GitHub: [SiGithub, '#f4f4f4'],
    GitLab: [SiGitlab, '#fc9652'],
    'Google Maps API': [SiGooglemaps, '#60d394'],
    Java: [FaJava, '#f58d63'],
    JavaScript: [SiJavascript, '#f7df1e'],
    Jira: [SiJira, '#65a3ff'],
    'JWT Authentication': [SiJsonwebtokens, '#eaeaea'],
    MySQL: [SiMysql, '#79b6d7'],
    'Node.js': [SiNodedotjs, '#85cf64'],
    OpenAI: [SiOpenai, '#f4f4f4'],
    PostgreSQL: [SiPostgresql, '#76add8'],
    Postman: [SiPostman, '#ff8c61'],
    Python: [SiPython, '#8bbde5'],
    React: [SiReact, '#61dafb'],
    Selenium: [SiSelenium, '#63d97e'],
    Supabase: [SiSupabase, '#48d799'],
    'Swagger UI': [SiSwagger, '#a4df45'],
    'Tailwind CSS': [SiTailwindcss, '#5cd1e4'],
    'TensorFlow Lite': [SiTensorflow, '#ffa247'],
    TypeScript: [SiTypescript, '#65acf5'],
    Vercel: [SiVercel, '#f4f4f4'],
    Vite: [SiVite, '#b496ff'],
};

const brandAliases = {
    'Firebase Cloud Messaging': 'Firebase',
    'GitLab CI': 'GitLab',
    'GitLab CI/CD': 'GitLab',
    'OpenAI API': 'OpenAI',
    'React.js': 'React',
};

const images = {
    // Official icons from Google Cloud, Karate Labs, and the Playwright repository.
    'GCP Cloud Build': cloudBuildLogo,
    'Karate Framework': karateLogo,
    Playwright: playwrightLogo,
};

function getSkillLogo(name) {
    const brand = Object.hasOwn(brandAliases, name) ? brandAliases[name] : name;
    const [Logo, color] = Object.hasOwn(logos, brand) ? logos[brand] : [];
    const image = Object.hasOwn(images, name) ? images[name] : null;
    return { Logo, color, image };
}

export function GroupedSkillBadges({ skills, className, style }) {
    const icons = [];
    const labels = [];

    for (const name of skills) {
        const { Logo, image } = getSkillLogo(name);
        (Logo || image ? icons : labels).push(name);
    }

    return (
        <div className="grouped-skills">
            {[icons, labels].filter(group => group.length).map(group => (
                <div key={group[0]} className="grouped-skills-row">
                    {group.map(name => <SkillBadge key={name} name={name} className={className} style={style} />)}
                </div>
            ))}
        </div>
    );
}

export function SkillBadge({ name, className, style }) {
    const { Logo, color, image } = getSkillLogo(name);
    const hasLogo = Boolean(Logo || image);

    return (
        <span
            className={`${className} skill-badge${hasLogo ? ' skill-badge--logo' : ''}`}
            style={style}
            role={hasLogo ? 'img' : undefined}
            aria-label={hasLogo ? name : undefined}
            tabIndex={hasLogo ? 0 : undefined}
            onClick={hasLogo ? (event) => {
                event.stopPropagation();
                event.currentTarget.focus();
            } : undefined}
        >
            {Logo && <Logo className="skill-badge__icon" color={color} aria-hidden="true" />}
            {image && <img className="skill-badge__icon" src={image} alt="" />}
            {hasLogo ? <span className="skill-badge__tooltip" aria-hidden="true">{name}</span> : name}
        </span>
    );
}
