    const X = [-2.4,2.4], Y = [-1.5,1.5];
    const view = space(X,Y,[-11,10],['x','y','V']);
    const potential = h => (x,y) => x**4/4-parameter*x*x/2-h*x+y*y/2;
    const terrain = paint(view,potential(0),X,Y,{resolution:48,wire:{visible:true,lines:14}});
    const profile = curve(view,[],'#103b59',3);
    function draw() {
        const f = potential(value);
        terrain.setData([f,X,Y]);
        profile.setPath(Array.from({length:121},(_,i) => {
            const x = i/25-2.4;
            return [x,0,f(x,0)];
        }));
    }
    function describe(h) {
        const g = 2*(parameter/3)**1.5;
        return h < g ? 'Two minima and a barrier along the dark profile.' :
            h > g ? 'Only the right minimum remains.' : 'The left minimum and barrier have merged.';
    }
