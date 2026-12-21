import React from 'react';
import { testPage } from '../../../testing/files';
import { Icons } from '../../icons/Icons';
import './StatusBar.css';

const formats = {jsx:'JavaScript JSX',js:'JavaScript',json:'JSON',html:'HTML',css:'CSS',gitignore:'Ignore'};
export const StatusBar = ({activeFile}) => {
    const extension = activeFile.split(' (')[0].split('.').pop();
    return (
        <div className="status-bar">
            <div className="status-left">
                <div className="status-item"><Icons.Branch /><span>main*</span></div>
                <div className="status-item"><Icons.Error /><span>0</span><Icons.Warning /><span>0</span></div>
            </div>
            <div className="status-right">
                <div className="status-item"><span>{activeFile}</span></div>
                <div className="status-item"><span>UTF-8</span></div>
                <div className="status-item"><span>{formats[extension] ?? (testPage(activeFile) ? 'Testing' : 'Extension')}</span></div>
                <div className="status-item"><Icons.Check /><span>Prettier</span></div>
            </div>
        </div>
    );
};