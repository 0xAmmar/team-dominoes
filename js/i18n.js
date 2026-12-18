/* ================= languages: English and Khaliji Arabic =================
   t(key, vars) looks a string up in the current language; {name} slots are filled from vars.
   A value can also be a function of vars, for wording that changes with "you" or with numbers. */
let LANG='en';
const isAR=()=>LANG==='ar';
const STR={
en:{
  you:'You', seat_Partner:'Partner', seat_East:'East', seat_West:'West', seat_You:'You', bot:n=>`Bot ${n.n}`, player:'Player',
  us:'Us', them:'Them', open:'open', closed:'closed', dominoes:'Dominoes', round:'Round {n}',
  mode_team:'Team rules', mode_normal:'Normal', mode_normal_long:'Normal rules', marathon:'Marathon',
  mara_mode:'Marathon ({m})', limit:'Limit {n}', table_suffix:', table {c}',
  hist_btn:'Score history', rules_btn:'Rules', speed:'Speed: {s}', restart_quit:'Restart or quit', leave_table:'Leave table',
  sp_Slow:'Slow', sp_Normal:'Normal', sp_Fast:'Fast',
  // home
  tagline:'Play in teams of two. Reach 151 and your team loses.', playing_as:'Playing as', change:'Change',
  play_friends:'Play with friends', play_cpu:'Play vs computer', how:'How to play', settings:'Settings', back:'‹ Back',
  choose_rules:'Choose the rules:', team_desc:'Can’t play? The player before you gives you a tile.', normal_desc:'Can’t play? You pass.',
  your_name:'Your name', create_table:'Create a table', or_join:'or join a friend’s table', code_ph:'CODE', join:'Join',
  need_net:'Online play needs an internet connection.', connecting:'Connecting…',
  mara_desc:'Win round after round against the computer. After each win, pick an end of the line: the next round grows out of that tile, so your board keeps getting bigger. Lose one round and the run is over.',
  best_run:n=>`Your best run: ${n.n} round${n.n===1?'':'s'}`, no_runs:'No runs yet.',
  new_table:'New table', which_rules:'Which rules will you play?', invited:'You’re invited!', table:'Table', join_table:'Join table {c}', not_now:'Not now',
  name_hint:'Shown to the other players', save:'Save', done:'Done', cpu_speed:'Computer players’ speed', language:'Language',
  err_name:'Enter your name first.', err_code:'Enter the 4-letter table code.',
  sound:'Sound: {s}', sound_lab:'Sound', snd_on:'On', snd_off:'Off',
  skins:'Skins', sk_tiles:'Tiles', sk_board:'Board', sk_classic:'Classic', sk_onyx:'Onyx', sk_felt:'Green felt', sk_royal:'Royal blue',
  // menus
  menu:'Menu', at_table:'You’re at table {c}', back_game:'Back to game', resume:'Resume', restart_game:'Restart this game', quit_home:'Quit to home',
  joining:'Joining {c}…', looking:'Looking for the table.', cancel:'Cancel', copy_link:'Copy invite link', link_copied:'Link copied ✓', copy_failed:'Copy failed, try again',
  friends_code:'Friends join with code {c}', team_a:'Team A', team_b:'Team B', start_game:'Start game', wait_host:'Waiting for the host to start…',
  sit_here:'Sit here', you_tag:'(you)',
  nf_t:'Table not found', nf_b:'No one is hosting table {c} right now. Check the code, and make sure the host has the game open.', back_plain:'Back',
  ne_t:'Couldn’t connect', ne_b:'Check your internet connection and try again.',
  hg_t:'The host left', hg_b:'The game was running on the host’s phone, so it has stopped.', back_menu:'Back to menu',
  hist_t:'Score history', hist_sub:'Points count against you. First team to {n} loses.', h_round:'Round', your_team:'Your team', other_team:'Other team',
  total:'Total', locked:'locked', tied_replayed:'Tied, no points', no_rounds:'No rounds finished yet.', close:'Close', and:'{a} and {b}',
  rules_team_t:'Team rules', rules_normal_t:'Normal rules',
  // table
  your_turn:'Your turn', turn_of:'{n}’s turn', st_tap:'Your turn: tap a highlighted tile.', st_again:'Tap again to play, or pick a side.',
  play:'Play', play_on:'Play on {n}', st_willgive:'You can’t play. {n} will give you a tile.', st_pass:'You can’t play, so you pass.',
  st_turn:'{n}’s turn…', st_choose_give:'{n} can’t play. Choose a tile to give them.', give_btn:'Give {t} to {n}', ends_round:' (ends round)',
  st_giving_you:'You can’t play. {g} is choosing a tile to give you.', st_giving:'{r} can’t play. {g} is choosing a tile to give.',
  spectator:'The table is full, so you are watching. ',
  open_you66:'Your turn: open with the 6/6', open_you:'Your turn: open with any tile', open_66:'{n} opens with the 6/6', open_any:'{n} opens',
  f_passed:'passed', f_received:'received', secs:'{n}s',
  // round end
  rs_title:'Reshuffle!', rs_has:a=>`<b>${a.p}</b> ${a.you?'have':'has'} ${['zero','one','two','three','four','five','six','seven'][a.c]||a.c} tiles with a <b>${a.n}</b>.`,
  rs_new:'Everyone gets new tiles.', redeal:'Redeal', no_tiles:'No tiles left',
  limit_lc:'limit {n}', your_score:'Your score', their_score:'Their score',
  stayed:a=>`${a.mine?'Your':'Their'} count isn’t open yet: ${a.pts} is under 20, so it doesn’t count.`,
  h_tied:'Locked round, tied', h_won:a=>`Your team won the ${a.locked?'locked ':''}${a.game?'game':'round'}`, h_lost:a=>`Your team lost the ${a.locked?'locked ':''}${a.game?'game':'round'}`,
  run_over:'Run over', their_tiles:'Their tiles', your_tiles:'Your tiles',
  over_win:'The other team reached {n}, so your team wins.', over_lose:'Your team reached {n}, so the other team wins.',
  game_won_note:'They passed {p}: that’s game {g} won. The limit is now {l}.', your_path:'Your path',
  st_rounds:'rounds won', st_games:'games won', st_tiles:'tiles in your path', new_best:'New best run!', best:'Best run: {n} rounds',
  replay:'Replay round', new_mara:'New marathon', new_game:'New game', next_round:'Next round', home:'Home',
  start_from:'Start the next round from', open_on:'open on {n}', no_room:'No room on this end', waiting_players:'Waiting for players…',
  end_top:'Top end', end_bottom:'Bottom end', end_left:'Left end', end_right:'Right end', end_one:'One end', end_other:'Other end',
  ln_tie:a=>`Equal totals, so nobody scores and the round is replayed. ${a.you?'You locked it, so you play first':a.n+' locked it and plays first'}.`,
  ln_other_gets:'The other team gets +{n}.', ln_you_get:'Your team gets +{n}.',
  ln_over:a=>`The lower total wins. ${a.sc} ${a.won?'The other team':'Your team'} reached ${a.s}, so ${a.won?'your team wins':'the other team wins'}.`,
  ln_next:a=>`The lower total wins. ${a.sc} ${a.you?'You locked it and start':a.n+' locked it and starts'} the next round.`,
  hands_h:'{t}: {n} in hand', no_tiles_s:'no tiles',
  // pop-ups
  give_words:['NO MOVE!','STUCK!','PAY UP!','HAND IT OVER!','BLOCKED!'],
  fx_gives_you:'{g} gives you a tile', fx_give:'Give {r} a tile', fx_gives:'{g} gives {r} a tile',
  fx_run_over:'RUN OVER!', fx_rounds:a=>`${a.n} round${a.n===1?'':'s'} won`, fx_game_won:'GAME WON!', fx_passed:'They passed {n}',
  fx_round_won:'ROUND WON!', fx_pick:'Pick where to go next', fx_game_over:'GAME OVER!', fx_team_wins:'Your team wins', fx_team_loses:'Your team loses',
  fx_round_over:'ROUND OVER!', fx_locked:'Locked',
  invite_text:'Join my dominoes table! Code {c}',
  // log
  lg_reshuffle:a=>`${a.p} had ${a.c} tiles with a ${a.n}, so the tiles were reshuffled.`,
  lg_open:a=>`Round ${a.rd}: ${a.p} ${a.pYou?'open':'opens'}${a.six?' with the 6/6':''}.`,
  lg_played:a=>`${a.p} played ${a.t}.`,
  lg_seven:a=>`All seven ${a.n}s are on the board, so the round is locked.`,
  lg_dead:a=>`Nobody can play any more, so the round is locked.`,
  lg_four:a=>`${a.p} couldn’t play. That’s 4 passes in a row.`,
  lg_pass:a=>`${a.p} ${a.pYou?'pass':'passed'}.`,
  lg_needs:a=>`${a.p} couldn’t play, so ${a.g} ${a.gYou?'give':'gives'} a tile.`,
  lg_gave:a=>`${a.g} gave ${a.r} a tile.`,
  lg_tie:a=>`Locked with ${a.n} each: nobody scores and the round is replayed.`,
  lg_won:a=>`${a.w1} and ${a.w2} won the round; ${a.l1} and ${a.l2} ${a.stayed?'score nothing (count still closed)':'get +'+a.n}.`,
  lg_afk:a=>`${a.p} ran out of time. A bot plays for them until they’re back.`,
  lg_back:a=>`${a.p} ${a.pYou?'are':'is'} back.`,
  lg_disc:a=>`${a.name} disconnected. Waiting ${a.s}s for them to return.`,
  lg_noret:a=>`${a.name} didn’t return. A bot plays for them.`,
  lg_joined:a=>`${a.name} joined.`,
},
ar:{
  you:'إنت', seat_Partner:'خويك', seat_East:'بو سالم', seat_West:'بو فهد', seat_You:'إنت', bot:n=>`كمبيوتر ${n.n}`, player:'لاعب',
  us:'إحنا', them:'هم', open:'مفتوح', closed:'مسكّر', dominoes:'دومينو', round:'الجولة {n}',
  mode_team:'تسليم', mode_normal:'عادي', mode_normal_long:'عادي', marathon:'ماراثون',
  mara_mode:'ماراثون ({m})', limit:'الحد {n}', table_suffix:'، طاولة {c}',
  hist_btn:'سجل النقاط', rules_btn:'القوانين', speed:'السرعة: {s}', restart_quit:'إعادة أو خروج', leave_table:'اطلع من الطاولة',
  sp_Slow:'بطيء', sp_Normal:'عادي', sp_Fast:'سريع',
  tagline:'كل فريق اثنين. اللي يوصل 151 يخسر.', playing_as:'تلعب باسم', change:'غيّر',
  play_friends:'العب مع ربعك', play_cpu:'العب ضد الكمبيوتر', how:'طريقة اللعب', settings:'الإعدادات', back:'‹ رجوع',
  choose_rules:'اختار القوانين:', team_desc:'ما عندك لعب؟ اللي قبلك يسلّمك حبة.', normal_desc:'ما عندك لعب؟ تدق ويروح الدور.',
  your_name:'اسمك', create_table:'سوّ طاولة', or_join:'أو ادخل طاولة ربعك', code_ph:'الرمز', join:'ادخل',
  need_net:'اللعب أونلاين يبيله إنترنت.', connecting:'قاعد يتصل…',
  mara_desc:'فوز جولة ورا جولة ضد الكمبيوتر. كل ما فزت، اختار طرف من الخط: الجولة الجاية تكمّل من هالحبة، وطاولتك تكبر وتكبر. تخسر جولة وحدة ويخلص الماراثون.',
  best_run:n=>`أفضل ماراثون لك: ${n.n} ${n.n===1?'جولة':n.n===2?'جولتين':n.n<=10?'جولات':'جولة'}`, no_runs:'ما لعبت ماراثون للحين.',
  new_table:'طاولة جديدة', which_rules:'شنو القوانين اللي بتلعبونها؟', invited:'إنت معزوم!', table:'طاولة', join_table:'ادخل طاولة {c}', not_now:'مو الحين',
  name_hint:'يطلع لباقي اللاعبين', save:'حفظ', done:'تم', cpu_speed:'سرعة لاعبين الكمبيوتر', language:'اللغة',
  err_name:'اكتب اسمك أول.', err_code:'اكتب رمز الطاولة (4 حروف).',
  sound:'الصوت: {s}', sound_lab:'الصوت', snd_on:'شغّال', snd_off:'مطفي',
  skins:'الأشكال', sk_tiles:'الحبات', sk_board:'الطاولة', sk_classic:'كلاسيك', sk_onyx:'أسود', sk_felt:'أخضر', sk_royal:'أزرق ملكي',
  menu:'القائمة', at_table:'إنت في طاولة {c}', back_game:'ارجع للعبة', resume:'كمّل', restart_game:'عيد اللعبة من جديد', quit_home:'اطلع للرئيسية',
  joining:'قاعد تدخل {c}…', looking:'ندوّر على الطاولة.', cancel:'إلغاء', copy_link:'انسخ رابط الدعوة', link_copied:'انسخ الرابط ✓', copy_failed:'ما انسخ، جرّب مرة ثانية',
  friends_code:'ربعك يدخلون بالرمز {c}', team_a:'فريق أ', team_b:'فريق ب', start_game:'ابدأ اللعبة', wait_host:'ننطر صاحب الطاولة يبدأ…',
  sit_here:'اقعد هني', you_tag:'(إنت)',
  nf_t:'ما لقينا الطاولة', nf_b:'محد فاتح طاولة {c} الحين. تأكد من الرمز، وإن صاحب الطاولة فاتح اللعبة.', back_plain:'رجوع',
  ne_t:'ما قدرنا نتصل', ne_b:'تأكد من الإنترنت وجرّب مرة ثانية.',
  hg_t:'صاحب الطاولة طلع', hg_b:'اللعبة كانت شغالة على تلفون صاحب الطاولة، فوقفت.', back_menu:'ارجع للقائمة',
  hist_t:'سجل النقاط', hist_sub:'النقاط ضدك. أول فريق يوصل {n} يخسر.', h_round:'الجولة', your_team:'فريقك', other_team:'الفريق الثاني',
  total:'المجموع', locked:'مقفولة', tied_replayed:'تعادل، بدون نقاط', no_rounds:'ما خلصت ولا جولة للحين.', close:'سكّر', and:'{a} و{b}',
  rules_team_t:'قوانين التسليم', rules_normal_t:'القوانين العادية',
  your_turn:'دورك', turn_of:'دور {n}', st_tap:'دورك: اختار حبة من اللي منوّرة.', st_again:'اضغط مرة ثانية عشان تنزّلها، أو اختار الطرف.',
  play:'نزّل', play_on:'نزّل على {n}', st_willgive:'ما عندك لعب. {n} بيسلّمك حبة.', st_pass:'ما عندك لعب، فدقّيت.',
  st_turn:'دور {n}…', st_choose_give:'{n} ما عنده لعب. اختار حبة تسلّمه.', give_btn:'سلّم {n} الحبة {t}', ends_round:' (تخلص الجولة)',
  st_giving_you:'ما عندك لعب. {g} قاعد يختار لك حبة.', st_giving:'{r} ما عنده لعب. {g} قاعد يختار له حبة.',
  spectator:'الطاولة مليانة، فإنت تتفرج. ',
  open_you66:'دورك: افتح بالـ 6/6', open_you:'دورك: افتح بأي حبة', open_66:'{n} يفتح بالـ 6/6', open_any:'{n} يفتح',
  f_passed:'دق', f_received:'استلم', secs:'{n} ث',
  rs_title:'نخلطها من جديد!', rs_has:a=>`<b>${a.p}</b> ${a.you?'عندك':'عنده'} ${a.c} حبات فيها <b>${a.n}</b>.`,
  rs_new:'كل واحد ياخذ حبات جديدة.', redeal:'وزّع من جديد', no_tiles:'ما عنده حبات',
  limit_lc:'الحد {n}', your_score:'نقاطكم', their_score:'نقاطهم',
  stayed:a=>`${a.mine?'عدادكم':'عدادهم'} مسكّر للحين: ${a.pts} أقل من 20، فما تنحسب.`,
  h_tied:'انقفلت وتعادلتوا', h_won:a=>a.game?'فريقك فاز باللعبة':a.locked?'فريقك فاز بالجولة المقفولة':'فريقك فاز بالجولة', h_lost:a=>a.game?'فريقك خسر اللعبة':a.locked?'فريقك خسر الجولة المقفولة':'فريقك خسر الجولة',
  run_over:'خلص الماراثون', their_tiles:'حباتهم', your_tiles:'حباتكم',
  over_win:'الفريق الثاني وصل {n}، ففريقك فاز.', over_lose:'فريقك وصل {n}، فالفريق الثاني فاز.',
  game_won_note:'عدّوا {p}: هذي اللعبة رقم {g} اللي تفوز فيها. الحد الحين {l}.', your_path:'طريقك',
  st_rounds:'جولات فزت فيها', st_games:'ألعاب فزت فيها', st_tiles:'حبات في طريقك', new_best:'أفضل ماراثون لك!', best:'أفضل ماراثون: {n}',
  replay:'عيد الجولة', new_mara:'ماراثون جديد', new_game:'لعبة جديدة', next_round:'الجولة الجاية', home:'الرئيسية',
  start_from:'ابدأ الجولة الجاية من', open_on:'مفتوح على {n}', no_room:'ما في مكان عند هالطرف', waiting_players:'ننطر اللاعبين…',
  end_top:'الطرف الفوق', end_bottom:'الطرف التحت', end_left:'الطرف اليسار', end_right:'الطرف اليمين', end_one:'طرف', end_other:'الطرف الثاني',
  ln_tie:a=>`المجموع متساوي، فما ينحسب على أحد شي والجولة تنعاد. ${a.you?'إنت قفلتها وتبدأ':a.n+' قفلها ويبدأ'}.`,
  ln_other_gets:'الفريق الثاني عليه +{n}.', ln_you_get:'فريقك عليه +{n}.',
  ln_over:a=>`الأقل يفوز. ${a.sc} ${a.won?'الفريق الثاني':'فريقك'} وصل ${a.s}، ف${a.won?'فريقك فاز':'الفريق الثاني فاز'}.`,
  ln_next:a=>`الأقل يفوز. ${a.sc} ${a.you?'إنت قفلتها وتبدأ':a.n+' قفلها ويبدأ'} الجولة الجاية.`,
  hands_h:'{t}: {n} في اليد', no_tiles_s:'ما عنده حبات',
  give_words:['ما عندك لعب!','علقت!','ادفع!','سلّم!','مسدودة!'],
  fx_gives_you:'{g} بيسلّمك حبة', fx_give:'سلّم {r} حبة', fx_gives:'{g} بيسلّم {r} حبة',
  fx_run_over:'خلص الماراثون!', fx_rounds:a=>`فزت بـ ${a.n} ${a.n===1?'جولة':a.n===2?'جولتين':a.n<=10?'جولات':'جولة'}`, fx_game_won:'فزت باللعبة!', fx_passed:'عدّوا {n}',
  fx_round_won:'فزت بالجولة!', fx_pick:'اختار وين تكمّل', fx_game_over:'خلصت اللعبة!', fx_team_wins:'فريقك فاز', fx_team_loses:'فريقك خسر',
  fx_round_over:'خلصت الجولة!', fx_locked:'مقفولة',
  invite_text:'تعال العب دومينو معاي! الرمز {c}',
  lg_reshuffle:a=>`${a.p} ${a.pYou?'كان عندك':'كان عنده'} ${a.c} حبات فيها ${a.n}، فانخلطت الحبات من جديد.`,
  lg_open:a=>`الجولة ${a.rd}: ${a.pYou?'إنت تفتح':a.p+' يفتح'}${a.six?' بالـ 6/6':''}.`,
  lg_played:a=>a.pYou?`نزّلت ${a.t}.`:`${a.p} نزّل ${a.t}.`,
  lg_seven:a=>`كل حبات الـ ${a.n} السبع نزلت، فانقفلت الجولة.`,
  lg_dead:a=>`محد عنده لعب، فانقفلت الجولة.`,
  lg_four:a=>`${a.pYou?'ما عندك لعب':a.p+' ما عنده لعب'}. أربع دقات ورا بعض.`,
  lg_pass:a=>a.pYou?'دقّيت.':`${a.p} دق.`,
  lg_needs:a=>`${a.pYou?'ما عندك لعب':a.p+' ما عنده لعب'}، ${a.gYou?'فإنت بتسلّمه حبة':'ف'+a.g+(a.pYou?' بيسلّمك حبة':' بيسلّمه حبة')}.`,
  lg_gave:a=>a.gYou?`سلّمت ${a.r} حبة.`:a.rYou?`${a.g} سلّمك حبة.`:`${a.g} سلّم ${a.r} حبة.`,
  lg_tie:a=>`انقفلت وكل فريق عنده ${a.n}: ما ينحسب على أحد شي والجولة تنعاد.`,
  lg_won:a=>`${a.w1} و${a.w2} فازوا بالجولة، و${a.l1} و${a.l2} ${a.stayed?'ما ينحسب عليهم شي (عدادهم مسكّر)':'عليهم +'+a.n}.`,
  lg_afk:a=>`${a.p} خلص وقته. الكمبيوتر بيلعب عنه لين يرجع.`,
  lg_back:a=>a.pYou?'رجعت.':`${a.p} رجع.`,
  lg_disc:a=>`${a.name} انقطع. بننطره ${a.s} ثانية.`,
  lg_noret:a=>`${a.name} ما رجع. الكمبيوتر بيلعب عنه.`,
  lg_joined:a=>`${a.name} دخل.`,
}};
function t(k,v){
  let s=STR[LANG][k]; if(s===undefined) s=STR.en[k]; if(s===undefined) return k;
  if(typeof s==='function') return s(v||{});
  if(Array.isArray(s)) return s;
  return v?s.replace(/\{(\w+)\}/g,(m,x)=>v[x]!==undefined?v[x]:m):s;
}
// a seat's display name: the default local names are translated, real players' names are left alone
function seatName(raw){ const k='seat_'+raw; return STR.en[k]!==undefined?t(k):(/^Bot \d$/.test(raw)?t('bot',{n:raw.slice(4)}):raw); }
// log entries are stored as {k, a} (seat numbers in p/g/r/w1…) and worded for each viewer in their language
const LOG_SEATS=['p','g','r','w1','w2','l1','l2'];
function logText(e){
  if(typeof e==='string') return e;
  const a=Object.assign({},e.a);
  for(const f of LOG_SEATS) if(typeof a[f]==='number'){ const s=a[f]; a[f+'You']=s===me; a[f]=nm(s); }
  if(a.name!==undefined) a.name=seatName(a.name);
  return t('lg_'+e.k,a);
}
function setLang(l){
  LANG=l==='ar'?'ar':'en';
  try{ localStorage.setItem('domLang',LANG); }catch(e){}
  document.documentElement.lang=LANG; document.documentElement.dir=LANG==='ar'?'rtl':'ltr';
}
function initLang(){
  let l=null; try{ l=localStorage.getItem('domLang'); }catch(e){}
  if(!l) l=/^ar\b/i.test(navigator.language||'')?'ar':'en';
  setLang(l);
}
