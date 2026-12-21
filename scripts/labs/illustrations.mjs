import {shoreline} from '../../_jsx-3d/labs/flood.js';

// Small static diagrams keep the catalogue usable before a WebGL context loads.
const teal = '#00766d', blue = '#275da6', warm = '#ce4c2a', ink = '#173b50';
const {sin,cos,PI} = Math;
const tau = 2*PI;
const samples = (n,f) => Array.from({length:n+1}, (_,i) => f(i/n,i));
function path(points, color=ink, width=2, more='') {
    const d = points.map(([x,y]) => x.toFixed(1)+','+y.toFixed(1)).join(' ');
    return '<polyline points="'+d+'" stroke="'+color+'" stroke-width="'+width+'" '+more+'/>';
}
function dot(x,y,r,color=warm) {
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
}
function diagram(id) {
    switch (id) {
    case 'pendulums':
        return path([[128,18],[212,18]],ink,4) +
            samples(6, (t,i) => {
                const x=170+52*sin(t*2-1), y=19+52*cos(t*2-1);
                const u=x+61*sin(t*3.2-1.6), v=y+61*cos(t*3.2-1.6);
                const col = i === 6 ? warm : teal;
                return '<g opacity="'+(i===6?1:.15+t*.8)+'">'+path([[170,19],[x,y],[u,v]],col,3)+dot(x,y,6,col)+dot(u,v,9,col)+'</g>';
            }).join('') + dot(170,19,5,ink);
    case 'valley':
        return samples(13,t => path(samples(80,u => {
            const x=3.1*(u-.5);
            return [170+76*x+44*(t-.5), 105-41*(x*x-1)**2+40*t-100*(t-.5)**2];
        }), teal,1.3,'opacity=".72"')).join('')+dot(102,130,8)+dot(208,95,4);
    case 'bifurcation':
        return path([[46,80],[294,80]],ink,1)+path([[128,16],[128,142]],ink,1)+
            [1,-1].map(k => path(samples(64,t=>[128+149*t*t,80+k*59*t]),teal,4)).join('')+
            path([[50,80],[128,80]],teal,4)+path([[128,80],[288,80]],warm,2,'stroke-dasharray="6 5"')+dot(128,80,6);
    case 'springs':
        return path([[39,22],[39,95]],ink,4)+path([[39,59],...samples(98,t=>[45+t*140-7*sin(t*tau*8),59+21*sin(t*tau*8)]),[195,59]],teal,3)+
            '<rect x="195" y="31" width="57" height="56" rx="5" fill="'+ink+'"/>'+
            path(samples(155,t => [38+t*261,122+22*Math.exp(-t*1.4)*cos(8*PI*t)]),warm,3);
    case 'flood':
        return [1.44, 1.21, 1, .75, .55, .35, .16, .06].map(w =>
            shoreline(w).map(loop => path(loop.map(([x, y]) => [170 + 80*x, 80 + 52*y]),
                w === 1 ? warm : teal, w === 1 ? 3 : 1.5)).join('')).join('');
    case 'waves':
        return [112,228].map((x,i) => samples(6,t=>'<circle cx="'+x+'" cy="80" r="'+(13+86*t)+'" stroke="'+(i?blue:teal)+'" opacity=".7" stroke-width="2"/>').join('')+dot(x,80,5,ink)).join('')+dot(170,47,6);
    case 'scan':
        return samples(10,t=>{
            const radius=Math.sqrt(1-(t*1.96-.98)**2);
            return '<ellipse cx="170" cy="'+(24+t*112)+'" rx="'+(89*radius)+'" ry="'+(24*radius)+'" stroke="'+(t===.6?warm:teal)+'" stroke-width="2" fill="'+(t===.6?'#ffd2b8':'#e2f2ef')+'" fill-opacity=".64"/>';
        }).join('');
    case 'knot':
        return path(samples(260,t=>{
            const a=t*tau, r=64+30*cos(3*a);
            return [170+1.22*r*cos(2*a),80+.65*r*sin(2*a)+25*sin(3*a)];
        }),blue,6) + path(samples(31,t=>{
            const a=(t*.12+.19)*tau,r=64+30*cos(3*a);
            return [170+1.22*r*cos(2*a),80+.65*r*sin(2*a)+25*sin(3*a)];
        }),warm,6);
    case 'railway':
        return samples(14,(t,i)=>path(samples(136,u=>{
            const a=u*tau, v=(t-.5)*62, r=87+v*cos(a/2);
            return [156+r*cos(a),80+.52*r*sin(a)-v*sin(a/2)];
        }),i===7?warm:teal,i===7?3:1.2)).join('');
    default: throw Error('Missing lab diagram ' + id);
    }
}
export function illustration(id) {
    return '<svg aria-hidden="true" viewBox="0 0 340 160" fill="none" stroke-linecap="round" stroke-linejoin="round">'+diagram(id)+'</svg>';
}
