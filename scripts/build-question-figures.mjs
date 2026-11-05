// Reproducible, question-specific teaching diagrams. Keep solutions out of figures.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../public/figures/', import.meta.url);
const blue = '#2563a6', green = '#27835d', ink = '#25332e', muted = '#64736c';
const text = (x, y, value, extra = '') => `<text x="${x}" y="${y}" ${extra}>${value}</text>`;
const line = (x1, y1, x2, y2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}/>`;
function save(id, title, description, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360" role="img" aria-labelledby="title desc">
<title id="title">${title}</title><desc id="desc">${description}</desc>
<style>text{font-family:'Segoe UI',Arial,sans-serif;font-size:20px;fill:${ink}}.small{font-size:18px;fill:${muted}}.label{font-weight:600}.grid{stroke:#e4eae6;stroke-width:1}.axis{stroke:${muted};stroke-width:1.5}.guide{stroke:#a7b4ac;stroke-width:1.5;stroke-dasharray:5 5}</style>
<rect width="640" height="360" fill="#fff"/>
<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10" fill="${muted}"/></marker></defs>
${body}
</svg>\n`;
  writeFileSync(fileURLToPath(new URL(`${id}.svg`, root)), svg);
}

save('geography-46', 'Голын эх ба адгийн өндөр', 'Голын эх далайн түвшнээс 2250 м, адаг 850 м өндөрт байна. Нийт уналын хэмжээг асуужээ.', `
<path d="M42 116 118 76 190 132 258 153 335 175 419 193 502 222.4 592 222.4V304H42Z" fill="#f0f4ef"/>
<path d="M118 88C150 102 155 140 207 144S285 173 335 181 406 188 455 210 510 222.4 563 222.4" fill="none" stroke="${blue}" stroke-width="5" stroke-linecap="round"/>
${line(40, 304, 600, 304, 'class="guide"')}
${text(42, 334, 'Далайн түвшин · 0 м', 'class="small"')}
<circle cx="118" cy="88" r="6" fill="${blue}"/><circle cx="563" cy="222.4" r="6" fill="${blue}"/>
${text(74, 34, 'Голын эх', 'class="label"')}${text(74, 60, '2250 м')}
${text(476, 166, 'Адаг', 'class="label"')}${text(476, 192, '850 м')}
${line(138, 88, 371, 88, 'class="guide"')}${line(345, 222.4, 455, 222.4, 'class="guide"')}
${line(360, 90, 360, 220.4, 'class="axis" marker-start="url(#arrow)" marker-end="url(#arrow)"')}
${text(387, 134, 'Нийт унал = ?', 'class="small"')}
`);

// Both panels cover 100 m × 100 m. Pixel sides differ by exactly ten.
let pixels = '';
for (let row = 0; row < 10; row++) {
  const col = Math.floor(2 + row * 0.4);
  pixels += `<rect x="${54 + col * 22}" y="${68 + row * 22}" width="22" height="22" fill="${blue}"/>`;
}
let grid = '';
for (let i = 0; i <= 10; i++) grid += line(54 + 22 * i, 68, 54 + 22 * i, 288, 'class="grid"') + line(54, 68 + 22 * i, 274, 68 + 22 * i, 'class="grid"');
save('geography-70', 'Ижил талбайн хоёр растер зураг', 'Хоёр зураг тус бүр 100 м × 100 м талбайг хамарна. Зүүн талын 10 × 10 нүд бүр 10 м, баруун талын нэг нүд 100 м хэмжээтэй.', `
${text(164, 39, '10 м / пиксель', 'text-anchor="middle" class="label"')}
${text(476, 39, '100 м / пиксель', 'text-anchor="middle" class="label"')}
<rect x="54" y="68" width="220" height="220" fill="#eef4ee"/>${pixels}${grid}
<rect x="366" y="68" width="220" height="220" fill="#a8bdb9"/>
<g fill="none" stroke="#9baaa1" stroke-width="1.5"><rect x="54" y="68" width="220" height="220"/><rect x="366" y="68" width="220" height="220"/></g>
${text(164, 320, '100 м × 100 м', 'text-anchor="middle" class="small"')}${text(476, 320, '100 м × 100 м', 'text-anchor="middle" class="small"')}
`);

const tree = (x, y) => `<path d="M${x} ${y-31}l-17 30h34Z" fill="${green}"/><path d="M${x} ${y}v12" stroke="${green}" stroke-width="5"/>`;
save('biology-30', 'Амьдрах орчны хэсгүүд ба ногоон зурвас', 'Амьдрах орчны хоёр тусгаарлагдсан хэсэг дундаа ногоон зурвасаар холбогджээ.', `
<rect x="55" y="83" width="190" height="190" rx="40" fill="#e6f1e8" stroke="#8dbb9c" stroke-width="2"/>
<rect x="395" y="83" width="190" height="190" rx="40" fill="#e6f1e8" stroke="#8dbb9c" stroke-width="2"/>
<path d="M244 157C288 157 304 188 345 188H396V222H345C299 222 280 191 244 191Z" fill="#b5d6af"/>
${tree(103, 145)}${tree(155, 125)}${tree(197, 159)}${tree(441, 140)}${tree(493, 126)}${tree(539, 157)}
${text(150, 221, 'Орчин 1', 'text-anchor="middle" class="label"')}${text(490, 221, 'Орчин 2', 'text-anchor="middle" class="label"')}
${text(320, 51, 'Ногоон зурвас', 'text-anchor="middle" class="label"')}
${line(320, 64, 320, 177, 'class="guide"')}
`);

function chart({ xmin, xmax, ymin, ymax }) {
  const X = x => 82 + (x - xmin) / (xmax - xmin) * 472;
  const Y = y => 282 - (y - ymin) / (ymax - ymin) * 232;
  let body = '';
  const xaxis = Math.max(50, Math.min(282, Y(0)));
  const yaxis = Math.max(82, Math.min(554, X(0)));
  body += line(82, xaxis, 574, xaxis, 'class="axis" marker-end="url(#arrow)"');
  body += line(yaxis, 282, yaxis, 34, 'class="axis" marker-end="url(#arrow)"');
  const curve = (fn, a, b, color) => {
    const points = Array.from({ length: 121 }, (_, i) => { const x = a + (b-a)*i/120; return `${X(x).toFixed(2)},${Y(fn(x)).toFixed(2)}`; });
    body += `<polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  };
  return { X, Y, curve, add: s => {body += s;}, output: () => body };
}
{
  const c = chart({ xmin: 0, xmax: 850, ymin: 0, ymax: 11 });
  for (const y of [5, 9]) c.add(line(c.X(0), c.Y(y), c.X(800), c.Y(y), 'class="grid"') + text(67, c.Y(y)+7, y, 'text-anchor="end" class="small"'));
  c.add(`<path d="M${c.X(200)} ${c.Y(5)}L${c.X(400)} ${c.Y(9)}H${c.X(800)}" fill="none" stroke="${green}" stroke-width="3"/>`);
  for (const [x,y] of [[200,5],[400,9],[800,9]]) c.add(line(c.X(x), 282, c.X(x), c.Y(y), 'class="guide"') + `<circle cx="${c.X(x)}" cy="${c.Y(y)}" r="5" fill="white" stroke="${green}" stroke-width="3"/>` + text(c.X(x), 309, x, 'text-anchor="middle" class="small"'));
  c.add(text(82, 25, 'Фотосинтезийн хурд', 'class="label"') + text(320, 344, 'Гэрлийн эрчим (нэгж)', 'text-anchor="middle" class="small"'));
  save('biology-39', 'Гэрлийн эрчим ба фотосинтез', '20 °C, тогтмол CO₂ нөхцөлд хэмжсэн цэгүүд: (200, 5), (400, 9), (800, 9).', c.output());
}
{
  const c = chart({ xmin: -0.5, xmax: 3.2, ymin: -3, ymax: 11 });
  c.curve(x => x*x+1, -0.5, 3.1, blue);
  c.curve(x => 4*x-3, 0, 3.2, green);
  c.add(line(c.X(2), c.Y(0), c.X(2), c.Y(5), 'class="guide"') + `<circle cx="${c.X(2)}" cy="${c.Y(5)}" r="5" fill="white" stroke="${ink}" stroke-width="2"/>`);
  c.add(text(c.X(2)+12, c.Y(5)+24, '(2; 5)', 'class="small"') + text(c.X(2), c.Y(0)+25, '2', 'text-anchor="middle" class="small"'));
  c.add(text(198, 28, 'y = x² + 1', `style="fill:${blue}" class="label"`) + text(452, 28, 'Шүргэгч', `style="fill:${green}" class="label"`) + text(587, c.Y(0)+7, 'x') + text(c.X(0)-23, 32, 'y'));
  save('math-47', 'Параболын цэг дэх шүргэгч', 'y = x² + 1 парабол болон (2; 5) цэгт татсан шүргэгч. Шүргэгчийн тэгшитгэлийг олох даалгавар.', c.output());
}
for (const spec of [
  {id:'math-49', xmin:-0.2,xmax:1.3,ymin:-0.15,ymax:1.45,a:0,b:1,upper:x=>x,upperLabel:'y = x',lowerLabel:'y = x²'},
  {id:'math-87', xmin:-1.7,xmax:3.7,ymin:-1.5,ymax:12,a:-1,b:3,upper:x=>2*x+3,upperLabel:'y = 2x + 3',lowerLabel:'y = x²'},
]) {
  const c = chart(spec);
  const points = [];
  for (let i=0;i<=80;i++){ const x=spec.a+(spec.b-spec.a)*i/80;points.push(`${c.X(x)},${c.Y(spec.upper(x))}`); }
  for (let i=80;i>=0;i--){ const x=spec.a+(spec.b-spec.a)*i/80;points.push(`${c.X(x)},${c.Y(x*x)}`); }
  c.add(`<polygon points="${points.join(' ')}" fill="#dfede5"/>`);
  c.curve(spec.upper,spec.xmin,spec.xmax,green);
  const end = Math.min(spec.xmax,Math.sqrt(spec.ymax));
  c.curve(x=>x*x,spec.xmin,end,blue);
  for(const x of [spec.a,spec.b]) c.add(line(c.X(x),c.Y(0),c.X(x),c.Y(x*x),'class="guide"') + `<circle cx="${c.X(x)}" cy="${c.Y(x*x)}" r="4" fill="white" stroke="${ink}" stroke-width="2"/>` + text(c.X(x), c.Y(0)+26, x, 'text-anchor="middle" class="small"'));
  c.add(text(82,25,spec.upperLabel,`style="fill:${green}" class="label"`) + text(421,25,spec.lowerLabel,`style="fill:${blue}" class="label"`) + text(587,c.Y(0)+7,'x') + text(c.X(0)-23,34,'y'));
  save(spec.id, 'Хоёр муруйгаар хашигдсан талбай', `${spec.upperLabel} ба ${spec.lowerLabel} муруйн хоорондох мужийг будсан. Талбайн тоон утгыг зурагт өгөөгүй.`, c.output());
}

save('physics-2', 'Жигд хөдөлгөөний хурд ба хугацаа', 'Хугацаа өнгөрөхөд хурд өөрчлөгдөхгүй байгаа хурд-хугацааны график.', `
${line(86,282,576,282,'class="axis" marker-end="url(#arrow)"')}${line(86,282,86,40,'class="axis" marker-end="url(#arrow)"')}
${line(86,132,546,132,`stroke="${blue}" stroke-width="3"`)}
${text(66,310,'0','class="small"')}${text(52,52,'v','class="label"')}${text(589,289,'t','class="label"')}
${text(320,337,'Хугацаа','text-anchor="middle" class="small"')}${text(111,53,'Хурд','class="small"')}
`);
