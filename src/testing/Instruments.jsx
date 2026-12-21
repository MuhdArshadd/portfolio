import React, { useEffect, useRef, useState } from 'react';
import { LuCalendarDays as CalendarDays, LuChevronRight as ChevronRight, LuCodeXml as Code2, LuExternalLink as ExternalLink, LuPackage as Package, LuTerminal as Terminal, LuDatabase as Database } from 'react-icons/lu';
import bookingSource from './booking.js?raw';
import pipelineSource from './pipeline.js?raw';
import suiteSource from './suites.js?raw';
import { makeScreen } from './booking';

const pretty = data => typeof data === 'string' ? data : JSON.stringify(data, null, 2);

function Code({ source }) {
  return <pre className="source">{source.trim().split('\n').map((line,index) =>
    <span className="code-line" key={index}><i>{index+1}</i><span>{line.split(/('.*?'|".*?"|\b(?:async|const|let|await|function|return|for|if|else|true|false|import|from)\b)/g)
      .map((part,i) => i%2 ? <span className={/^['"]/.test(part) ? 'literal' : 'keyword'} key={i}>{part}</span> : part)}</span></span>)}</pre>;
}

export function Console({ events, running, passed }) {
  const scroll = useRef(null);
  useEffect(() => {
    if (running) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [events, running]);
  return <section className="terminal">
    <div><Terminal size={16}/>Test output
      <span className={running ? 'running' : passed ? 'pass' : 'fail'}>
        {running ? 'Running…' : passed ? 'Passed' : 'Failed'}
      </span>
    </div>
    <div ref={scroll} className="log" role="log" tabIndex={0} aria-label="Test execution log">
      {events.map((event,i) => <div key={i}>
        <time>+{(event.elapsed / 1000).toFixed(2)}s</time>
        <b className={event.state}>{event.state?.toUpperCase() || '›'}</b>
        <span>{event.text}</span>
      </div>)}
    </div>
  </section>;
}

function Tabs({ tabs, value, change }) {
  return <div className="lab-tabs">{tabs.map(tab =>
    <button key={tab} aria-pressed={tab === value} onClick={() => change(tab)}>{tab}</button>)}</div>;
}

function Api({ result, running }) {
  const [request,setRequest] = useState('Headers');
  const [response,setResponse] = useState('Body');
  const { test, status, body } = result;
  return <div className="api-workbench">

    <div className="http-panes">
      <div>
        <h3>Request</h3>
        <Tabs tabs={['Headers','Params','Tests']} value={request} change={setRequest}/>
        {request === 'Headers' && <><div className="kv"><span>Accept</span><code>application/json</code></div>
          <p className="caption">Simulated signed-in user. The browser uses a fictional response.</p></>}
        {request === 'Params' && <p className="caption">No query parameters. The signed-in account identifies the readings.</p>}
        {request === 'Tests' && <Code source={test.script}/> }
      </div>
      <div>
        <h3>Response <small className={status === 500 ? 'fail' : 'pass'}>{running ? 'Sending…' : 'HTTP ' + status}</small></h3>
        <Tabs tabs={['Body','Headers']} value={response} change={setResponse}/>
        {running ? <div className="waiting">Evaluating {test.name.toLowerCase()}…</div> : response === 'Body'
          ? <Code source={pretty(body) || 'No response'}/>
          : <div className="kv"><span>Content-Type</span><code>application/json</code></div>}
      </div>
    </div>
  </div>;
}

function Cinema({ result, live }) {
  const mount = useRef(null);
  const { test } = result;
  const liveScreen = live?.screen;
  useEffect(() => {
    const screen = liveScreen || makeScreen();
    if (!liveScreen) {
      for (const name of test.clicks || []) screen.querySelector('[data-seat="' + name + '"]').click();
      if (!test.clicks) screen.querySelector('.dates button:last-child').click();
    }
    mount.current.replaceChildren(screen);
    // Keep the runner in control of the fixture while reviewing the evidence.
    mount.current.inert = true;
  }, [test, liveScreen]);
  const code = test.clicks ? bookingSource.slice(bookingSource.indexOf('export async function testSeats'), bookingSource.indexOf('export async function testDates'))
    : bookingSource.slice(bookingSource.indexOf('export async function testDates'));
  const inputs = test.clicks ? 'const clicks = ' + pretty(test.clicks).replace(/\s+/g,' ') + ';\nconst expected = ' +
    pretty(test.expected).replace(/\s+/g,' ') + ';\n\n' : '';
  return <>
    <div ref={mount} className="stage" aria-label="Local cinema booking test surface"/>
    <details className="source-panel" open>
      <summary><Code2/>Test code · booking.js</summary>
      <Code source={inputs + code}/>
    </details>
    <a className="text-link original" href="https://github.com/MuhdArshadd/cinema-booking-flow-playwright-practice/tree/main/tests"
       target="_blank" rel="noreferrer">Original GSC Playwright tests <ExternalLink size={14}/></a>
  </>;
}

const milestones = [['Jan 15','6 months','2027-01-15'],['Apr 15','3 months','2027-04-15'],['Jul 15','Expiry','2027-07-15']];
function Expiry({ result, live }) {
  const { today, stock } = result.test;
  const code = suiteSource.slice(suiteSource.indexOf('const expires'),suiteSource.indexOf("await step('Eligible")).replace(/^ {6}/gm,'');
  return <>
    <div className="batch">
      <div><Package/>Batch HC-015 <small>{stock} in stock</small></div>
      <p><CalendarDays/>Test date <strong>{today}</strong></p>
      <ol className="timeline">
        {milestones.map(([date,label,key]) => <li key={key} className={today>=key ? 'reached' : ''}>
          <i/><strong>{date}</strong><small>{label}</small>
        </li>)}
      </ol>
      <p className="caption">2027 reminder schedule · expires 15 July</p>
      <div className="expected"><small>Expected</small>{result.test.expected.join(' + ') || 'No reminders'}</div>
      <div className="expected"><small>Observed</small>{live ? 'Evaluating…' : result.output?.reminders.join(' + ') || 'No reminders'}</div>
    </div>
    <details className="source-panel"><summary><Code2/>Reminder rule · suites.js</summary><Code source={code}/></details>
  </>;
}

const stages = ['Extract','Clean','Validate','Insert'];
function Pipeline({ result, live }) {
  const [view, setView] = useState(0);
  const [previous, setPrevious] = useState(result);
  if (previous !== result) {
    setPrevious(result);
    setView(3);
  }
  const index = live ? Math.max(0, live.stages.length - 1) : view;
  const data = live ? live.stages[index] : result.stages?.[index];
  const {feed} = result.test;
  const sample = result.input;
  return <>
    <div className="flow">
      {stages.map((label,i) => <button disabled={Boolean(live)} aria-pressed={index===i} key={label} onClick={() => setView(i)}>
        <span>{i+1}</span>{label}
      </button>)}
    </div>
    <div className="stage-preview">
      <h3><Database size={17}/>{index===3 ? feed.table + ' · memory' : feed.source}</h3>
      {index===0 && <details><summary>Source HTML</summary><pre>{sample}</pre></details>}
      {data?.map((row,i) => <div className="record" key={i}><small>Row {i+1}</small>
        {typeof row==='string' ? <strong className={row==='Accept' ? 'pass':'warn'}>{row}</strong>
          : <pre>{pretty(row)}</pre>}</div>)}
      {!data && <p>Reading source…</p>}
      {!live && <div className="step-buttons"><button disabled={!index} onClick={() => setView(index-1)}>Back</button>
        {index<3 && <button onClick={() => setView(index+1)}>Next step <ChevronRight/></button>}</div>}
    </div>
    <details className="source-panel"><summary><Code2/>Pipeline · pipeline.js</summary>
      <Code source={pipelineSource.slice(pipelineSource.indexOf('function normalize'))}/></details>
  </>;
}

export function Instrument({ project, result, live }) {
  const Component = {heartcare:Api, cinema:Cinema, expiry:Expiry, mycare:Pipeline}[project.id];
  return <Component result={result} live={live} running={Boolean(live)}/>;
}
