
import { workflows } from './data.js';

const stages = [
  ['TravelExplore', 'Collect'], ['DataObject', 'Clean'], ['Storage', 'Store'], ['Public', 'Display'],
];

export function setupPipeline({ icon, image, escape, onOpenRecord }) {
  const dialog = document.getElementById('pipeline');
  let selected = 'food';
  let index = 0;
  let replay;
  const stop = () => {
    clearInterval(replay);
    replay = undefined;
  };
  const json = value => '<pre><code>' + escape(JSON.stringify(value, null, 2)) + '</code></pre>';

  function render(focus) {
    const workflow = workflows[selected];
    const content = [
      '<h3>' + workflow.source + '</h3><p>' + workflow.method + '</p><span class="field-label">Captured sample fields</span>' + json(workflow.raw),
      '<h3>Normalize the record</h3><p>Trim text and standardize the fields MYCare reads. Some source workflows add category, location, or hours.</p>' +
        '<div class="record-pair"><div><span class="field-label">Captured</span>' + json(workflow.raw) +
        '</div><div><span class="field-label">Normalized</span>' + json(workflow.clean) + '</div></div>',
      '<h3>Write to PostgreSQL</h3><p>The original collector saves the cleaned record to the table below. The replay uses a hardcoded row.</p>' +
        '<span class="field-label">' + workflow.table + '</span>' + json(workflow.clean),
      '<h3>Read the record in MYCare</h3><p>The app’s controller reads the stored fields and presents them in ' + workflow.screen + '.</p>' +
        '<div class="published-record">' + image(workflow.image) + '<div><small>' + workflow.screen +
        '</small><strong>' + workflow.record + '</strong></div></div>' +
        '<button class="primary" data-pipe="open">Open this record in the phone ' + icon('ArrowForward') + '</button>',
    ];
    dialog.innerHTML = '<div class="pipeline-header"><div><h2 id="pipeline-title">How data gets here</h2>' +
      '<p>Replay a sample record through MYCare’s collection workflow.</p></div>' +
      '<button class="icon-button" data-pipe="close" aria-label="Close workflow">' + icon('Close') + '</button></div>' +
      '<div class="pipeline-sources" aria-label="Data workflows">' + Object.entries(workflows).map(([key, value]) =>
        '<button class="chip" data-pipe="source" data-key="' + key + '" aria-pressed="' + (key === selected) + '">' +
        value.label + '</button>').join('') + '</div>' +
      '<ol class="stages" aria-label="Collection stages">' + stages.map(([symbol, label], stage) =>
        '<li><button data-pipe="stage" data-key="' + stage + '"' + (stage === index ? ' aria-current="step"' : '') +
        '><span>' + icon(stage < index ? 'Check' : symbol) + '</span>' + label + '</button></li>').join('') + '</ol>' +
      '<section class="pipeline-step" aria-label="' + stages[index][1] + '">' + content[index] + '</section>' +
      '<div class="pipeline-footer"><small>Simulation · Sample data</small><button class="outline" data-pipe="play">' +
      icon(replay ? 'Close' : 'PlayArrow') + (replay ? 'Pause replay' : 'Replay') + '</button></div>';
    if (focus) dialog.querySelector(focus)?.focus();
  }

  document.getElementById('show-pipeline').addEventListener('click', () => {
    render('[data-pipe="close"]');
    dialog.showModal();
  });
  dialog.addEventListener('close', stop);
  dialog.addEventListener('click', event => {
    const control = event.target.closest('[data-pipe]');
    if (!control) return;
    const { pipe, key } = control.dataset;
    switch (pipe) {
      case 'close': dialog.close(); break;
      case 'source':
        stop();
        selected = key;
        index = 0;
        render('[data-pipe="source"][data-key="' + key + '"]');
        break;
      case 'stage':
        stop();
        index = Number(key);
        render('[data-pipe="stage"][data-key="' + key + '"]');
        break;
      case 'play':
        if (replay) stop();
        else {
          index = 0;
          replay = setInterval(() => {
            index += 1;
            if (index === stages.length - 1) stop();
            render('[data-pipe="play"]');
          }, 2400);
        }
        render('[data-pipe="play"]');
        break;
      case 'open':
        dialog.close();
        onOpenRecord(workflows[selected].route);
        break;
    }
  });
}
