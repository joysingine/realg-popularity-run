import shutil
src = open(r"C:\Users\user1\Desktop\content\real-g-glb.html", encoding="utf-8").read().split("\n")
a = next(i for i, l in enumerate(src) if "3D Real G (your GLB model)" in l)
b = next(i for i in range(a, len(src)) if src[i].strip() == "</script>")
g3 = "\n".join(src[a:b])
s = next(i for i, l in enumerate(src) if l.startswith("const TAU = Math.PI*2"))
e = next(i for i in range(s, len(src)) if src[i].startswith("// ---- full body view"))
rig = "\n".join(src[s:e])
print("g3 chars", len(g3), "rig chars", len(rig))
tpl = open(r"C:\Users\user1\Desktop\Projects\RealG_Game\game_template.html", encoding="utf-8").read()
v3 = open(r"C:\Users\user1\Desktop\Projects\RealG_Game\v3d.js", encoding="utf-8").read()

def patch(old, new, count=None):
    global tpl
    n = tpl.count(old)
    print("patch", repr(old[:48]), "found", n)
    assert n >= 1 and (count is None or n == count), old[:60]
    tpl = tpl.replace(old, new)

patch("const ix0=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0),iy0=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0),il=Math.hypot(ix0,iy0)",
      "const _ci=camInput(),ix0=_ci[0],iy0=_ci[1],il=Math.hypot(ix0,iy0)", 1)
patch("pop('!',q.x,q.y-70,", "pop('!',q.x,q.y,", 2)
patch("PL.x,PL.y-150,", "PL.x,PL.y,", 1)
patch("p.x,p.y-30,'#ffd400',24", "p.x,p.y,'#ffd400',24", 1)
patch("WASD / Arrows: Move   \u2022   SHIFT: Dash   \u2022   SPACE: Jump   \u2022   F: Backflip   \u2022   C: Slide   \u2022   P: Pause",
      "WASD: Move  \u2022  SHIFT: Dash  \u2022  SPACE: Jump  \u2022  F: Flip  \u2022  C: Slide  \u2022  Q/E or drag: Turn  \u2022  Wheel: Zoom  \u2022  V: View  \u2022  G: Fullscreen  \u2022  P: Pause", 1)
patch("rrect(ctx,vw/2-410,941-112,820,52,12)", "rrect(ctx,vw/2-560,941-112,1120,52,12)", 1)
patch("italic 700 19px", "italic 700 17px", 1)
patch("cursor:none", "cursor:grab", 1)
patch("calibrate();TB=buildTitleBG(treeS,towerS);LG=buildLogo();",
      "calibrate();TB=buildTitleBG(treeS,towerS);LG=buildLogo();ld.textContent='Building the 3D world\u2026';await wait(40);try{V3.init()}catch(e){V3.fail=String(e&&e.stack||e)}if(!V3.ready){ld.textContent='3D error: '+V3.fail;return}", 1)
marker = "\nboot();\nwindow.__game"
assert tpl.count(marker) == 1
tpl = tpl.replace(marker, "\n" + v3 + marker)
out = tpl.replace("/*G3_BLOCK*/", g3).replace("/*RIG_BLOCK*/", rig)
open(r"C:\Users\user1\Desktop\Projects\RealG_Game\index.html", "w", encoding="utf-8").write(out)
shutil.copyfile(r"C:\Users\user1\Desktop\Projects\RealG_Game\index.html", r"C:\Users\user1\Desktop\content\gamers\Real-G Popularity Run.html")
print("written", len(out))
