import shutil, os, base64
D = r"C:\Users\user1\Desktop"
src = open(D + r"\content\real-g-glb.html", encoding="utf-8").read().split("\n")
a = next(i for i, l in enumerate(src) if "3D Real G (your GLB model)" in l)
b = next(i for i in range(a, len(src)) if src[i].strip() == "</script>")
g3 = "\n".join(src[a:b])
s = next(i for i, l in enumerate(src) if l.startswith("const TAU = Math.PI*2"))
e = next(i for i in range(s, len(src)) if src[i].startswith("// ---- full body view"))
rig = "\n".join(src[s:e])
print("g3 chars", len(g3), "rig chars", len(rig))
tpl = open(D + r"\Projects\RealG_Game\game_template.html", encoding="utf-8").read()
v3 = open(D + r"\Projects\RealG_Game\v3d.js", encoding="utf-8").read()
v4 = open(D + r"\Projects\RealG_Game\v4.js", encoding="utf-8").read()
cover = base64.b64encode(open(D + r"\content\gamers\Real-G Popularity Run Game Menu.png", "rb").read()).decode()
v4 = v4.replace("@@COVER@@", "data:image/png;base64," + cover)
touch = open(D + r"\Projects\RealG_Game\touch.js", encoding="utf-8").read()

def patch(old, new, count=None):
    global tpl
    n = tpl.count(old)
    print("tpl patch", repr(old[:48]), "found", n)
    assert n >= 1 and (count is None or n == count), old[:60]
    tpl = tpl.replace(old, new)

def patchv(old, new):
    global v3
    n = v3.count(old)
    print("v3 patch", repr(old[:48]), "found", n)
    assert n == 1, old[:60]
    v3 = v3.replace(old, new)

patch("const ix0=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0),iy0=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0),il=Math.hypot(ix0,iy0)",
      "const _ci=camInput(),ix0=_ci[0],iy0=_ci[1],il=Math.hypot(ix0,iy0)", 1)
patch("pop('!',q.x,q.y-70,", "pop('!',q.x,q.y,", 2)
patch("PL.x,PL.y-150,", "PL.x,PL.y,", 1)
patch("p.x,p.y-30,'#ffd400',24", "p.x,p.y,'#ffd400',24", 1)
patch("WASD / Arrows: Move   \u2022   SHIFT: Dash   \u2022   SPACE: Jump   \u2022   F: Backflip   \u2022   C: Slide   \u2022   P: Pause",
      "WASD: Walk  \u2022  ARROWS: Run  \u2022  SPACE: Jump (again in air = Backflip)  \u2022  SHIFT: Dash  \u2022  C: Slide  \u2022  Q/E or drag: Turn  \u2022  V: View  \u2022  P: Pause", 1)
patch("rrect(ctx,vw/2-410,941-112,820,52,12)", "rrect(ctx,vw/2-620,941-112,1240,52,12)", 1)
patch("italic 700 19px", "italic 700 17px", 1)
patch("cursor:none", "cursor:grab;touch-action:none", 1)
patch('<meta name="viewport" content="width=device-width,initial-scale=1">', '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#000000">', 1)
patch("calibrate();TB=buildTitleBG(treeS,towerS);LG=buildLogo();",
      "calibrate();TB=buildTitleBG(treeS,towerS);LG=buildLogo();ld.textContent='Building the 3D world\u2026';await wait(40);try{V3.init()}catch(e){V3.fail=String(e&&e.stack||e)}if(!V3.ready){ld.textContent='3D error: '+V3.fail;return}", 1)
# v4 patches on the template: walk/run speed, endless world
patch("let mx=235*mob;if(PL.dashT>0)mx=520;",
      "let mx=(window.RUNF?310:150)*(window.SPDMUL||1)*mob;if(PL.dashT>0)mx=640*(window.SPDMUL||1);", 1)
patch("x=clamp(PL.x+Math.cos(a)*d,120,WW-120),y=clamp(PL.y+Math.sin(a)*d,120,WH-120)",
      "x=PL.x+Math.cos(a)*d,y=PL.y+Math.sin(a)*d", 1)
patch("e.x=clamp(e.x,50,WW-50);e.y=clamp(e.y,50,WH-50);return hit}", "return hit}", 1)
# v4 patches on the 3D layer: smaller Real G, tiling, richer shading
patchv("const H=130,", "const H=96,")
patchv("const bs=30*", "const bs=23*")
patchv("const T=[cam.x,52+PL.z*.5,cam.y]", "const T=[cam.x,44+PL.z*.5,cam.y]")
patchv("void main(){vec3 p=aP;if(uSh>.5){",
       "uniform vec4 uTile;out vec3 vL;void main(){vec3 p=aP;vL=aP;p.x=uTile.x+uTile.z*p.x;p.z=uTile.y+uTile.w*p.z;if(uSh>.5){")
patchv("vW=p;vN=aN;", "vW=p;vN=vec3(aN.x*uTile.z,aN.y,aN.z*uTile.w);")
patchv("in vec3 vN;in vec3 vC;in vec3 vW;in float vM;", "in vec3 vN;in vec3 vC;in vec3 vW;in float vM;in vec3 vL;")
patchv("'uCT','uFlash']", "'uCT','uFlash','uAl','uTile']")
patchv("uniform sampler2D uCT;uniform vec3 uFlash;", "uniform sampler2D uCT;uniform vec3 uFlash;uniform float uAl;")
patchv("o=vec4(fogc(d,c),t.a);return;}", "o=vec4(fogc(d,c),t.a*uAl);return;}")
patchv("base=texture(uGT,vW.xz/4000.).rgb;", "base=texture(uGT,vL.xz/4000.).rgb;")
patchv("float dif=max(dot(N,-uL),0.);float hemi=N.y*.5+.5;",
       "if(uMd==0){N=normalize(N+(vec3(vn(vW*2.3),vn(vW*2.3+17.),vn(vW*2.3+41.))-.5)*.4);base*=.9+.2*vn(vW*5.5)+.08*(h3(floor(vW*3.))-.5);}float dif=max(dot(N,-uL),0.);float hemi=N.y*.5+.5;")
patchv("col=fogc(d,col);col=pow(col,vec3(.93));", "col=col/(1.+col*.16);col*=1.14;col=fogc(d,col);col=pow(col,vec3(.93));")
patchv("gl.uniform3f(U.uFlash,0,0,0);gl.uniform1f(U.uSh,0);", "gl.uniform3f(U.uFlash,0,0,0);gl.uniform1f(U.uSh,0);gl.uniform4f(U.uTile,0,0,1,1);")
patchv("gl.bindVertexArray(gndVAO.vao);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_INT,0);",
       "gl.bindVertexArray(gndVAO.vao);{const ti=Math.floor(T[0]/4000),tj=Math.floor(T[2]/4000);for(let i=ti-2;i<=ti+2;i++)for(let j=tj-2;j<=tj+2;j++){const mx=i&1,mz=j&1;gl.uniform4f(U.uTile,i*4000+(mx?4000:0),j*4000+(mz?4000:0),mx?-1:1,mz?-1:1);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_INT,0)}gl.uniform4f(U.uTile,0,0,1,1)}")
patchv("gl.uniform1i(U.uMd,0);gl.bindVertexArray(alwaysM.vao);gl.drawElements(gl.TRIANGLES,alwaysM.n,gl.UNSIGNED_INT,0);", "gl.uniform1i(U.uMd,0);")
patchv("const vis=[];for(const c of chunkM){if(Math.hypot(c.cx-T[0],c.cz-T[2])<2900)vis.push(c)}",
       "const vis=[];{const ti=Math.floor(T[0]/4000),tj=Math.floor(T[2]/4000);for(let i=ti-1;i<=ti+1;i++)for(let j=tj-1;j<=tj+1;j++){const mx=i&1,mz=j&1,bx=i*4000+(mx?4000:0),bz=j*4000+(mz?4000:0),sx=mx?-1:1,sz=mz?-1:1;for(const c of chunkM){const wx=bx+sx*c.cx,wz=bz+sz*c.cz,dd=Math.hypot(wx-T[0],wz-T[2]);if(dd<2900)vis.push({m:c.m,tl:[bx,bz,sx,sz],d:dd})}}}")
patchv("for(const c of vis){gl.bindVertexArray(c.m.vao);gl.drawElements(gl.TRIANGLES,c.m.n,gl.UNSIGNED_INT,0)}",
       "for(const c of vis){gl.uniform4f(U.uTile,c.tl[0],c.tl[1],c.tl[2],c.tl[3]);gl.bindVertexArray(c.m.vao);gl.drawElements(gl.TRIANGLES,c.m.n,gl.UNSIGNED_INT,0)}gl.uniform4f(U.uTile,0,0,1,1);")
patchv("for(const c of vis){if(Math.hypot(c.cx-T[0],c.cz-T[2])>1900)continue;gl.bindVertexArray(c.m.vao);gl.drawElements(gl.TRIANGLES,c.m.n,gl.UNSIGNED_INT,0)}",
       "for(const c of vis){if(c.d>1900)continue;gl.uniform4f(U.uTile,c.tl[0],c.tl[1],c.tl[2],c.tl[3]);gl.bindVertexArray(c.m.vao);gl.drawElements(gl.TRIANGLES,c.m.n,gl.UNSIGNED_INT,0)}gl.uniform4f(U.uTile,0,0,1,1);")
patchv("gl.uniform1i(U.uMd,2);gl.bindVertexArray(bbVAO.vao);",
       "gl.uniform1f(U.uAl,window.G_ALPHA===undefined?1:window.G_ALPHA);gl.uniform1i(U.uMd,2);gl.bindVertexArray(bbVAO.vao);")
patch("pitch=.25-Math.PI*2*RG.sm(p);yaw=PL.yaw*.0;", "pitch=.25;window.GLP=Math.PI*2*RG.sm(p);yaw=PL.yaw*.0;", 1)
patch("function playerPose(){", "function playerPose(){window.GLP=0;", 1)
patch("else if(moving){P=C.walk((PL.ph%1+1)%1);", "else if(moving){P=(PL.sp>170&&C.sprint?C.sprint:C.walk)((PL.ph%1+1)%1);", 1)
patch("G3.render({ty:.44,roll:roll||0,pitch:pitch||0,yaw:yaw,", "G3.render({ty:.44,roll:roll||0,pitch:pitch||0,lp:window.GLP||0,yaw:yaw,", 1)
patchv("G3.render({ty:.44,roll:roll||0,pitch:pitch||0,yaw:yaw,", "G3.render({ty:.44,roll:roll||0,pitch:pitch||0,lp:window.GLP||0,yaw:yaw,")
_o = "mul(Sc(p.sx*MS,p.sy*MS,p.sx*MS),T(0,MY,0))"
assert g3.count(_o) == 1
g3 = g3.replace(_o, "mul(Rx(p.lp||0),mul(Sc(p.sx*MS,p.sy*MS,p.sx*MS),T(0,MY,0)))")
marker = "\nboot();\nwindow.__game"
assert tpl.count(marker) == 1
tpl = tpl.replace(marker, "\n" + v3 + "\n" + v4 + "\n" + touch + marker)
out = tpl.replace("/*G3_BLOCK*/", g3).replace("/*RIG_BLOCK*/", rig)
open(D + r"\Projects\RealG_Game\index.html", "w", encoding="utf-8").write(out)
game = D + r"\content\gamers\Real-G Popularity Run.html"
bk = D + r"\content\gamers\Real-G Popularity Run.backup_before_v4.html"
if os.path.exists(game) and not os.path.exists(bk):
    shutil.copyfile(game, bk)
shutil.copyfile(D + r"\Projects\RealG_Game\index.html", game)
print("written", len(out))
