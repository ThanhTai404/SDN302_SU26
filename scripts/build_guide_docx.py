from pathlib import Path
import re

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "Huong_Dan_Assignment_4.md"
OUTPUT = ROOT / "Huong_Dan_Assignment_4.docx"

NAVY = RGBColor(16, 33, 59)
BLUE = RGBColor(47, 111, 237)
DARK_BLUE = RGBColor(31, 77, 120)
MUTED = RGBColor(102, 112, 133)
WHITE = RGBColor(255, 255, 255)


def set_font(run, name="Calibri", size=11, color=NAVY, bold=None, italic=None):
    run.font.name = name
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), name)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), name)
    run.font.size = Pt(size)
    run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def set_cell_fill(cell, color):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), color)


def set_cell_margins(cell, top=80, start=120, bottom=80, end=120):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for edge, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{edge}"))
        if node is None:
            node = OxmlElement(f"w:{edge}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_table_geometry(table, widths):
    total = sum(widths)
    table.autofit = False
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    tbl_pr = table._tbl.tblPr

    tbl_w = tbl_pr.first_child_found_in("w:tblW")
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(total))
    tbl_w.set(qn("w:type"), "dxa")

    tbl_ind = tbl_pr.first_child_found_in("w:tblInd")
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), "120")
    tbl_ind.set(qn("w:type"), "dxa")

    grid = table._tbl.tblGrid
    for child in list(grid):
        grid.remove(child)
    for width in widths:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)

    for row in table.rows:
        for index, cell in enumerate(row.cells):
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.first_child_found_in("w:tcW")
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:w"), str(widths[index]))
            tc_w.set(qn("w:type"), "dxa")
            set_cell_margins(cell)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def mark_header_row(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = tr_pr.find(qn("w:tblHeader"))
    if tbl_header is None:
        tbl_header = OxmlElement("w:tblHeader")
        tr_pr.append(tbl_header)
    tbl_header.set(qn("w:val"), "true")


def shade_paragraph(paragraph, color):
    p_pr = paragraph._p.get_or_add_pPr()
    shd = p_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        p_pr.append(shd)
    shd.set(qn("w:fill"), color)


def add_page_field(paragraph):
    run = paragraph.add_run("Page ")
    set_font(run, size=9, color=MUTED)
    fld_char_1 = OxmlElement("w:fldChar")
    fld_char_1.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = "PAGE"
    fld_char_2 = OxmlElement("w:fldChar")
    fld_char_2.set(qn("w:fldCharType"), "end")
    run._r.append(fld_char_1)
    run._r.append(instr)
    run._r.append(fld_char_2)


def configure_document(doc):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.right_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(11)
    normal.font.color.rgb = NAVY
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.25

    for style_name, size, color, before, after in (
        ("Heading 1", 16, BLUE, 18, 10),
        ("Heading 2", 13, BLUE, 14, 7),
        ("Heading 3", 12, DARK_BLUE, 10, 5),
    ):
        style = doc.styles[style_name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = color
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    for style_name in ("List Bullet", "List Number"):
        style = doc.styles[style_name]
        style.font.name = "Calibri"
        style.font.size = Pt(11)
        style.paragraph_format.left_indent = Inches(0.375)
        style.paragraph_format.first_line_indent = Inches(-0.188)
        style.paragraph_format.space_after = Pt(4)
        style.paragraph_format.line_spacing = 1.25

    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.LEFT
    header_run = header.add_run("SDN302 | Assignment 4 - Full-stack SimpleQuiz")
    set_font(header_run, size=9, color=MUTED, bold=True)

    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    add_page_field(footer)


def add_cover(doc):
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(95)

    kicker = doc.add_paragraph()
    kicker.alignment = WD_ALIGN_PARAGRAPH.CENTER
    kicker.paragraph_format.space_after = Pt(14)
    set_font(kicker.add_run("SDN302 - FULL-STACK APPLICATION"), size=10, color=BLUE, bold=True)

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title.paragraph_format.space_after = Pt(10)
    set_font(title.add_run("Hướng dẫn Assignment 4"), size=30, color=NAVY, bold=True)

    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle.paragraph_format.space_after = Pt(24)
    set_font(
        subtitle.add_run("Express, MongoDB, React, Redux và Bootstrap 5"),
        size=15,
        color=DARK_BLUE,
    )

    lead = doc.add_paragraph()
    lead.alignment = WD_ALIGN_PARAGRAPH.CENTER
    lead.paragraph_format.space_after = Pt(80)
    set_font(
        lead.add_run(
            "Tài liệu cài đặt, vận hành, kiểm thử và đối chiếu yêu cầu chấm điểm"
        ),
        size=11,
        color=MUTED,
        italic=True,
    )

    values = [
        ("Project", "SimpleQuiz Assignment 4"),
        ("Cấu trúc", "Assignment 4/server + Assignment 4/client"),
        ("Tài khoản demo", "admin / admin123 | student / student123"),
    ]
    for label, value in values:
        paragraph = doc.add_paragraph()
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        paragraph.paragraph_format.space_after = Pt(4)
        set_font(paragraph.add_run(f"{label}: "), size=10, color=DARK_BLUE, bold=True)
        set_font(paragraph.add_run(value), size=10, color=NAVY)

    doc.add_page_break()


def add_contents(doc):
    doc.add_heading("Nội dung chính", level=1)
    sections = [
        "Quan hệ giữa Assignment 1-4",
        "Cài đặt và cấu hình môi trường",
        "Chạy ứng dụng và dữ liệu demo",
        "Luồng student và admin",
        "Redux, routing và REST API",
        "Kiểm thử, checklist và xử lý lỗi",
    ]
    for item in sections:
        paragraph = doc.add_paragraph(style="List Bullet")
        paragraph.add_run(item)
    note = doc.add_paragraph()
    note.paragraph_format.space_before = Pt(10)
    note.paragraph_format.space_after = Pt(14)
    set_font(
        note.add_run(
            "Kết luận: Assignment 4 có liên quan trực tiếp tới Assignment 1, 2 và 3; "
            "đây là bài tổng hợp backend, authentication và frontend React."
        ),
        size=11,
        color=DARK_BLUE,
        bold=True,
    )


def parse_inline(paragraph, text):
    parts = re.split(r"(`[^`]+`|\*\*[^*]+\*\*)", text)
    for part in parts:
        if not part:
            continue
        if part.startswith("`") and part.endswith("`"):
            run = paragraph.add_run(part[1:-1])
            set_font(run, name="Consolas", size=9.5, color=DARK_BLUE)
        elif part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            set_font(run, bold=True)
        else:
            paragraph.add_run(part)


def add_code_block(doc, lines):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Inches(0.08)
    paragraph.paragraph_format.right_indent = Inches(0.08)
    paragraph.paragraph_format.space_before = Pt(4)
    paragraph.paragraph_format.space_after = Pt(8)
    paragraph.paragraph_format.line_spacing = 1.05
    shade_paragraph(paragraph, "F2F4F7")
    run = paragraph.add_run("\n".join(lines))
    set_font(run, name="Consolas", size=8.5, color=NAVY)


def add_markdown_table(doc, rows):
    columns = max(len(row) for row in rows)
    if columns == 2:
        widths = [2700, 6660]
    elif columns == 3:
        widths = [1800, 3600, 3960]
    elif columns == 4:
        widths = [1300, 2600, 1900, 3560]
    else:
        base = 9360 // columns
        widths = [base] * columns
        widths[-1] += 9360 - sum(widths)

    table = doc.add_table(rows=len(rows), cols=columns)
    for row_index, values in enumerate(rows):
        for column_index in range(columns):
            value = values[column_index] if column_index < len(values) else ""
            cell = table.cell(row_index, column_index)
            if row_index == 0:
                set_cell_fill(cell, "E8EEF5")
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_after = Pt(0)
            run = paragraph.add_run(value)
            set_font(
                run,
                size=9,
                color=DARK_BLUE if row_index == 0 else NAVY,
                bold=row_index == 0,
            )
    set_table_geometry(table, widths)
    mark_header_row(table.rows[0])
    doc.add_paragraph().paragraph_format.space_after = Pt(0)


def markdown_to_doc(doc, text):
    lines = text.splitlines()
    index = 1
    in_code = False
    code_lines = []

    while index < len(lines):
        line = lines[index].rstrip()

        if line.startswith("```"):
            if in_code:
                add_code_block(doc, code_lines)
                code_lines = []
                in_code = False
            else:
                in_code = True
            index += 1
            continue

        if in_code:
            code_lines.append(line)
            index += 1
            continue

        if line.startswith("|") and index + 1 < len(lines) and lines[index + 1].startswith("|---"):
            rows = []
            rows.append([cell.strip() for cell in line.strip("|").split("|")])
            index += 2
            while index < len(lines) and lines[index].startswith("|"):
                rows.append([cell.strip() for cell in lines[index].strip("|").split("|")])
                index += 1
            add_markdown_table(doc, rows)
            continue

        if line.startswith("## "):
            doc.add_heading(line[3:], level=1)
        elif line.startswith("### "):
            doc.add_heading(line[4:], level=2)
        elif line.startswith("#### "):
            doc.add_heading(line[5:], level=3)
        elif re.match(r"^\d+\.\s+", line):
            paragraph = doc.add_paragraph(style="List Number")
            parse_inline(paragraph, re.sub(r"^\d+\.\s+", "", line))
        elif line.startswith("- ["):
            checked = line.startswith("- [x]")
            paragraph = doc.add_paragraph(style="List Bullet")
            parse_inline(paragraph, ("☑ " if checked else "☐ ") + line[6:])
        elif line.startswith("- "):
            paragraph = doc.add_paragraph(style="List Bullet")
            parse_inline(paragraph, line[2:])
        elif line:
            paragraph = doc.add_paragraph()
            parse_inline(paragraph, line)

        index += 1


def build():
    document = Document()
    configure_document(document)
    add_cover(document)
    add_contents(document)
    markdown_to_doc(document, SOURCE.read_text(encoding="utf-8"))

    for paragraph in document.paragraphs:
        if paragraph.style.name.startswith("Heading"):
            paragraph.paragraph_format.keep_with_next = True

    document.core_properties.title = "Hướng dẫn Assignment 4 - Full-stack SimpleQuiz"
    document.core_properties.subject = "SDN302 Assignment 4 implementation guide"
    document.core_properties.author = "SDN302"
    document.core_properties.keywords = "Node.js, Express, MongoDB, React, Redux, Bootstrap"
    document.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    build()
