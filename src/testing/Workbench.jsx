import { ProjectIcon } from './ProjectIcon';
import React, { useEffect, useRef } from 'react';
import { LuArrowRight as ArrowRight, LuCircleCheck as CircleCheck, LuCircleX as CircleX, LuMinus as Minus, LuPlay as Play, LuSend as Send, LuLoaderCircle as LoaderCircle } from 'react-icons/lu';
import { Instrument, Console } from './Instruments';

function Assertions({ result, go, project }) {
  return <div className="findings">
    <h3>Assertions</h3>
    <ul className="assertions">{result.checks.map(check => <li key={check.label}>
      <span className={check.state}>{check.state === 'pass' ? <CircleCheck/> : check.state === 'fail' ? <CircleX/> : <Minus/>}</span>
      <div><strong>{check.label}</strong><small>{check.detail}</small></div>
      <span className={'status ' + check.state}>{check.state === 'skip' ? 'Skipped' : check.state === 'pass' ? 'Pass' : 'Fail'}</span>
    </li>)}</ul>
    {result.note && <p className={'note' + (result.test.seeded ? ' seeded' : '')}>{result.note}</p>}
    {result.test.seeded && <button className="text-link compare" onClick={() => go(project.id,project.cases.find(t => t.name === 'No readings'))}>
      See the passing empty list case <ArrowRight/></button>}
  </div>;
}

export function Workbench({ record, selected, pick, run, go, historical, progress }) {
  const { project, results } = record;
  const busy = Boolean(progress);
  const live = progress?.project === project && !historical ? progress : null;
  const result = results.find(item => item.test === (live?.test || selected)) || results[0];
  const { test } = result;
  const api = project.id === 'heartcare';
  const heading = useRef(null);
  const instrument = useRef(null);
  const action = api ? 'Send' : project.id === 'mycare' ? 'Run pipeline' : 'Run test';
  const focusRun = () => {
    if (matchMedia('(max-width: 760px)').matches) heading.current?.scrollIntoView({block:'start'});
  };
  const start = single => {
    focusRun();
    run([project], single);
  };
  const liveTest = live?.test;
  useEffect(() => {
    if (liveTest && matchMedia('(max-width: 760px)').matches) instrument.current?.scrollIntoView({ block:'start' });
  }, [liveTest]);
  return <>
    {historical && <div className="past"><button onClick={() => go('runs')}>Test runs</button> / {record.time.toLocaleTimeString()} · Saved result</div>}
    <div className="suite-intro">
      <ProjectIcon project={project}/><div><small>{project.type}</small><h1>{project.name}</h1></div>
      <button disabled={busy} className="secondary" onClick={() => start()}><Play/>Run suite</button>
    </div>
    <p className="muted">{project.intro}</p>
    <div className={'bench ' + project.id}>
      <div className="panel test-nav">
        <h3>{api ? 'Collection · Readings' : project.id==='mycare' ? 'Data sources' : 'Test cases'}</h3>
        {historical && <button className="text-link" onClick={() => go(project.id)}>Open full project <ArrowRight/></button>}
        <div className="choices">
          {results.map(item => <button key={item.test.name} disabled={busy} aria-pressed={item===result}
            onClick={() => { pick(item.test); focusRun(); }}>
            {live && item === result ? <LoaderCircle className="spin"/> :
              item.passed ? <CircleCheck className="pass"/> : <CircleX className="fail"/>}
            {item.test.name}
          </button>)}
        </div>
      </div>
      <section className="panel execution">
        <div className={api ? "run-heading api-heading" : "run-heading"} ref={heading}>
          <div>
            <h2>{test.name}</h2>
            <p className="test-objective"><strong>Objective : </strong> {test.objective}</p>
          </div>
          {api && <div className="request-bar"><b>GET</b><code>/api/health/readings</code><small>Mock</small></div>}
          <button className="primary" disabled={busy} onClick={() => start(test)}>
            {live ? <LoaderCircle className="spin"/> : api ? <Send/> : <Play fill="currentColor"/>}{live ? 'Running' : action}
          </button>
        </div>
        <div className="instruments" ref={instrument}>
          <div className="instrument">
            <Instrument key={test.name} project={project} result={result} live={live}/>
          </div>
          <div className="outputs">
            <Console events={live?.events || result.events} running={Boolean(live)} passed={result.passed}/>
            {live ? <div className="pending"><LoaderCircle className="spin"/>Checking {test.name.toLowerCase()}…</div>
              : <Assertions result={result} go={go} project={project}/>}
          </div>
        </div>
      </section>
    </div>
  </>;
}
