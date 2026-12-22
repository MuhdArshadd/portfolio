import { useLayoutEffect, useRef, useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiCheck } from 'react-icons/fi';
import './QuickTour.css';

export function QuickTour({ steps, onDismiss, children, mobile = false }) {
    const dialog = useRef(null);
    const [index, setIndex] = useState(0);
    const [title, description] = steps[index];
    const last = index === steps.length - 1;

    useLayoutEffect(() => {
        const node = dialog.current;
        node.showModal();
        node.querySelector('h2').focus({ preventScroll: true });
        return () => node.close();
    }, []);

    useLayoutEffect(() => {
        const card = dialog.current.querySelector('.tour-card');
        card.scrollTop = 0;
        if (!card.contains(document.activeElement)) {
            card.querySelector('h2').focus({ preventScroll: true });
        }
    }, [index]);

    function keyDown(event) {
        event.stopPropagation();
        if (event.target.tagName === 'INPUT' || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft' && index) setIndex(index - 1);
        if (event.key === 'ArrowRight' && !last) setIndex(index + 1);
    }

    return (
        <dialog className={'quick-tour ' + (mobile ? 'tour-mobile' : 'tour-desktop')}
            ref={dialog} aria-labelledby="tour-title" aria-describedby="tour-description"
            onKeyDown={keyDown} onCancel={onDismiss}>
            <section className="tour-card">
                <div aria-live="polite" aria-atomic="true">
                    <div className="tour-progress">
                        Quick tour · {index + 1} of {steps.length}
                        <span aria-hidden="true">{steps.map(([name], i) =>
                            <i key={name} className={i <= index ? 'filled' : ''} />)}</span>
                    </div>
                    <h2 tabIndex={-1} id="tour-title">{title}</h2>
                    <div id="tour-description">{description}</div>
                </div>
                <div className="tour-actions">
                    <button onClick={onDismiss}>Skip</button>
                    {index > 0 && <button className="tour-back" onClick={() => setIndex(index - 1)}>
                        <FiArrowLeft aria-hidden="true" /> Back
                    </button>}
                    <button className="tour-next" onClick={() => last ? onDismiss() : setIndex(index + 1)}>
                        {last ? <>Done <FiCheck aria-hidden="true" /></> : <>Next <FiArrowRight aria-hidden="true" /></>}
                    </button>
                </div>
            </section>
            {children(index, setIndex)}
        </dialog>
    );
}
