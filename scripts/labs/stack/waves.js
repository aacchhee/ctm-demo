    const X = [-4,4], Y = [-4,4];
    const view = space(X,Y,[0,2],['x','y','A']);
    function amplitude(x,y) {
        const diff = Math.hypot(x+3,y)-Math.hypot(x-3,y);
        return 2*Math.abs(Math.cos(Math.PI*diff/parameter));
    }
    const sheet = paint(view,amplitude,X,Y,{resolution:80,wire:{visible:true,lines:16}});
    curve(view,Array.from({length:121},(_,i) => {
        const x = i/40;
        return [x,0,amplitude(x,0)];
    }),'#133956');
    dot(view,()=>[value,0,amplitude(value,0)],sheet);
    function draw() {}
    function describe(x) {
        return 'Path difference ' + (2*x).toFixed(1) + ' m. Amplitude ' + amplitude(x,0).toFixed(3) + ' cm.';
    }
