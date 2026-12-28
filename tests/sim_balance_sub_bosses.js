'use strict';
const sim=require('./sim_balance');
const opts=sim.parseArgs(process.argv.slice(2));
const env=sim.createSandbox(opts.seed);
env.loadScript('src/data/major_events_directing.js');
env.loadScript('src/data/sub_bosses_32.js');
env.loadScript('src/engine/front.js');
let passes=0,totalTimeout=0;
for(const difficulty of ['normal','strategist','epic']){
  for(const n of env.TSG.SUB_BOSSES){
    const target={town:n,townId:n.id,chapterIdx:n.chapterIdx,subBoss:n,isFirstTargetOfChapter:true};
    let wins=0,turns=0,timeoutCount=0;
    for(let i=0;i<opts.runs;i++){
      const seed=sim.deriveBattleSeed(opts.seed,n.chapterIdx,n.key,difficulty,opts.policy,i,'sub');
      const r=sim.runSingleBattle(env,target,difficulty,opts.policy,opts,seed);
      if(r.won)wins++;
      if(r.timedOut)timeoutCount++;
      turns+=r.turns;
    }
    const metrics={winRatePct:100*wins/opts.runs,avgTurns:turns/opts.runs,timeoutCount};
    const status=sim.evaluateStatus(difficulty,opts.policy,metrics,env,target,opts);
    if(difficulty==='normal'&&status==='PASS')passes++;
    totalTimeout+=timeoutCount;
    console.log(difficulty,n.id,status,wins+'/'+opts.runs,metrics.avgTurns.toFixed(2),timeoutCount);
  }
}
console.log('normal PASS',passes+'/36','timeoutCount='+totalTimeout);
if(passes!==36||totalTimeout)process.exitCode=1;
