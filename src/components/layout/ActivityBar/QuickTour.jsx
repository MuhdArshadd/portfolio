import { useLayoutEffect, useRef, useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiCheck } from 'react-icons/fi';
import './QuickTour.css';

export function QuickTour({ steps, tour, children, mobile = false }) {
    const dialog = useRef(null);
    const [index, setIndex] = useState(0);
    const [title, description] = steps[index];
    const { welcome } = tour;
    const last = index === steps.length - 1;

    function advance() {
        if (welcome) tour.start();
        else if (last) tour.complete();
        else setIndex(index + 1);
    }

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
    }, [index, welcome]);

    function keyDown(event) {
        event.stopPropagation();
        if (event.target.tagName === 'INPUT' || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft' && index) setIndex(index - 1);
        if (event.key === 'ArrowRight' && !last) advance();
    }

    return (
        <dialog className={'quick-tour ' + (welcome ? 'tour-welcome' : mobile ? 'tour-mobile' : 'tour-desktop')}
            ref={dialog} aria-labelledby="tour-title" aria-describedby="tour-description"
            onKeyDown={keyDown} onCancel={tour.dismiss}>
            <section className="tour-card">
                <div aria-live="polite" aria-atomic="true">
                    <div className="tour-progress">
                        {welcome && <img src="/profile.jpg" alt="" width="48" height="48" />}
                        Quick tour · {welcome ? steps.length + ' steps' : (index + 1) + ' of ' + steps.length}
                        {!welcome && (
                            <span aria-hidden="true">{steps.map(([name], i) =>
                                <i key={name} className={i <= index ? 'filled' : ''} />)}</span>
                        )}
                    </div>
                    <h2 tabIndex={-1} id="tour-title">{welcome ? 'Welcome to my portfolio!' : title}</h2>
                    <div id="tour-description">{welcome
                        ? 'I’m Arshad. Let me show you how to find my projects, explore my experience and try an interactive test.'
                        : description}</div>
                </div>
                <div className="tour-actions">
                    <button onClick={tour.dismiss}>Skip</button>
                    {index > 0 && <button className="tour-back" onClick={() => setIndex(index - 1)}>
                        <FiArrowLeft aria-hidden="true" /> Back
                    </button>}
                    <button className="tour-next" onClick={advance}>
                        {last ? <>Done <FiCheck aria-hidden="true" /></> : <>{welcome ? 'Start tour' : 'Next'} <FiArrowRight aria-hidden="true" /></>}
                    </button>
                </div>
            </section>
            {!welcome && children(index, setIndex)}
        </dialog>
    );
}
