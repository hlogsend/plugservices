import os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION, XL_LABEL_POSITION
from pptx.oxml.ns import qn
from PIL import Image
from lxml import etree
IMG='/tmp/claude-0/-home-user-plugservices/468b4af8-a372-5d5a-93ae-a0f1968f25b8/scratchpad/px/'
IV=RGBColor(0xF7,0xF3,0xEC); CH=RGBColor(0x1F,0x24,0x21); FO=RGBColor(0x2F,0x4F,0x3E); GO=RGBColor(0xB0,0x8D,0x57)
GR=RGBColor(0x6B,0x6B,0x66); LG=RGBColor(0xE6,0xDF,0xD3); WH=RGBColor(0xFF,0xFF,0xFF); RD=RGBColor(0x9E,0x3B,0x2F); SAND=RGBColor(0xD9,0xC9,0xAE)
SERIF='Georgia'; SANS='Calibri'
prs=Presentation(); prs.slide_width=Inches(13.333); prs.slide_height=Inches(7.5)
BL=prs.slide_layouts[6]
CREDITS={
 'skyline_kensington.jpg':'« Calgary Skyline from North near Kensington », Ash-M-Bishop, CC0, Wikimedia Commons',
 'mature.jpg':'« Mature Neighbourhood », Michael from Calgary, CC BY 2.0, Wikimedia Commons',
 'skyline_hahn.jpg':'« Calgary, Canada April 2022 – Skyline 2 », Sharon Hahn Darlin, CC BY 2.0, Wikimedia Commons',
 'monterey.jpg':'« Calgary – Monterey Park », Benefactor123, CC BY 3.0, Wikimedia Commons',
 'downtown.jpg':'« Downtown Calgary », Daniel (Glasgow), CC BY 2.0, Wikimedia Commons',
 'peace_bridge.jpg':'« The Peace Bridge, downtown Calgary », CC BY 2.0, Wikimedia Commons',
 'skyline_nw.jpg':'« Calgary skyline from the northwest », Ethan Sahagun, CC BY 4.0, Wikimedia Commons',
 'bow_river.jpg':'« Bow River Calgary », Bernard Spragg, CC0, Wikimedia Commons',
 'skyline_river.jpg':'« Calgary Skyline from the river », Mule hollandaise, CC BY 4.0, Wikimedia Commons',
 'trip_downtown.jpg':'« A trip downtown Calgary », CC BY 2.0, Wikimedia Commons',
}
USED=[]; MISSING=[]
import json as _j
if os.path.exists(IMG+'credits.json'): CREDITS=_j.load(open(IMG+'credits.json'))
def ok(fn):
    p=IMG+fn
    try: Image.open(p).verify(); return True
    except Exception: return False
def rect(s,x,y,w,h,fill,line=None,shape=MSO_SHAPE.RECTANGLE,alpha=None):
    sh=s.shapes.add_shape(shape,x,y,w,h); sh.fill.solid(); sh.fill.fore_color.rgb=fill
    if line is None: sh.line.fill.background()
    else: sh.line.color.rgb=line; sh.line.width=Pt(1)
    sh.shadow.inherit=False
    if alpha is not None:
        sf=sh.fill._xPr.find(qn('a:solidFill'))[0]; a=etree.SubElement(sf,qn('a:alpha')); a.set('val',str(int(alpha*1000)))
    return sh
def txt(s,x,y,w,h,text,size=14,color=CH,bold=False,font=SANS,align=PP_ALIGN.LEFT,anchor=MSO_ANCHOR.TOP,italic=False,spacing=None):
    tb=s.shapes.add_textbox(x,y,w,h); tf=tb.text_frame; tf.word_wrap=True; tf.vertical_anchor=anchor
    tf.margin_left=tf.margin_right=Emu(0); tf.margin_top=tf.margin_bottom=Emu(0)
    paras=text if isinstance(text,list) else [text]
    for i,p in enumerate(paras):
        para=tf.paragraphs[0] if i==0 else tf.add_paragraph()
        if isinstance(p,tuple): t,kw=p
        else: t,kw=p,{}
        r=para.add_run(); r.text=t; f=r.font
        f.size=Pt(kw.get('size',size)); f.bold=kw.get('bold',bold); f.color.rgb=kw.get('color',color); f.name=kw.get('font',font); f.italic=kw.get('italic',italic)
        para.alignment=kw.get('align',align)
        if spacing: para.space_after=Pt(spacing)
    return tb
def photo(s,fn,x,y,w,h,label=None,desc=''):
    if ok(fn):
        im=Image.open(IMG+fn); iw,ih=im.size; tr=w/h; ir=iw/ih
        pic=s.shapes.add_picture(IMG+fn,x,y,w,h)
        if ir>tr: c=(1-tr/ir)/2; pic.crop_left=c; pic.crop_right=c
        else: c=(1-ir/tr)/2; pic.crop_top=c; pic.crop_bottom=c
        if fn not in USED: USED.append(fn)
    else:
        rect(s,x,y,w,h,RGBColor(0x3A,0x40,0x3B))
        if w>Inches(10): txt(s,x+w-Inches(4.2),y+Inches(.3),Inches(3.8),Inches(.6),[('PHOTO À INSÉRER',{'bold':True,'size':11,'color':SAND,'align':PP_ALIGN.RIGHT}),(desc,{'size':10,'color':LG,'align':PP_ALIGN.RIGHT})])
        else: txt(s,x+Inches(.3),y+h/2-Inches(.4),w-Inches(.6),Inches(.8),[('PHOTO À INSÉRER',{'bold':True,'size':12,'color':SAND}),(desc,{'size':11,'color':LG})],align=PP_ALIGN.CENTER)
        MISSING.append((len(prs.slides),fn,desc))
    if label:
        txt(s,x+Inches(.15),y+h-Inches(.32),w-Inches(.3),Inches(.25),label,size=9,color=WH,italic=True)
def base(title=None,kicker=None,dark=False,num=True,src=None):
    s=prs.slides.add_slide(BL); bg=s.background.fill; bg.solid(); bg.fore_color.rgb=CH if dark else IV
    if title:
        if kicker: txt(s,Inches(.6),Inches(.32),Inches(9),Inches(.3),kicker.upper(),size=11,color=GO,bold=True)
        txt(s,Inches(.6),Inches(.64),Inches(12.1),Inches(.8),title,size=28,color=WH if dark else CH,font=SERIF)
        ln=s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT,Inches(.6),Inches(1.42),Inches(1.6),Inches(1.42)); ln.line.color.rgb=GO; ln.line.width=Pt(2)
    if num:
        n=len(prs.slides)
        txt(s,Inches(.6),Inches(7.08),Inches(9.5),Inches(.25),(src+'  ·  ' if src else '')+'Document de discussion — aucun rendement garanti',size=8,color=GR if not dark else LG)
        txt(s,Inches(11.2),Inches(7.08),Inches(1.55),Inches(.25),f'MARRAKECH LIVING FUND I  ·  {n}',size=8,color=GO,align=PP_ALIGN.RIGHT,bold=True)
    return s
def notes(s,t): s.notes_slide.notes_text_frame.text=t
def kpi(s,x,y,w,big,small,color=FO,bigsize=34,dark=False):
    txt(s,x,y,w,Inches(.65),big,size=bigsize,color=GO if dark else color,font=SERIF)
    txt(s,x,y+Inches(.68),w,Inches(.6),small,size=12,color=LG if dark else GR)
def table(s,x,y,w,rows,colw,rowh=0.34,size=11,header=True,hl_rows=(),first_bold=False):
    nr,nc=len(rows),len(rows[0])
    gt=s.shapes.add_table(nr,nc,x,y,w,Inches(rowh*nr)); t=gt.table
    tblPr=gt._element.graphic.graphicData.tbl.tblPr
    sid=tblPr.find(qn('a:tableStyleId'))
    if sid is not None: sid.text='{5940675A-B579-460E-94D1-54222C63F5DA}'  # no style, table grid
    for j,cw in enumerate(colw): t.columns[j].width=Inches(cw)
    for i,row in enumerate(rows):
        t.rows[i].height=Inches(rowh)
        for j,v in enumerate(row):
            c=t.cell(i,j); c.text=''; c.margin_left=c.margin_right=Inches(.08); c.margin_top=c.margin_bottom=Inches(.03)
            c.vertical_anchor=MSO_ANCHOR.MIDDLE
            p=c.text_frame.paragraphs[0]; r=p.add_run(); r.text=str(v); f=r.font; f.size=Pt(size); f.name=SANS
            c.fill.solid()
            if header and i==0: c.fill.fore_color.rgb=FO; f.color.rgb=WH; f.bold=True
            elif i in hl_rows: c.fill.fore_color.rgb=SAND; f.bold=True; f.color.rgb=CH
            else: c.fill.fore_color.rgb=WH if i%2 else RGBColor(0xFB,0xF9,0xF5); f.color.rgb=CH
            if first_bold and j==0 and not (header and i==0): f.bold=True
            if j>0: p.alignment=PP_ALIGN.RIGHT if isinstance(v,str) and (v[:1].isdigit() or v[:1] in '-+–−') else PP_ALIGN.LEFT
    return t
def style_chart(ch,legend=True,size=11):
    ch.font.size=Pt(size); ch.font.name=SANS; ch.font.color.rgb=CH
    ch.has_legend=legend
    if legend: ch.legend.position=XL_LEGEND_POSITION.BOTTOM; ch.legend.include_in_layout=False; ch.legend.font.size=Pt(size)
def money(v): return f"{v:,.0f} $".replace(',',' ')

