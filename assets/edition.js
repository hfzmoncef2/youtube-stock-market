// Reuse the team's chart nodes. An expanded article still has one copy of every figure.
(() => {
  const $ = sel => document.querySelector(sel);
  const figures = document.querySelectorAll('.plate');
  for (const plate of figures) {
    const chart = document.getElementById(plate.dataset.chart).closest('figure');
    const number = plate.closest('section').id.split('-').at(-1);
    const slot=document.createElement('div');
    slot.className='figure-slot wide';
    chart.before(slot);
    plate.id = 'figure-' + number;
    plate.append(chart);
  }
  // Read supplements without leaving the article. Each chart has a single live
  // node, so closing and reopening it keeps the slider, answers and tooltips.
  const reader = $('#reader');
  const content = $('#reader-body');
  const closeButton = $('#reader-close');
  const topic = $('#reader-topic');
  const noteSelect = $('#reader-chapters');
  const notes = [...document.querySelectorAll('.notebook')];
  const chapters = [...document.querySelectorAll('.feature')];
  const context = i => i===6 ? 'Conclusion' : 'Chapter '+(i+1);
  const shortTitle = i => chapters[i].querySelector('.folio').lastChild.textContent.trim();
  let visit = null;
  const returns = [];
  function move(node, destination) {
    const marker=document.createComment('reading position');
    node.before(marker);
    destination.append(node);
    returns.push(()=>marker.replaceWith(node));
  }
  function release() {
    tip.hide();
    result.hidden=true;
    standings.hidden=true;
    while(returns.length) returns.pop()();
    content.replaceChildren();
    content.scrollTop=0;
  }
  function openReader(button) {
    if (visit) return;
    const id = String(Date.now());
    visit = {id,button,top:button.getBoundingClientRect().top,x:scrollX,y:scrollY,
      previousRestoration:history.scrollRestoration};
    // A browser back gesture dismisses the sheet instead of leaving the story.
    try {
      history.scrollRestoration='manual';
      history.pushState({subscriberSheet:id},'');
    } catch (_) { /* The file may be embedded in a sandboxed preview. */ }
    // Prevent a temporary chart resize from clamping the scroll position at the footer.
    document.body.style.setProperty('--article-height',document.documentElement.scrollHeight+'px');
    document.documentElement.classList.add('reading');
    reader.append($('#tip'));
    reader.showModal();
  }
  function page(kind, label, heading) {
    release();
    reader.dataset.kind=kind;
    topic.textContent=label;
    noteSelect.hidden=kind!=='library';
    closeButton.querySelector('span').textContent=kind==='notes'||kind==='library'?'Close notes':'Close';
    if(heading){
      const h=document.createElement('h2');
      h.className='reader-heading';
      h.textContent=heading;
      content.append(h);
    }
    content.scrollTop=0;
    if (kind!=='library' || document.activeElement!==noteSelect) closeButton.focus({preventScroll:true});
  }
  function leave(fromHistory=false){
    if(!visit)return;
    const origin=visit;
    visit=null;
    sequence++;
    stop();
    release();
    document.body.append($('#tip'));
    result.hidden=true;
    standings.hidden=true;
    reader.close();
    document.documentElement.classList.remove('reading');
    document.body.style.removeProperty('--article-height');
    // Keep the trigger on the same line even if a new investment changed the
    // length of the first paragraph or the size of the printed receipt.
    function restore(){
      if(visit)return;
      const b=origin.button;
      if(b.isConnected && b.getClientRects().length){
        b.focus({preventScroll:true});
        const dy=b.getBoundingClientRect().top-origin.top;
        if(Math.abs(dy)>.5)window.scrollBy({top:dy,behavior:'instant'});
      }else window.scrollTo({left:origin.x,top:origin.y,behavior:'instant'});
      if(origin.previousRestoration)history.scrollRestoration=origin.previousRestoration;
    }
    restore();
    if(!fromHistory && history.state?.subscriberSheet===origin.id){
      addEventListener('popstate',restore,{once:true});
      history.back();
    }
    requestAnimationFrame(restore);
  }
  closeButton.onclick=()=>leave();
  reader.addEventListener('cancel',e=>{e.preventDefault();leave()});
  reader.addEventListener('click',e=>{
    if(e.target.closest('.fold,[data-dismiss]'))leave();
    else if(e.target===reader){
      const box=reader.getBoundingClientRect();
      if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)leave();
    }
  });
  window.addEventListener('popstate',()=>{if(visit)leave(true)});
  function showNotes(i,library=false){
    page(library?'library':'notes',library?'Research notes':context(i)+' · Research notes',chapters[i].querySelector('h2').textContent);
    noteSelect.value=String(i);
    const section=notes[i].querySelector('.chapter');
    move(section,content);
    // Include the live lead figure at the right point in the full text.
    // Reserve its footprint in the inert page behind the sheet.
    // The forecast game of chapter 4 is played on the chapter page; its answers are in the full sheet of the notes.
    const plate=chapters[i].querySelector('.plate:not([data-chart="prints"])');
    if(plate){
      const slot=section.querySelector('.figure-slot');
      const spacer=document.createElement('div');
      spacer.style.height=plate.getBoundingClientRect().height+'px';
      spacer.className='plate reserved';
      plate.before(spacer);
      returns.push(()=>spacer.remove());
      move(plate,slot);
    }
    content.scrollTop=0;
  }
  notes.forEach((detail,i)=>{
    const trigger=document.createElement('button');
    trigger.type='button';
    trigger.className='notes-link';
    trigger.textContent=detail.querySelector('summary').textContent;
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls','reader');
    detail.hidden=true;
    detail.before(trigger);
    trigger.onclick=()=>{openReader(trigger);showNotes(i)};
    noteSelect.add(new Option(context(i)+(i===6?'':' · '+shortTitle(i)),String(i)));
  });
  noteSelect.onchange=()=>showNotes(+noteSelect.value,true);
  const colophon=$('.colophon');
  const about=document.createElement('button');
  about.id='about';
  about.className='notes-link';
  about.type='button';
  about.textContent=colophon.querySelector('summary').textContent;
  about.setAttribute('aria-haspopup','dialog');
  about.setAttribute('aria-controls','reader');
  colophon.hidden=true;
  colophon.before(about);
  about.onclick=()=>{
    openReader(about);
    page('about','The Subscriber',about.textContent);
    colophon.querySelectorAll('p').forEach(p=>move(p,content));
  };
  $('#expand').onclick=()=>{openReader($('#expand'));showNotes(0,true)};
  function showComparison(withBack){
    page('comparison',withBack?'Your investment · All four channels':'Chapter 1 · The comparison','What $1,000 bought by August 2019');
    move(standings,content);
    standings.hidden=false;
    standings.innerHTML=breakdown()+'<p>All four gained subscribers. Only PewDiePie gained weekly views. The S&amp;P 500 ended at '+dollars(channels[0].market.at(-1))+'.</p>';
    if(withBack){
      const back=document.createElement('button');
      back.type='button';
      back.className='back-to-bet';
      back.textContent='← Back to '+pretty(selected.name);
      back.onclick=()=>showInvestment(position);
      standings.prepend(back);
    }
    move($('#fig-subs').closest('figure'),content);
  }
  document.querySelectorAll('.jump').forEach(button=>{
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls','reader');
    button.onclick=()=>{
      const i=chapters.indexOf(button.closest('.feature'));
      openReader(button);
      if(i===0){showComparison(false);return}
      page('figure',context(i)+' · '+shortTitle(i));
      const target=document.getElementById(button.dataset.target).closest('figure');
      move(target,content);
    };
  });
  $('#guess-title').textContent = 'Pick the chart you think belongs to MrBeast.';
  $('#guess-title + p').textContent = 'Each bar is a week. Above zero, growth beat its previous 12-week average. Scales differ.';
  $('#chapter-5 .plate h3').textContent='The lead after a spike';
  $('#chapter-5 .plate figcaption p').textContent='Views per week. A spike is a week whose views jump far above the channel’s last 12 weeks: more than three times its usual ups and downs. Stocks get the same rule.';
  function selectTesla(which){
    document.querySelectorAll('#tesla-switch button').forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===which);
      document.getElementById(b.getAttribute('aria-controls')).hidden=i!==which;
    });
    $('#tesla-read').textContent=which?'Averaging spreads the jump across two weeks. Tesla gains 12%, then 14%.':'Using the last closing price, Tesla gains 27% in a single week.';
  }
  document.querySelectorAll('#tesla-switch button').forEach((b,i)=>b.onclick=()=>selectTesla(i));
  selectTesla(0);
  const peer=$('#peer-tabs');
  peer.innerHTML=$('#ad-tabs').innerHTML;
  function syncPeer(){
    [...peer.children].forEach((b,i)=>b.setAttribute('aria-pressed',$('#ad-tabs').children[i].getAttribute('aria-pressed')));
  }
  $('#ad-tabs').addEventListener('click',syncPeer);
  [...peer.children].forEach((b,i)=>b.onclick=()=>$('#ad-tabs').children[i].click());
  // Taps and keyboard focus also reveal the chart information.
  const expose=e=>{
    const t=e.target.closest('[data-tip]');
    if(!t?.dataset.tip){tip.hide();return}
    const r=t.getBoundingClientRect();
    tip.show(t.dataset.tip,r.left+r.width/2,r.top);
  };
  document.addEventListener('click',expose);
  document.addEventListener('focusin',e=>{
    if(!e.target.dataset.tip)return;
    requestAnimationFrame(()=>{if(document.activeElement===e.target)expose(e)});
  });
  document.addEventListener('focusout',tip.hide);
  document.addEventListener('scroll',()=>{
    const a=document.activeElement;
    if(a?.dataset.tip && a.matches(':focus-visible')){
      const r=a.getBoundingClientRect();
      if(r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth){
        expose({target:a});return;
      }
    }
    tip.hide();
  },true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')tip.hide()});
  const data = window.CH1, reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const count = data.index.v.length;
  const pretty = name => name==='CaseyNeistat'?'Casey Neistat':name;
  const dollars = n => '$' + (Math.round(n / 10) * 10).toLocaleString('en-US');
  const date = i => new Date(Date.parse(data.index.start)+604800000*i).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const track = v => v.map(n => 1000*n/v[0]);
  const result = $('#result'),week=$('#week'), play=$('#play');
  const pic = c => `assets/img/${c.key}.jpg`;
  const channels = data.channels.map(c=>({...c,sub:track(c.subs),view:track(c.views),market:track(data.index.v)}));
  let selected=null,animation=null,sequence=0,position=0;
  week.max=count-1;
  const choices=$('#tickets');
  $('#surprise').onclick=()=>buy(channels[Math.floor(Math.random()*channels.length)],$('#surprise'));
  const standings=$('#standings'), compare=$('#compare');
  const breakdown=()=>'<table><thead><tr><th>Channel</th><th>By views</th><th>By subscribers</th></tr></thead><tbody>'+channels.map(c=>'<tr '+(selected===c?'class="chosen-row"':'')+'><th>'+pretty(c.name)+'</th><td>'+dollars(c.view.at(-1))+'</td><td>'+dollars(c.sub.at(-1))+'</td></tr>').join('')+'</tbody></table>';
  channels.forEach(c=>{
    const b=document.createElement('button');
    b.type='button';
    b.dataset.key=c.key;
    b.setAttribute('aria-pressed','false');
    b.innerHTML='<img alt=""><span><strong>'+pretty(c.name)+'</strong><small>'+(c.views[0]/1e6).toFixed(1)+'M views/week</small><span class="invest">Invest →</span></span>';
    b.querySelector('img').src=pic(c);
    b.setAttribute('aria-haspopup','dialog');
    b.onclick=()=>buy(c,b);
    choices.append(b);
  });
  function axes(c){
    const width=$('#race').clientWidth;
    if(!width)return;
    const W=width,H=W<530?224:264,L=46,R=W-11,T=16,B=H-30;
    const top=Math.ceil(Math.max(...c.view,...c.sub,...c.market)/1000)*1000;
    const X=k=>L+(R-L)*k/(count-1),Y=v=>B-(B-T)*v/top;
    const ticks=Array.from({length:top/1000+1},(_,j)=>j*1000).filter(v=>top<=5000||v%2000===0||v===1000);
    const line=(values,id,colour)=>'<path d="M'+values.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L')+'" stroke="'+colour+'" fill="none" stroke-width="'+(id==='market'?1.6:2.5)+'" stroke-linejoin="round" '+(id==='market'?'stroke-dasharray="4 4"':'')+'/>';
    const shades=['#c32b1a','#195275','#615e57'],keys=['view','sub','market'];
    $('#race').innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="Simulated value of a thousand dollars in ${pretty(c.name)}, by two audience measures, compared with the stock index">
      <defs><clipPath id="elapsed"><rect x="0" y="0" width="0" height="${H}"/></clipPath></defs>
      ${ticks.map(v=>`<line x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v===1000?'#70685b':'#cec9bc'}"/><text x="${L-7}" y="${Y(v)+4}" text-anchor="end">${v?'$'+v/1000+'k':'$0'}</text>`).join('')}
      ${[[0,'Mar 2017'],[43,'2018'],[95,'2019'],[count-1,'Aug 2019']].map(([k,t])=>`<text x="${X(k)}" y="${H-5}" text-anchor="${k===0?'start':k===count-1?'end':'middle'}">${t}</text>`).join('')}
      <g clip-path="url(#elapsed)">${keys.map((k,j)=>line(c[k],k,shades[j])).join('')}</g>
      <g id="dots">${keys.map((k,i)=>'<circle r="4.4" fill="'+shades[i]+'"/>').join('')}</g></svg>`;
    const dots=[...document.querySelectorAll('#dots circle')],clip=$('#elapsed rect');
    c.paint=k=>{
      clip.setAttribute('width',X(k)+1);
      dots.forEach((dot,i)=>{dot.setAttribute('cx',X(k));dot.setAttribute('cy',Y(c[keys[i]][k]));});
    };
  }
  // Drag the plot itself or use the keyboard on the time slider.
  const plot=$('#race');
  function seek(e){
    const x=e.clientX-plot.getBoundingClientRect().left;
    const fraction=Math.max(0,Math.min(1,(x-46)/(plot.clientWidth-57)));
    sequence++;show(Math.round(fraction*(count-1)));stop();
  }
  plot.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    plot.setPointerCapture(e.pointerId);
    seek(e);
  };
  plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))seek(e)};
  function show(k) {
    position=k;week.value=k;selected.paint?.(k);
    $('#subs').textContent=dollars(selected.sub[k]);
    $('#views').textContent=dollars(selected.view[k]);
    $('#market').textContent=dollars(selected.market[k]);
    $('#stamp').textContent=date(k);week.setAttribute('aria-valuetext',date(k));
    $('#when').textContent=k===count-1?'26 August 2019':date(k);
    const isEnd=k===count-1;
    $('#verdict').classList.toggle('finished',isEnd);
  }
  function prepareVerdict(c){
      const details={
        logan:'In August 2017, you could have cashed out at '+dollars(Math.max(...c.view))+'.',
        casey:'Casey gained almost five million subscribers while his weekly views fell by more than half.',
        markiplier:'Markiplier gained more than seven million subscribers while weekly views fell.',
        pewdiepie:'You more than doubled your money and beat the stock index.'
      };
      const end='Your $1,000 finished at <b class="yt">'+dollars(c.view.at(-1))+'</b> on weekly views. '+details[c.key]+' Count subscribers instead and you’d have <b class="sp">'+dollars(c.sub.at(-1))+'</b>.';
      $('#verdict').innerHTML='<span>The red line tracks your bet on weekly views. The blue line shows what happens if we count subscribers instead.</span><span>'+end+'</span>';
  }
  function stop(){
    cancelAnimationFrame(animation);animation=null;
    play.textContent=position===count-1?'Replay':'Play';
  }
  function run(){
    if(position===count-1)show(0);
    const start=performance.now(),origin=position;
    play.textContent='Pause';
    const tick=t=>{
      const k=Math.min(count-1,Math.floor(origin+Math.max(t-start,0)/28));
      if(k!==position)show(k);
      if(k<count-1)animation=requestAnimationFrame(tick);
      else stop();
    };
    animation=requestAnimationFrame(tick);
  }
  // Link the first paragraph back to an actual observation for the chosen channel.
  function turningPoint(c) {
    const low = c.key === 'pewdiepie';
    const extreme = low ? Math.min(...c.view) : Math.max(...c.view);
    const i = c.view.indexOf(extreme);
    const paragraph = $('#opening-quote');
    if (paragraph.dataset.channel===c.key) return;
    paragraph.dataset.channel=c.key;
    const link = paragraph.querySelector('button') || document.createElement('button');
    link.type='button';
    link.textContent=date(i)+' ↗';
    link.setAttribute('aria-label','See '+date(i)+' on the investment chart');
    link.setAttribute('aria-haspopup','dialog');
    link.onclick=()=>{openReader(link);showInvestment(i)};
    paragraph.replaceChildren('In the week of ',link,', your stake in '+pretty(c.name)+' was worth '+dollars(extreme)+' by weekly views. '+(low?'Would you have sold? By August 2019, it was worth '+dollars(c.view.at(-1))+'.':'By August 2019 it was down to '+dollars(c.view.at(-1))+', even as the subscriber count grew.'));
  }
  // All three entry points (the front page, a dated example, the conclusion)
  // use the same sheet. Only the original trigger determines where we return.
  function showInvestment(k,autoplay=false){
    const turn=++sequence;
    stop();
    page('investment', 'The Subscriber · Your investment');
    move(result,content);
    result.hidden=false;
    $('#chosen').textContent='Your bet on '+pretty(selected.name);
    prepareVerdict(selected);axes(selected);show(k);stop();
    if(autoplay){
      play.textContent='Pause';
      // Wait for layout, but never restart after the user has closed or scrubbed.
      requestAnimationFrame(()=>{if(turn===sequence && reader.open)run()});
    }
  }
  function buy(c,trigger){
    openReader(trigger);
    selected=c;
    [...choices.children].forEach(b=>{
      const picked=b.dataset.key===c.key;
      b.querySelector('.invest').textContent=picked?'Selected ✓':'Invest →';
      b.setAttribute('aria-pressed',picked);
    });
    receipt(c);turningPoint(c);
    showInvestment(reduce.matches?count-1:0,!reduce.matches);
  }
  function chooseAgain(trigger){
    openReader(trigger);
    ++sequence;stop();
    page('picker','The Subscriber · March 2017','Choose a channel for your $1,000');
    const list=document.createElement('div');
    list.className='pick-list';
    channels.forEach(c=>{
      const option=document.createElement('button');
      option.type='button';
      option.innerHTML='<img alt="" src="'+pic(c)+'"><strong>'+pretty(c.name)+'</strong><span>'+(selected===c?'Replay':'Invest')+' →</span>';
      option.onclick=()=>buy(c,option);
      list.append(option);
    });
    content.append(list);
  }
  play.onclick=()=>{sequence++;if(animation)stop();else run()};
  week.oninput=()=>{sequence++;show(+week.value);stop()};
  $('#again').onclick=()=>chooseAgain($('#again'));
  $('#change-pick').onclick=()=>chooseAgain($('#change-pick'));
  compare.onclick=()=>{sequence++;stop();showComparison(true)};
  new ResizeObserver(()=>{if(selected){axes(selected);selected.paint?.(position)}}).observe($('#race'));
  function receipt(c){
    const box=$('#printresult');
    if(c) $('#finish-pick').textContent=(c.key==='pewdiepie'?'You picked the only winner on weekly views. ':'You picked '+pretty(c.name)+'. Only PewDiePie finished ahead on weekly views. ')+'Your $1,000 ended at '+dollars(c.view.at(-1))+' on views and '+dollars(c.sub.at(-1))+' on subscribers.';
    if(!c){
      box.innerHTML='<h3>Who came out ahead?</h3><table><thead><tr><th>Channel</th><th>By views</th><th>By subs</th></tr></thead><tbody>'+channels.map(t=>'<tr><th>'+pretty(t.name)+'</th><td>'+dollars(t.view.at(-1))+'</td><td>'+dollars(t.sub.at(-1))+'</td></tr>').join('')+'</tbody></table><p>Only PewDiePie finished ahead on weekly views. Logan Paul led on subscriber growth.</p>';
    }else{
      box.innerHTML='<img alt=""><h3>'+pretty(c.name)+'</h3><p>Your $1,000 at the closing bell</p><dl>'+[['Weekly views',c.view],['Subscribers',c.sub],['S&P 500',c.market]].map(([label,line])=>'<div><dt>'+label+'</dt><dd>'+dollars(line.at(-1))+'</dd></div>').join('')+'</dl><p>One channel, two prices. A difference of '+dollars(Math.abs(Math.round(c.view.at(-1)/10)-Math.round(c.sub.at(-1)/10))*10)+' just from changing what we counted.</p>';
      box.querySelector('img').src=pic(c);
    }
  }
  $('#lead-week').setAttribute('aria-label','Weeks after the spike');
  const annotate = () => {
    const h=+$('#lead-week').value;
    $('#lead-week').setAttribute('aria-valuetext',h+' weeks after the spike');
    $('#lead-week').previousElementSibling.textContent='Week '+h+' of 12'; // hidden label, read by screen readers
  };
  annotate();$('#lead-week').addEventListener('input',annotate);
  receipt(null);
  $('#print').onclick=()=>window.print();
})();
