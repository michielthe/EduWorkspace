#!/usr/bin/env python3
"""Tạo trang mindmap từ file nguồn .txt và ghép vào đầu PDF tóm tắt.

  python3 tao-mindmap.py nguon/xstk/c5.txt -o mindmap.pdf
  python3 tao-mindmap.py nguon/xstk/c5.txt --tom-tat tt-cu.pdf -o tt-moi.pdf

Cần: xelatex (texlive-xetex, texlive-latex-extra, texlive-pictures), font Carlito
và DejaVu Sans Mono, qpdf, pdftotext. Cách viết file nguồn: docs/Quy tac mindmap.md
"""
import argparse, pathlib, re, subprocess, sys, tempfile

DAY = pathlib.Path(__file__).resolve().parent
O = {"-": "", "*": ",RU", "+": ",EX"}


def tex(s):
    """`code`, **đậm**; ngoài $...$ và `...` thì tự thoát % & # _"""
    ra = []
    for p in re.split(r"(`[^`]*`|\$[^$]*\$)", s):
        if p.startswith("`"):
            t = p[1:-1].replace("\\", "\0")
            t = re.sub(r"([%&#_{}$])", r"\\\1", t).replace("~", r"\textasciitilde{}").replace("^", r"\textasciicircum{}")
            ra.append(r"\texttt{" + t.replace("\0", r"\textbackslash{}") + "}")
        elif p.startswith("$"):
            ra.append(p)
        else:
            p = re.sub(r'"([^"]*)"', r"“\1”", p)
            ra.append(re.sub(r"(?<!\\)([%&#_])", r"\\\1", p))
    return re.sub(r"\*\*(.+?)\*\*", r"\\textbf{\1}", "".join(ra))


def doc(nguon):
    """Trả về (tiêu đề, LaTeX đầu trang, danh sách trang)."""
    ten, dau, trang, mau = "", [], [[]], 0
    for n, d in enumerate(nguon.read_text(encoding="utf-8").splitlines(), 1):
        if not d.strip() or d.startswith("//"):
            continue
        cay = trang[-1]
        if d.startswith("%% "):
            dau.append(d[3:])
        elif d.startswith("= "):
            ten = tex(d[2:])
        elif d.strip() == "---":
            trang.append([])
        elif d.startswith("# "):
            mau += 1
            m = "rd" if "nhầm" in d else f"b{(mau - 1) % 6 + 1}"
            cay.append((f"[{{{tex(d[2:])}}},nhanh={m}", []))
        elif d.startswith("## ") and cay:
            cay[-1][1].append((f"[{{{tex(d[3:])}}}", []))
        elif d[:2] in ("- ", "* ", "+ ") and cay and cay[-1][1]:
            cay[-1][1][-1][1].append(f"[{{{tex(d[2:])}}}{O[d[0]]}]")
        else:
            sys.exit(f"{nguon}:{n}: dòng không hiểu: {d}")
    for t in trang:
        for g, con in t:
            for c, la in con:
                if not la:
                    sys.exit(f"{nguon}: mục chưa có ô nào: {c}")
    return ten, dau, trang


def ve(nguon, co, gian, tam):
    ten, dau, trang = doc(nguon)
    ra = [rf"\renewcommand{{\cochu}}{{{co}}}", *dau]
    for i, t in enumerate(trang):
        than = "\n".join(g + "\n" + "\n".join(c + " ".join(la) + "]" for c, la in con) + "]" for g, con in t)
        phu = f" ({i + 1}/{len(trang)})" if len(trang) > 1 else ""
        ra.append(rf"""\mmtieude{{{ten}{phu}}}
\begin{{forest}}
for tree={{grow'=0,anchor=west,child anchor=west,parent anchor=east,l sep=5.5mm,s sep={gian}mm,forked edge,fork sep=2.7mm,rounded corners=0pt}},
[,phantom,s sep={gian * 1.6 + 0.6:.2f}mm
{than}]
\end{{forest}}\clearpage""")
    khuon = (DAY / "khuon-mindmap.tex").read_text(encoding="utf-8")
    (tam / "m.tex").write_text(khuon.replace("%NOIDUNG%", "\n".join(ra)), encoding="utf-8")
    subprocess.run(["xelatex", "-interaction=nonstopmode", "m.tex"], cwd=tam, capture_output=True)
    log = (tam / "m.log").read_text(encoding="utf-8", errors="replace")
    loi = re.findall(r"^! .*(?:\n.*){0,4}|^Missing character.*", log, re.M)
    if loi:
        sys.exit(f"{nguon}: lỗi LaTeX:\n" + "\n".join(loi[:4]))
    m = re.search(r"\((\d+) pages?", log)
    vua = m and int(m[1]) == len(trang) and "Overfull \\vbox" not in log
    tran = [float(x) for x in re.findall(r"Overfull \\hbox \(([\d.]+)pt", log)]
    return vua, max(tran, default=0)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("nguon", type=pathlib.Path)
    a.add_argument("--tom-tat", type=pathlib.Path)
    a.add_argument("-o", dest="ra", type=pathlib.Path, required=True)
    a = a.parse_args()
    with tempfile.TemporaryDirectory() as t:
        tam = pathlib.Path(t)
        # chữ to và thưa trước, chật thì thu dần
        for co, gian in [(r"\normalsize", 4.5), (r"\normalsize", 3.4), (r"\normalsize", 2.4), (r"\normalsize", 1.5), (r"\small", 2.2), (r"\small", 1.7), (r"\small", 1.25), (r"\small", 0.8)]:
            vua, tran = ve(a.nguon, co, gian, tam)
            if vua:
                break
        else:
            sys.exit(f"{a.nguon}: quá dài, không vừa trang. Bớt nội dung hoặc chia trang bằng ---")
        if tran > 3:
            print(f"CẢNH BÁO {a.nguon}: có ô tràn ngang {tran}pt")
        mm = tam / "m.pdf"
        if a.tom_tat:
            subprocess.run(["qpdf", "--empty", "--pages", mm, a.tom_tat, "--", a.ra], check=True)
            chu = lambda f, *x: subprocess.run(["pdftotext", *x, f, "-"], capture_output=True, text=True, check=True).stdout
            so = len(doc(a.nguon)[2])
            assert chu(a.ra, "-f", str(so + 1)) == chu(a.tom_tat), "phần tóm tắt bị đổi khi ghép"
        else:
            a.ra.write_bytes(mm.read_bytes())
    print(f"{a.ra}: xong ({co[1:]}, giãn {gian}mm)")


if __name__ == "__main__":
    main()
