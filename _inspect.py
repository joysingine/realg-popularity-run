import re
p = r"C:\Users\user1\Desktop\content\real-g-glb.html"
L = open(p, encoding="utf-8", errors="replace").read().split("\n")
print("lines", len(L))
for i in range(178, 192):
    print(i + 1, len(L[i]), repr(L[i][:260]))
for i in (183, 184, 185):
    s = L[i]
    print("LINE", i + 1, "head:", repr(s[:120]), "tail:", repr(s[-80:]))
for i in range(345, 392):
    if len(L[i]) < 400:
        print(i + 1, L[i])
    else:
        print(i + 1, "LONG", len(L[i]), repr(L[i][:200]))
EOF = None
print(re.findall(r"const\s+(\w+)\s*=\s*['\"]data:", "\n".join(x[:200] for x in L[180:190])))
