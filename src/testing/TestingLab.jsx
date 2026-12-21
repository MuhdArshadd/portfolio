import React, { useEffect, useRef, useState } from 'react';
import {
    LuActivity as Activity, LuArrowRight as ArrowRight, LuChevronRight as ChevronRight,
    LuCircleCheck as CircleCheck, LuCircleX as CircleX, LuClock3 as Clock3,
    LuLayoutGrid as LayoutGrid, LuList as List, LuPlay as Play
} from 'react-icons/lu';
import { projects, execute } from './suites';
import { LuCalendarClock, LuFileText, LuGitPullRequest, LuHistory, LuMessagesSquare, LuClipboardCheck, LuTestTubes } from 'react-icons/lu';
import { Workbench } from './Workbench';
import { ProjectIcon as Icon } from './ProjectIcon';
import './lab.css';
import './workbench.css';

const testCount = projects.reduce((total, p) => total + p.cases.length, 0);
const timeFormat = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium' });
const summary = results => {
  const passed = results.filter(r => r.passed).length;
  return { passed, failed: results.length - passed };
};

function TestBar({ results }) {
  const { passed, failed } = summary(results);
  return <div className="distribution">
    <div className="segments" aria-hidden="true">{results.map(r =>
      <span className={r.passed ? 'passed' : 'failed'} key={r.test.name}/>)}</div>
    <div className="counts"><span><CircleCheck/>{passed} passed</span>
      {failed > 0 && <span className="bad"><CircleX/>{failed} failed{results.filter(r => !r.passed).every(r => r.test.seeded) && " (seeded)"}</span>}
      <span className="total">{results.length} {results.length === 1 ? "test" : "tests"}</span>
    </div>
  </div>;
}

function Overview({ latest, go, run, layout, setLayout, progress }) {
  return <>
    <section className="qa-method" aria-labelledby="qa-title">
      <div className="method-heading">
        <div>
          <h1 id="qa-title">My QA workflow</h1>
          <p>How I test a feature during a two-week sprint</p>
        </div>
        <button className="primary" disabled={!!progress} onClick={() => run(projects)}>
          <Play fill="currentColor"/>{progress ? "Running…" : "Run all tests"}
        </button>
      </div>
      <ol className="qa-steps">
        <li><LuFileText/><h3>Review requirements</h3>
          <p>I check the software requirement documentation and acceptance criteria against the Figma designs and flag open questions.</p>
        </li>
        <li><LuGitPullRequest/><h3>Design test cases</h3>
          <p>While developers build the feature, I write test cases and agree on expected results with them.</p>
        </li>
        <li><LuTestTubes/><h3>Test and automate</h3>
          <p>I explore the UI, check APIs in Postman and automate repeatable regression tests with selected automation framework.</p>
        </li>
        <li><LuClipboardCheck/><h3>Report and retest</h3>
          <p>I document defects with steps and evidence, verify fixes and share results for the sprint demo.</p>
        </li>
      </ol>
      <ul className="qa-sprint" aria-label="Sprint meetings">
        <li>
          <h3><LuCalendarClock aria-hidden="true"/>Sprint planning</h3>
          <p>I estimate how many hours I’ll need to prepare and run tests for each feature.</p>
        </li>
        <li>
          <h3><LuMessagesSquare aria-hidden="true"/>Daily standup</h3>
          <p>I share what I tested, what’s blocking me and what I’ll test next.</p>
        </li>
        <li>
          <h3><LuHistory aria-hidden="true"/>Sprint retrospective</h3>
          <p>I identify testing bottlenecks and suggest ways to improve the next sprint.</p>
        </li>
      </ul>
    </section>
    <section className="section">
      <div className="lab-section-title"><h2>Projects <small>{projects.length} projects · {testCount} tests</small></h2>
        <div className="switcher">{[['grid',LayoutGrid],['list',List]].map(([mode,Glyph])=>
          <button key={mode} aria-label={mode + ' view'} aria-pressed={layout === mode} onClick={() => setLayout(mode)}>{React.createElement(Glyph)}</button>)}</div>
      </div>
      <div className={'project-grid ' + layout}>
        {projects.map(p => <button key={p.id} className="project" onClick={() => go(p.id, latest[p.id].find(r => !r.passed)?.test)}>
          <Icon project={p}/><div className="lab-project-title"><h3>{p.name}</h3><span>{p.type}</span></div>
          <ChevronRight className="arrow"/>
          <TestBar results={latest[p.id]}/>
        </button>)}
      </div>
    </section>
  </>;
}

function Runs({ history, openRun, go, compact = false }) {
  const items = compact ? history.slice(0, 4) : history;
  return <section className="section runs">
    <div className="lab-section-title">{compact ? <h2>Recent test runs</h2> : <h1>Test runs</h1>}
      {compact && <button className="text-link" onClick={() => go('runs')}>View all <ArrowRight/></button>}
    </div>
    {!compact && <p className="muted">Latest runs from this session, including the automatic checks when the lab opens. Select a run to inspect its results.</p>}
    <div className="history-table">
      {items.map(record => {
        const {project, results, time} = record;
        const {failed,passed} = summary(results);
        return <button key={record.id} onClick={() => openRun(record)}>
          <Icon project={project} small/>
          <span className="run-name">{project.name}<small>{results.length === 1 ? results[0].test.name : project.type}</small></span>
          <span className="run-count">{passed}/{results.length} passed</span>
          <span className={'badge ' + (failed ? 'fail' : 'pass')}>{failed ? <><CircleX/>{failed} failed</> : <><CircleCheck/>Passed</>}</span>
          <time><Clock3/>{timeFormat.format(time)}</time><ChevronRight className="arrow"/>
        </button>;
      })}
    </div>
  </section>;
}


const initial = await Promise.all(projects.map(project => execute(project)));
initial.forEach((record, index) => { record.id = index; });

export default function TestingLab({ active, choices, openTest, pick }) {
  const [history, setHistory] = useState(initial);
  const [latest, setLatest] = useState(Object.fromEntries(initial.map(record => [record.project.id,record.results])));
  const [layout, setLayout] = useState('grid');

  const selected = choices[active];
  const [notice, setNotice] = useState('');
  const [progress, setProgress] = useState(null);
  const nextId = useRef(initial.length);
  const timer = useRef(null);
  const past = active === 'runs' ? choices.record : null;
  const project = past?.project || projects.find(p => p.id === active);

  useEffect(() => () => clearTimeout(timer.current), []);

  function go(page, test) {
    openTest(page, test);
  }

  async function run(suites, single) {
    if (progress) return;
    clearTimeout(timer.current);
    setNotice('');
    if (past) go(suites[0].id, single || selected);
    const records = [];
    const total = single ? 1 : suites.reduce((n,p) => n + p.cases.length, 0);
    let index = 0;
    let previous;
    let stages;
    let screen;
    function report(event) {
      if (previous !== event.test) {
        previous = event.test;
        index++;
        stages = [];
        screen = null;
      }
      if (Array.isArray(event.data)) stages = [...stages,event.data];
      if (event.data instanceof HTMLElement) screen = event.data;
      setProgress({ ...event, stages, screen, index, total });
    }
    try {
      for (const p of suites) {
        records.push(await execute(p, single ? [single] : p.cases, report));
      }
    } finally {
      setProgress(null);
    }
    for (const record of records) record.id = nextId.current++;
    setHistory(previous => [...records,...previous].slice(0,50));
    setLatest(previous => {
      const updated = { ...previous };
      for (const { project, results } of records) {
        updated[project.id] = previous[project.id].map(item => results.find(r => r.test === item.test) || item);
      }
      return updated;
    });

    const { passed, failed } = summary(records.flatMap(r => r.results));
    setNotice('Run complete · ' + passed + ' passed' + (failed ? ' · ' + failed + ' failed' : ''));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(''), 3500);
  }


  function openRun(record) {
    openTest('runs', record.results.find(r => !r.passed)?.test || record.results[0].test, record);
  }

  if (!active) return null;
  return <div className="testing-view">
    <div className="lab-canvas">
      {active === 'overview' && <Overview latest={latest} go={go} layout={layout} setLayout={setLayout} progress={progress} run={run}/>}
      {!project && <Runs history={history} compact={active === 'overview'} openRun={openRun} go={go}/>}
      {project && <Workbench key={active} progress={progress} record={past || { project, results: latest[project.id] }}
        historical={Boolean(past)} selected={selected} pick={test => pick(active, test)} run={run} go={go}/>}
    {progress && (project !== progress.project || past) && <div role="status" className="run-progress">
      <Activity size={18}/><span>{progress.index} / {progress.total} · {progress.project.name}<small>{progress.test.name} · {progress.events.at(-1).text}</small></span>
      <progress value={progress.index - 1 + (1 - 1 / (1 + progress.events.length))} max={progress.total}/>
    </div>}
    {!project && <div role="status" className={'notice' + (notice ? ' visible' : '')}>{notice && <><Activity/>{notice}</>}</div>}

    </div>
  </div>;
}
