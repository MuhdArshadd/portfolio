// Original 480px pixel landscape. The seeded windows stay put between lighting changes.
export function paintSkyline(canvas, lighting) {
    const ctx = canvas.getContext('2d');
    let seed = 62;
    const random = n => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return Math.floor(seed / 4294967296 * n);
    };
    function rect(x,y,w,h,fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function fade(y,end,colors) {
        const gradient = ctx.createLinearGradient(0,y,0,end);
        colors.forEach((c,i) => gradient.addColorStop(i/(colors.length-1),c));
        return gradient;
    }
    const night = lighting === 'night';
    const day = lighting === 'day';
    const light = night ? '#9ae4fa' : '#ffce93';
    const hot = night ? '#c2baff' : '#ff957b';
    const ink = '#101221';
    const sky = night ? ['#0a1129','#202f62','#595295','#ac78aa'] :
        day ? ['#384c79','#647caf','#9eadcf','#edc9b2'] : ['#201c42','#594280','#b66899','#fd8a79','#ffcc88'];
    rect(0,0,480,246,fade(0,234,sky));
    for(let i=0;i<135;i++){
        const x=random(480),y=random(151);
        if (!day) rect(x,y,1,1,'#fffbea99');
        if(!day && i%17===0){
            rect(x-1,y,3,1,'#fff7d0');
            rect(x,y-2,1,5,'#fff7d0');
        }
    }
    const sunY = night ? 93 : day ? 110 : 161;
    const aspect = (canvas.clientHeight / 330) / (canvas.clientWidth / 480);
    const radius = Math.round((night ? 26 : day ? 42 : 56) / Math.sqrt(aspect));
    const halo=ctx.createRadialGradient(270,sunY,0,270,sunY,116);
    halo.addColorStop(0,night?'#748ffc66':day?'#ffe1ac80':'#ffaa638c');
    halo.addColorStop(1,'transparent');
    rect(140,0,260,240,halo);
    for(let y=-radius;y<=radius;y++){
        const half=Math.round(Math.sqrt(radius*radius-y*y)*aspect);
        rect(270-half,sunY+y,half*2,1,night?'#fff7d7':y<10?'#fff4c0':'#ffdd97');
    }
    for(let i=0;i<24;i++){
        const x=random(480), y=45+random(140);
        for(let j=0;j<10;j++){
            rect(x+random(46),y-random(6),7+random(62),1+random(3),night?'#67589544':'#ffb89536');
        }
        rect(x+12,y+2,random(86),1,night?'#9586c799':'#ffcf9f99');
    }
    // Forested hills behind the central district.
    for(let x=0;x<480;x++){
        const h=31+Math.round(8*Math.sin(x*.04)+4*Math.cos(x*.1))+random(4);
        rect(x,246-h,1,h,night?'#514879':'#b66082');
    }
    function blocks(base,maxHeight,color,edge) {
        for(let x=0;x<480;){
            const w=6+random(18), h=9+random(maxHeight), y=base-h;
            rect(x,y,w,h,color);
            rect(x+2,y-3,w-5,3,color);
            if(random(3)===0)rect(x+3,y-9,1,10,color);
            rect(x,y,2,h,edge);
            for(let row=y+3;row<base;row+=4){
                for(let col=x+3;col<x+w-2;col+=4){
                    const v=random(12);
                    if(v<5)rect(col,row,2,random(2)+1,v===0?light:v===1?hot:edge);
                }
            }
            x+=w+random(4);
        }
    }
    blocks(250,62,night?'#393765':'#884b73',night?'#635a96':'#dc7880');
    // KL Tower and its observation deck.
    const tower='#34294e';
    rect(195,81,2,47,tower);
    rect(193,112,6,117,tower);
    rect(194,137,1,90,hot);
    rect(195,79,2,2,'#fff5db');
    for(let i=0;i<8;i++) rect(195-i,140-i*2,2+i*2,3,tower);
    rect(184,119,24,8,tower);
    rect(183,119,26,1,light);
    rect(186,116,20,3,tower);
    for(let i=0;i<7;i++)rect(186+i*3,122,2,2,light);
    blocks(249,37,'#443259','#955676');
    // Stepped steel ribs and double-deck skybridge of the Petronas Towers.
    for(const x of [324,370]){
        rect(x,34,1,41,tower);
        rect(x-1,47,3,20,tower);
        rect(x-1,32,3,2,'#ffdfb6');
        rect(x-1,43,1,17,light);
        let y=59;
        for(const [width,h] of [[5,8],[9,9],[13,12],[17,18],[21,17],[25,22],[29,25],[33,26],[37,54]]){
            const l=x-(width-1)/2;
            rect(l,y,width,h,'#292441');
            rect(l+1,y,Math.floor(width*.25),h,'#6e5080');
            rect(l,y,1,h,hot);
            for(let r=y+1;r<y+h;r+=3){
                rect(l-1,r,width+2,1,'#96789d');
                rect(l-1,r,Math.ceil(width*.32),1,light);
                rect(x+1,r,Math.floor(width*.17),1,'#dab3b8');
                for(let j=l+2;j<l+width-1;j+=3)if(random(4)===0)rect(j,r+1,1,1,light);
            }
            rect(l-1,y,width+2,1,'#201e3b');
            y+=h;
        }
    }
    rect(337,151,20,6,tower);
    rect(337,152,20,1,light);
    for(let i=0;i<12;i++){
        rect(345-Math.floor(i/2),157+i,2,1,tower);
        rect(348+Math.floor(i/2),157+i,2,1,tower);
    }
    // A faceted office tower on the right.
    for(let i=0;i<29;i++){
        const y=119+Math.floor(i*.6);
        rect(427+i,y,1,240-y,i<9?'#875372':'#302746');
        if(i%4===0)rect(427+i,y,1,97,i<9?hot:'#634875');
    }
    rect(427,99,1,26,light);
    blocks(256,52,'#25213e','#69436b');
    blocks(269,35,'#16182f','#423052');
    rect(0,269,480,61,fade(269,330,['#59426b','#23213f',ink]));
    for(let i=0;i<1000;i++){
        const x=random(480),y=random(56);
        rect(x,269+y,1+random(13),1,random(6)===0&&y<29?hot+'99':'#14182988');
    }
    for(let x=0;x<480;x+=61){
        rect(x,287,8,43,ink);
        rect(x-4,287,16,9,ink);
        rect(x,245,2,40,ink);
        rect(x,245,12,1,ink);
        rect(x+7,246,5,1,light);
    }
    rect(0,282,480,7,ink);
    rect(0,281,480,1,hot);
    for(let i=0;i<200;i++){
        const x=random(490),h=random(9)+Math.max(0,Math.floor((x-402)*.42));
        rect(x,328-h,10,h+2,ink);
    }
}
