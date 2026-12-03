export function cardArt(c){
const id=String(c.id),h=[...id].reduce((a,b)=>(a*31+b.charCodeAt(0))>>>0,7),hue=(Number(c.faction??h%6)*60+15)%360;
const beast=id.startsWith('beasts'),tech=id.startsWith('multiverse'),boss=c.boss,enemy=/-e\d+$/.test(id),hero=/-h\d+$/.test(id);
const color=(l)=>'hsl('+hue+',75%,'+l+'%)', eye=enemy||boss?'#ff6464':'#eaffff', w=22+h%14;
const body=beast?'<path d="M34 110 Q18 75 50 68 L48 35 68 48 Q80 39 92 48 L112 28 111 70 Q145 85 126 116Z" fill="'+color(35)+'" stroke="'+color(75)+'" stroke-width="3"/><path d="M50 92 Q80 118 110 92" fill="none" stroke="'+color(65)+'" stroke-width="5"/>': '<path d="M20 130 L35 90 61 77 99 77 125 90 140 130Z" fill="'+color(30)+'" stroke="'+color(70)+'" stroke-width="3"/><path d="M'+(80-w)+' 42 Q80 14 '+(80+w)+' 42 L104 75 80 91 56 75Z" fill="'+color(tech?48:38)+'" stroke="'+color(80)+'" stroke-width="3"/>';
const extra=tech?'<path d="M20 20 H50 V35 M140 20 H110 V35 M12 100 H30 M148 100 H130" stroke="'+color(80)+'" fill="none" stroke-width="3"/>':'<path d="M10 120 Q40 65 15 35 M150 120 Q120 65 145 35" fill="none" stroke="'+color(65)+'" stroke-width="5"/>';
const crown=boss?'<path d="M46 35 L40 8 65 23 80 3 95 23 120 8 114 35Z" fill="#eac46b"/>':hero?'<circle cx="80" cy="55" r="44" fill="none" stroke="#ffe6a1" stroke-width="3"/>':'';
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 130"><defs><radialGradient id="g"><stop stop-color="'+color(42)+'"/><stop offset="1" stop-color="#101722"/></radialGradient></defs><rect width="160" height="130" rx="8" fill="url(#g)"/>'+extra+'<circle cx="80" cy="62" r="'+(45+h%12)+'" fill="none" stroke="'+color(65)+'" stroke-dasharray="'+(3+h%9)+' 5"/>'+crown+body+'<path d="M60 58 L73 62 M87 62 L100 58" stroke="'+eye+'" stroke-width="5" stroke-linecap="round"/><path d="M74 76 H86" stroke="#101722" stroke-width="3"/><circle cx="80" cy="108" r="'+(6+h%9)+'" fill="'+color(80)+'"/></svg>';
return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
