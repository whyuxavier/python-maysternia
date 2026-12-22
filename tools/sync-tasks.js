/* Переносить завдання з курсів «Python з нуля» у tasks.js Майстерні.
   Запуск: node tools/sync-tasks.js <папка>, де лежать learn-python-7, learn-python-8 і learn-python-9. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const base=process.argv[2]||path.join(__dirname,'..','..');
const load=g=>{const c={window:{},console};vm.createContext(c);
 vm.runInContext(fs.readFileSync(path.join(base,'learn-python-'+g,'lessons.js'),'utf8')+';this.R={LESSONS,AUTO,COURSE,HX}',c);return c.R};
/* запис значення разом з RegExp і функціями */
function lit(x){
 if(x===undefined||x===null)return 'null';
 if(Object.prototype.toString.call(x)==='[object RegExp]'||typeof x==='function')return String(x);
 if(Array.isArray(x))return '['+x.map(lit).join(',')+']';
 if(typeof x==='object')return '{'+Object.keys(x).filter(k=>x[k]!==undefined).map(k=>(/^[a-z]\w*$/i.test(k)?k:JSON.stringify(k))+':'+lit(x[k])).join(',')+'}';
 return JSON.stringify(x);
}
/* заготовка без навмисних помилок (як у курсах, коли «Завдання з помилками» вимкнено) */
function clean(l){
 const c=l.c||'';if(!l.fix||!l.fix.e)return c;
 const L=c.split('\n');
 l.fix.e.forEach(e=>{const k=L[e.l-1]===e.w?e.l-1:L.indexOf(e.w);if(k<0)throw new Error('Не знайдено рядок: '+e.w);L[k]=e.r});
 return L.join('\n');
}
/* вимоги, які мають сенс лише в курсі: тест «Перевір себе» і здача роботи */
const courseOnly=(x,r)=>r==='?'||/^Роботу здано/.test(x);
const out=[];
for(const g of [7,8,9]){
 const {LESSONS,AUTO,COURSE,HX}=load(g);
 LESSONS.forEach((l,n)=>{
  const au=AUTO[n]||[],keep=l.ok.map((x,i)=>i).filter(i=>!courseOnly(l.ok[i],au[i]));
  out.push({g,n,t:l.t,s:l.s,mk:COURSE.mk[n],sit:l.sit,
   task:l.task.replace('в оболонці на вкладці «Теорія»','в консолі <code>&gt;&gt;&gt;</code>'),io:l.io,
   ok:keep.map(i=>l.ok[i]),au:keep.map(i=>au[i]),hints:l.hints,hx:l.hx||HX[n],
   note:l.pgz?'Гра на Pygame Zero запускається не в браузері, а в Thonny або VS Code: напиши код тут, збережи файл і відкрий його там.':l.note,
   files:l.files||[[l.pgz?'game.py':'main.py',clean(l)]],T:l.T,u:COURSE.url+'#urok-'+n});
 });
}
const head=`/* Завдання з курсів «Python з нуля» для 7, 8 і 9 класу (згенеровано з lessons.js курсів: node tools/sync-tasks.js).
   g — клас, n — номер уроку, task — умова, io — приклад результату, ok — вимоги,
   au — автоперевірка вимог (RegExp / рядок / функція / "@" — усі тести / null — самоперевірка),
   hx — план дій (p) і каркас коду (k), note — примітка,
   files — заготовка, T — автотести (запуск з даними i, у виведенні шукаються o, не має бути n). */
`;
fs.writeFileSync(path.join(__dirname,'..','tasks.js'),head+'const TASKS=['+out.map(lit).join(',\n')+'];\n');
console.log('Завдань:',out.length);
