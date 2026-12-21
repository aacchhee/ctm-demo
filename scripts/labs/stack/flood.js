    const span = [-2.2,2.2], across = [-2.6,2.6];
    const surface = (x,y) => (x*x-parameter)**2 + y*y;
    const view = space(span,across,[0,15],['x','y','H']);
    paint(view,surface,span,across,{resolution:60,wire:{visible:true,lines:18}});
    const water = paint(view,()=>0,span,across,{
        resolution:2,fillOpacity:0.64,colorMap:'#197bc2',lighting:false,wire:{visible:false}
    });
    const edge = curve(view,[],'#063b78',3);
    function draw() {
        const level = value;
        water.setData([()=>level,span,across]);
        const lines = [];
        const root = Math.sqrt(level);
        const end = root <= parameter ? Math.PI : Math.acos(-parameter/root);
        for (const sign of [-1,1]) {
            for (let i=0;i<=140;i++) {
                const a = end*(i/70-1);
                const y = root*Math.sin(a);
                lines.push([sign*Math.sqrt(Math.max(0,parameter+root*Math.cos(a))),y,level]);
            }
            lines.push(null);
        }
        edge.setPath(lines);
    }
    function describe(w) {
        return w < parameter**2 ? 'The pools are separate.' :
            w > parameter**2 ? 'A channel connects the pools.' : 'The two shorelines touch at one point.';
    }
