import { fileSystem } from '../../../data/fileSystem';
import { testFiles } from '../../../testing/files';

const testingFiles = Object.values(testFiles).map(name => ({ name, group: 'Testing' }));
export const quickFiles = [...fileSystem, ...testingFiles];

export const fileMenu = [
    { label: 'New Tab', file: 'home.jsx', shortcut: 'Alt+N' },
    { divider: true },
    ...quickFiles.flatMap(({ name }, index) => [
        ...(index === fileSystem.length ? [{ divider: true }] : []),
        { label: 'Open ' + name, file: name },
    ]),
    { divider: true },
    { label: 'Close Tab', command: 'close', shortcut: 'Alt+W' },
    { label: 'Close All Tabs', command: 'closeAll', shortcut: 'Ctrl+K W' },
];
