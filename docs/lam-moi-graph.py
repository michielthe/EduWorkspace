#!/usr/bin/env python3
"""Dựng lại graph của web EduWorkspace từ code đang có. Chạy vài giây, không tốn token.

    uvx --from 'graphifyy[sql,mcp]==0.9.127' python docs/lam-moi-graph.py

Ghi docs/BAN-DO.md, docs/graph.html (đưa lên cùng code) và graphify-out/graph.json, GRAPH_REPORT.md (chặn khỏi git,
để lệnh graphify tra cứu).
graphify đọc từng file riêng nên không thấy ba thứ mà web này dựa vào; script nối thêm:
  - app.js gọi DongBo.* (dong-bo.js) và KeHoach.* (ke-hoach.js)
  - hàm nào đọc, ghi khóa localStorage nào, và khóa đó gộp thế nào khi đồng bộ
  - trang #... mở bằng hàm nào
Tên nhóm lấy từ các dòng ghi chú /* ----- ... ----- */ có sẵn trong app.js.
"""
import collections, json, os, pathlib, re, subprocess

REPO = pathlib.Path(__file__).resolve().parent.parent
os.chdir(REPO)
import tree_sitter_javascript, tree_sitter
from graphify.extract import extract
from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_json, to_html

GD = "giao-dien/"
APP, DB, KH = GD + "app.js", GD + "dong-bo.js", GD + "ke-hoach.js"
MODULE = {"DongBo": DB, "KeHoach": KH}
CODE = sorted(str(p) for p in pathlib.Path(GD).glob("*.js")) + ["mau/mindmap/tao-mindmap.py"]
OUT = pathlib.Path("graphify-out"); OUT.mkdir(exist_ok=True)

# graphify-out/ không được lọt vào commit (web công khai)
info = pathlib.Path(subprocess.check_output(["git", "rev-parse", "--git-path", "info/exclude"], text=True).strip())
if "graphify-out/" not in (info.read_text() if info.exists() else ""):
    info.parent.mkdir(exist_ok=True)
    with info.open("a") as f: f.write("\ngraphify-out/\n")
commit = subprocess.check_output(["git", "log", "-1", "--format=%h %cs %s"], text=True).strip()
sua = subprocess.check_output(["git", "status", "--porcelain", "--", *CODE], text=True).strip()

ex = extract([pathlib.Path(f) for f in CODE], cache_root=REPO, root=REPO)
nodes, edges = ex["nodes"], ex["edges"]

# ---------- Đọc cú pháp ----------
parser = tree_sitter.Parser(tree_sitter.Language(tree_sitter_javascript.language()))
src = {f: pathlib.Path(f).read_bytes() for f in (APP, DB, KH)}
cay = {f: parser.parse(s).root_node for f, s in src.items()}
def chu(n): return n.text.decode()
def dong(n): return n.start_point[0] + 1
def di(n):
    yield n
    for c in n.children: yield from di(c)
def cha(n):
    while n.parent: n = n.parent; yield n

nut = {(n["source_file"], n["source_location"], n["label"]): n["id"] for n in nodes if n.get("source_location")}
tep = {f: next(n["id"] for n in nodes if n["source_file"] == f and n["label"] == pathlib.Path(f).name) for f in (APP, DB, KH)}
def them_nut(id, nhan, f, d, **k):
    nodes.append(dict(id=id, label=nhan, file_type="code", source_file=f, source_location=f"L{d}", _origin="ast", **k)); return id
def them_canh(a, b, rel, f, d):
    edges.append(dict(source=a, target=b, relation=rel, confidence="EXTRACTED", confidence_score=1.0, weight=1.0,
                      context="call", source_file=f, source_location=f"L{d}", _origin="ast"))

# ---------- Hàm mà DongBo, KeHoach đưa ra ngoài ----------
api, than = {}, {}      # "DongBo.chay" -> id nút ; (file, byte bắt đầu) của hàm viết ngay trong return {...} -> id
for ten, f in MODULE.items():
    ham = {n["label"]: n["id"] for n in nodes if n["source_file"] == f}
    iife = next(n for n in di(cay[f]) if n.type == "variable_declarator" and chu(n.child_by_field_name("name")) == ten)
    o = [n for n in di(iife) if n.type == "return_statement" and n.named_child_count and n.named_children[0].type == "object"][-1].named_children[0]
    for p in o.named_children:
        if p.type != "pair": continue
        k, v = chu(p.child_by_field_name("key")), p.child_by_field_name("value")
        if v.type == "identifier" and chu(v) + "()" in ham: api[f"{ten}.{k}"] = ham[chu(v) + "()"]
        elif v.type == "function_expression":
            id = api[f"{ten}.{k}"] = than[(f, v.start_byte)] = them_nut(f"{tep[f]}_{k}_api".lower(), f"{ten}.{k}()", f, dong(p), _callable=True)
            them_canh(tep[f], id, "contains", f, dong(p))
            goi = {}
            for x in di(v):
                if x.type == "identifier" and chu(x) + "()" in ham: goi.setdefault(chu(x), dong(x))
            for g, d in goi.items(): them_canh(id, ham[g + "()"], "calls", f, d)
assert api, "không thấy hàm nào của DongBo, KeHoach"

def trong(n, f):
    """id của hàm có tên gần nhất bao quanh n"""
    for c in cha(n):
        if (f, c.start_byte) in than: return than[(f, c.start_byte)]
        if c.type == "function_declaration":
            id = nut.get((f, f"L{dong(c)}", chu(c.child_by_field_name("name")) + "()"))
            if id: return id
    return tep[f]

# graphify đoán nhầm biến trùng tên giữa hai file là một; các file chỉ nối nhau qua DongBo, KeHoach
noi = {n["id"]: n["source_file"] for n in nodes}
edges[:] = [e for e in edges if not (e["relation"] == "indirect_call" and noi.get(e["source"]) != noi.get(e["target"]))]
dung_api = collections.defaultdict(set)
for n in di(cay[APP]):
    if n.type == "member_expression" and chu(n) in api:
        a = trong(n, APP); them_canh(a, api[chu(n)], "calls", APP, dong(n)); dung_api[chu(n)].add(a)

# ---------- Khóa localStorage ----------
ham_js = {(f, chu(n.child_by_field_name("name"))): n for f in cay for n in di(cay[f]) if n.type == "function_declaration"}
def khoa(v, f):
    """Các khóa mà biểu thức v có thể là; phần ghép thêm viết thành *"""
    if v.type == "string": return {chu(v)[1:-1]} - {""}
    if v.type == "binary_expression":
        l = v.child_by_field_name("left")
        return {k.rstrip("*") + "*" for k in khoa(l, f)}
    if v.type == "call_expression":
        h = ham_js.get((f, chu(v.child_by_field_name("function"))))
        r = h and next((x for x in di(h) if x.type == "return_statement" and x.named_child_count), None)
        return khoa(r.named_children[0], f) if r else set()
    if v.type == "member_expression" and chu(v).endswith(".key"):      # s.key: khóa của lượt đang làm
        return set().union(*(khoa(p.child_by_field_name("value"), f) for p in di(cay[f]) if p.type == "pair" and chu(p.child_by_field_name("key")) == "key"
                             and p.child_by_field_name("value").type != "member_expression"))
    if v.type == "identifier":
        for c in cha(v):
            if c.type == "function_declaration":
                d = next((x for x in di(c) if x.type == "variable_declarator" and chu(x.child_by_field_name("name")) == chu(v) and x.child_by_field_name("value")), None)
                if d: return khoa(d.child_by_field_name("value"), f)
                ts = re.findall(r"\w+", chu(c.child_by_field_name("parameters")))
                if chu(v) in ts:       # khóa là tham số: xem các nơi gọi hàm đó truyền gì
                    h, i = chu(c.child_by_field_name("name")), ts.index(chu(v))
                    gs = [x.child_by_field_name("arguments").named_children for x in di(cay[f]) if x.type == "call_expression" and chu(x.child_by_field_name("function")) == h]
                    return set().union(*(khoa(g[i], f) for g in gs if len(g) > i))
            if c.type == "function_expression" and chu(v) in re.findall(r"\w+", chu(c.child_by_field_name("parameters"))):   # ["a", "b"].forEach(function (k) {...})
                g = c.parent.parent
                m = g.type == "call_expression" and re.match(r'\[((?:"[^"]+",?\s*)+)\]\.forEach\(', chu(g))
                return set(re.findall(r'"([^"]+)"', m[1])) if m else set()
    return set()

HAM = {APP: {"load": "reads", "store": "writes"}, DB: {"doc": "reads", "ghi": "writes"}}
dung_khoa, sot = collections.defaultdict(lambda: {"reads": {}, "writes": {}}), []
for f, t in HAM.items():
    for n in di(cay[f]):
        if n.type != "call_expression" or chu(n.child_by_field_name("function")) not in t: continue
        v, rel, a = n.child_by_field_name("arguments").named_children[0], t[chu(n.child_by_field_name("function"))], trong(n, f)
        ks = khoa(v, f)
        if not ks and f == APP: sot.append(f"{f}:{dong(n)} {chu(n.child_by_field_name('function'))}({chu(v)})")
        for k in ks: dung_khoa[k][rel].setdefault(a, (f, dong(n)))
assert len(dung_khoa) > 15, "đọc thiếu khóa localStorage, load()/store() trong app.js đã đổi?"

js = src[DB].decode()
duoc, tang = re.search(r"var DUOC = .*;", js)[0], re.search(r"function tang\(.*\}", js)[0]
mau = {k: k.replace("*", "x") for k in dung_khoa}
kq = json.loads(subprocess.check_output(["node", "-e", f"{duoc}{tang};var m={json.dumps(mau)},o={{}};for(var k in m)o[k]=DUOC.test(m[k])?m[k]==='lich-su'?'lich-su':tang(m[k]):-1;console.log(JSON.stringify(o))"]))
def gop(k):
    c = kq[k]
    return "chỉ trên máy này" if c == -1 else "đồng bộ, nối hai danh sách" if c == "lich-su" else "đồng bộ, cả khóa là một khối, máy sửa sau thắng" if c == 0 else f"đồng bộ, gộp {c} tầng"
for k, d in dung_khoa.items():
    dau = min([*d["writes"].values(), *d["reads"].values()])
    id = them_nut("khoa_" + re.sub(r"\W+", "_", k), "khóa " + k, dau[0], dau[1], dong_bo=gop(k))
    for a in {**d["reads"], **d["writes"]}:
        rel = "reads_writes" if a in d["reads"] and a in d["writes"] else "reads" if a in d["reads"] else "writes"
        them_canh(a, id, rel, *(d["writes"].get(a) or d["reads"][a]))

# ---------- Trang #... ----------
routes = next(n for n in di(cay[APP]) if n.type == "variable_declarator" and chu(n.child_by_field_name("name")) == "ROUTES")
trang, goc = [], nut[(APP, f"L{dong(ham_js[(APP, 'route')])}", "route()")]
for p in routes.child_by_field_name("value").named_children:
    k, v = chu(p.child_by_field_name("key")).strip('"'), p.child_by_field_name("value")
    h = next(x for x in di(v) if x.type == "identifier" and (APP, chu(x)) in ham_js)
    dich = nut[(APP, f"L{dong(ham_js[(APP, chu(h))])}", chu(h) + "()")]
    id = them_nut("trang_" + k.replace("-", "_"), "trang #" + k, APP, dong(p))
    them_canh(goc, id, "calls", APP, dong(p)); them_canh(id, dich, "calls", APP, dong(p))
    trang.append((k, chu(h), dong(ham_js[(APP, chu(h))])))

# ---------- Phần của từng file, theo ghi chú ----------
def phan(f):
    r = []
    ds = pathlib.Path(f).read_text("utf-8").split("\n")
    for i, l in enumerate(ds, 1):
        m = re.match(r" {0,2}/\* ?(-{3,}|={3,})\s*(.*?)\s*(?:[-=]{3,}.*)?(?:\*/)?$", l)
        t = m and (m[2] or ds[i].strip(" *"))      # khung ==== của style.css để tên ở dòng dưới
        if t: r.append((i, re.sub(r"\s*\(.*", "", t)))
    return r
CSS = GD + "style.css"
muc = {f: phan(f) for f in (APP, DB, KH, CSS)}
def phan_cua(f, d): return next((t for i, t in reversed(muc.get(f, [])) if i <= d), None)

# ---------- Dựng, chia nhóm, ghi ra ----------
G = build_from_json(ex, root=str(REPO), directed=True)
nhom = cluster(G); ket = score_all(G, nhom)
ten, da = {}, collections.Counter()
for c, ids in nhom.items():
    dem = collections.Counter()
    for i in ids:
        a = G.nodes[i]; f, d = a.get("source_file") or "", a.get("source_location") or "L0"
        t = phan_cua(f, int(d[1:].split("-")[0])); dem[t if t and f == APP else pathlib.Path(f).name or "khác"] += 1
    t = dem.most_common(1)[0][0]; da[t] += 1
    ten[c] = t if da[t] == 1 else f"{t} ({da[t]})"
gods, la = god_nodes(G), surprising_connections(G, nhom)
so_chu = sum(len(pathlib.Path(f).read_text("utf-8").split()) for f in CODE)
bao = generate(G, nhom, ket, ten, gods, la, {"total_files": len(CODE), "total_words": so_chu, "files": {"code": CODE}, "warning": None, "needs_graph": True},
               {"input": 0, "output": 0}, "EduWorkspace", suggested_questions=suggest_questions(G, nhom, ten))
to_json(G, nhom, str(OUT / "graph.json"), force=True, community_labels=ten, built_at_commit=commit.split()[0])
to_html(G, nhom, "docs/graph.html", community_labels=ten)
(OUT / "GRAPH_REPORT.md").write_text(bao, "utf-8")

# ---------- BAN-DO.md: bản đọc nhanh ----------
nhan = {n["id"]: n["label"] for n in nodes}
def liet(d): return ", ".join(sorted(f"{nhan[a].replace('()', '')}:{v[1]}" for a, v in d.items())) or "-"
m = [f"# Bản đồ code của web\n\nDựng từ commit `{commit}`{' và phần đang sửa chưa commit' if sua else ''}. Số sau dấu `:` là số dòng. File này do `lam-moi-graph.py` tạo, đừng sửa tay.\n",
     "## Trang\n\n| Địa chỉ | Hàm vẽ |\n|---|---|", *(f"| `#{k}` | `{h}` app.js:{d} |" for k, h, d in trang)]
for f in (APP, DB, CSS):
    so = pathlib.Path(f).read_bytes().count(b"\n")
    m += [f"\n## Các phần của {pathlib.Path(f).name}\n\n| Dòng | Phần |\n|---|---|", *(f"| {i}-{(muc[f][j + 1][0] - 1) if j + 1 < len(muc[f]) else so} | {t} |" for j, (i, t) in enumerate(muc[f]))]
m += ["\n## Dữ liệu lưu trên máy\n\nMọi khóa có tiền tố `hoc-tap:v1:`. `*` là phần ghép thêm (mã môn, mã chương). Khóa có đồng bộ thì `motLuot` của dong-bo.js cũng đọc và ghi.\n\n| Khóa | Khi đồng bộ | Hàm đọc | Hàm ghi |\n|---|---|---|---|",
      *(f"| `{k}` | {gop(k)} | {liet(d['reads'])} | {liet(d['writes'])} |" for k, d in sorted(dung_khoa.items()))]
if sot: m += ["\nChỗ gọi với khóa tính lúc chạy, không đoán được: " + "; ".join(f"`{s}`" for s in sot) + "."]
m += ["\n## app.js gọi sang file khác\n\n| Hàm | Nơi gọi trong app.js |\n|---|---|",
      *(f"| `{k}` | {', '.join(sorted(nhan[a].replace('()', '') for a in dung_api[k])) or '- (không gọi)'} |" for k in sorted(api))]
goi = collections.Counter(b for a, b, d in G.edges(data=True) if d.get("relation") == "calls")
m += ["\n## Hàm được nhiều nơi gọi nhất (sửa là ảnh hưởng rộng)\n", ", ".join(f"`{nhan[i].replace('()', '')}` ({n})" for i, n in goi.most_common(20))]
pathlib.Path("docs/BAN-DO.md").write_text("\n".join(m) + "\n", "utf-8")
print(f"{G.number_of_nodes()} nút, {G.number_of_edges()} cạnh, {len(nhom)} nhóm, {len(dung_khoa)} khóa, {len(trang)} trang; commit {commit}")
