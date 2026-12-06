// Central navigation: keep the top controls available on every screen.
const routeNames=['home','profilePage','worldMap','training','learn','start','shop','progress','settings','lobby','joinPage','hostPage','library','askSparky','bugLab','story','adventure','board'];
let currentRoute={name:'home',args:[]},historyRoutes=[],restoring=false;
const originals={};
function leaveAttempt(){if(currentRoute.name==='start'&&run&&run.n<run.qs.length){if(!confirm('Leave this quiz? Your unfinished attempt will be lost.'))return false;clearInterval(clock);run=null;}return true;}
for(const name of routeNames){originals[name]=window[name];window[name]=function(...args){if(name==='learn'&&!unlocked(args[0]))return originals[name](...args);if(name==='start'&&((args[0]>=0&&!unlocked(args[0]))||(args[0]<0&&!modules.every(passed))))return originals[name](...args);if(!restoring&&!leaveAttempt())return; if(!restoring){if(name==='home')historyRoutes=[];else if(currentRoute.name!==name||JSON.stringify(currentRoute.args)!==JSON.stringify(args))historyRoutes.push(currentRoute);}currentRoute={name,args};return originals[name](...args);};}
function goBack(){if(!leaveAttempt())return;let target=historyRoutes.pop()||{name:'home',args:[]};if(target.name==='start')target={name:'training',args:[]};restoring=true;try{window[target.name](...target.args)}finally{restoring=false}}
