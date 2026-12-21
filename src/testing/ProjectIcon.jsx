import { LuBox, LuDatabase, LuHeartPulse, LuTicket } from 'react-icons/lu';

const art = { heartcare: LuHeartPulse, cinema: LuTicket, expiry: LuBox, mycare: LuDatabase };

export function ProjectIcon({ project, small = false }) {
    const Glyph = art[project.id];
    return <span className={'symbol ' + project.id + (small ? ' small' : '')}><Glyph size={small ? 18 : 25} /></span>;
}
