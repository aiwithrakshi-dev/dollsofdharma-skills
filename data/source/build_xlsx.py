import re, math, datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule
from openpyxl.utils import get_column_letter

D='/home/claude/work/challenge/data/'
OUT='/home/claude/work/out3/400-Day Sanatan Stories Calendar.xlsx'
HANDLE='@theeternalminute'
PLAYBOOK='https://claude.ai/artifact/KF14LQUAjAzQTnN7dKyj1k'
SERIES=[('mb','Mahabharata','mahabharata','itihasa'),('rm','Ramayana','ramayana','itihasa'),('hs','Hidden stories','hiddenstories','dharma')]
LOOKED_UP={"Did Ganesha really write the Mahabharata?","The real story behind Bhasmasura"}

def blocks(f):
    out=[]
    for b in re.split(r'\n\s*\n',open(f,encoding='utf-8').read().strip()):
        d={}
        for ln in b.split('\n'):
            k,v=ln.split(': ',1); d[k]=v.strip()
        out.append(d)
    return out
def topics(f):
    rows=[]
    for ln in open(f,encoding='utf-8').read().split('\n'):
        if not ln.strip() or ln.startswith('#'): continue
        p=ln.split('|'); rows.append({'T':p[0],'S':p[1],'F':int(p[2]),'N':p[3] if len(p)>3 else ''})
    return rows
def endp(t): return t if t[-1] in '?!.' else t+'.'

data={}
for code,name,tag,fb in SERIES:
    b=blocks(D+f'm1_{code}.txt'); t=topics(D+f'topics_{code}.txt')
    assert len(b)==30 and len(t)==370,(code,len(b),len(t))
    data[code]=b+t

rows=[]
for d in range(1,401):
    for k,(code,name,tag,fb) in enumerate(SERIES):
        e=data[code][d-1]; nxt=data[code][d]['T'] if d<400 else None
        r={'day':d,'series':name,'video':(d-1)*3+k+1,'topic':e['T'],'source':e['S'],'score':int(e['F']),'note':e.get('N','')}
        if 'V' in e:
            cta_s=(f"Tomorrow: {endp(nxt)} Follow so you don't miss it." if nxt else "Follow for what comes next.")
            tags=[]
            for x in e['H'].lower().split()+[tag,'sanatandharma','sanatanstories',fb,'bhakti']:
                if x not in tags: tags.append(x)
            tags=tags[:5]
            cap="\n".join([e['V'],e['C'],f"Source: {endp(e['S'])} {e['N']}",
                 f"Day {d} of 400, {name} series. Tomorrow: {endp(nxt)} Follow {HANDLE} so you don't miss it.",
                 " ".join('#'+x for x in tags)])
            r.update(vh=e['V'],th=e['O'],xh=e['X'],script=e['V']+"\n\n"+e['B']+"\n\n"+cta_s,cta=cta_s,cap=cap,status='Ready',
                     how='Looked up' if (e.get('K') or e['T'] in LOOKED_UP) else 'From the text')
        else:
            r.update(vh='',th='',xh='',script='',cta='',cap='',status='Topic only',how='From memory; check when scripted')
        rows.append(r)
assert len(rows)==1200

AR='Arial'
def F(**k): return Font(name=AR,size=k.pop('size',10),**k)
HDR=PatternFill('solid',fgColor='3B2A1A'); YEL=PatternFill('solid',fgColor='FFFF00')
SFILL={'Mahabharata':PatternFill('solid',fgColor='FBE5D0'),'Ramayana':PatternFill('solid',fgColor='E2EFD9'),'Hidden stories':PatternFill('solid',fgColor='DDE8F6')}
thin=Side(style='thin',color='D9D9D9'); BORDER=Border(left=thin,right=thin,top=thin,bottom=thin)
TOP=Alignment(wrap_text=True,vertical='top')

wb=Workbook()
# ---------------- Start here ----------------
ws=wb.active; ws.title='Start here'
ws.column_dimensions['A'].width=30; ws.column_dimensions['B'].width=24; ws.column_dimensions['C'].width=96
def put(r,a=None,b=None,c=None,bold=False,size=10):
    for col,v in zip('ABC',(a,b,c)):
        if v is not None:
            cell=ws[f'{col}{r}']; cell.value=v; cell.font=F(bold=bold,size=size); cell.alignment=TOP
ws['A1']='400-Day Sanatan Stories Challenge: Content Calendar'; ws['A1'].font=F(bold=True,size=16)
ws['A2']='1,200 videos: 3 a day for 400 days. One row per video on the Calendar sheet, in posting order.'; ws['A2'].font=F()
put(4,'Start date (Day 1)',None,'Change this to the date you post Day 1. Every date on the Calendar sheet follows from it.',bold=False)
ws['A4'].font=F(bold=True); ws['B4']=datetime.date(2026,12,4); ws['B4'].number_format='ddd, d mmm yyyy'; ws['B4'].fill=YEL; ws['B4'].font=F(bold=True,color='0000FF'); ws['B4'].alignment=TOP
put(5,'Last day (Day 400)',None,'Worked out from the start date.'); ws['A5'].font=F(bold=True)
ws['B5']='=B4+399'; ws['B5'].number_format='ddd, d mmm yyyy'; ws['B5'].font=F(); ws['B5'].alignment=TOP
put(6,'Playbook','Open the playbook','The hook system, the 60-second format, fact-checking rules, the daily workflow and posting rules.'); ws['A6'].font=F(bold=True)
ws['B6'].hyperlink=PLAYBOOK; ws['B6'].font=F(color='0563C1',underline='single')
put(7,'Handle in captions',HANDLE,'Captions are plain text. If your handle is different, use Find and Replace (Ctrl+H) on the Calendar sheet.'); ws['A7'].font=F(bold=True)
r=9
def section(title):
    global r
    ws[f'A{r}']=title; ws[f'A{r}'].font=F(bold=True,size=12); r+=1
def line(a,c):
    global r
    put(r,a,None,c); ws[f'A{r}'].font=F(bold=True); r+=1
section('What is ready')
line('Days 1 to 30','90 videos, complete: voice hook, on-screen text hook, visual hook, full script, CTA and Instagram caption with five lowercase hashtags.')
line('Days 31 to 400','1,110 videos with topic, source and fact score. Their scripts are not written yet: ask for "days 31 to 60" to get the next batch.')
r+=1
section('Which cells to edit')
line('Yellow cell','The start date above (B4). It is the only input the formulas depend on.')
line('Posted?','On the Calendar sheet, choose Yes when a video is live. The Progress sheet counts from this column.')
line('Script status','Ready or Topic only. Change it to Ready when a new script is added to a row.')
line('Date column','A formula. Do not type over it; change the start date instead.')
line('Everything else','Plain text. Edit any hook, script or caption freely.')
r+=1
section('Columns on the Calendar sheet')
for a,c in [('Day','1 to 400. Each day has three rows: Mahabharata, Ramayana, Hidden stories.'),
 ('Date','The posting date, from the start date.'),
 ('Series','Mahabharata, Ramayana or Hidden stories. Use the filter arrow to see one series.'),
 ('Video no.','1 to 1,200. Useful for naming files.'),
 ('Topic','The story for that video.'),
 ('Source','The text or tradition the story comes from.'),
 ('Fact score (%)','How well the story is supported by the source named. The scale is below.'),
 ('Fact note','What differs between versions, or what is not in the original text.'),
 ('How checked','Looked up, From the text, or From memory. Explained below.'),
 ('Voice hook','The first line spoken, in the first 3 seconds.'),
 ('On-screen text hook','The big text on screen in the first 2 seconds.'),
 ('Visual hook','The first shot. It should already be moving at frame one.'),
 ('Full script','Hook, story and CTA, ready to record. About 110 to 135 words for 60 seconds.'),
 ('CTA','The last spoken line. It names the next story in the same series.'),
 ('Instagram caption','Five lines, ending in five lowercase hashtags. Copy the cell as it is.'),
 ('Script status','Ready or Topic only.'),('Posted?','Yes when the video is live.')]:
    line(a,c)
r+=1
section('Fact score scale')
for a,c in [('95','The story is in the primary text named in the Source column.'),
 ('85 to 90','In the text, but details differ between versions, or it sits in a section scholars date later (for example the Uttara Kanda).'),
 ('70 to 80','A later Purana, a classical poem or a well-attested tradition.'),
 ('50 to 65','A regional or folk retelling, a temple legend or a saint\'s life story.'),
 ('30 to 45','A popular belief with no text behind it that I could name.')]:
    line(a,c)
line('What the score means','It rates the source, not history: it says how firmly the story sits in the text, not whether the events happened. A low score does not mean skip the story. It means say "a later telling" or "a story people tell" in the video, as the low-scored scripts in days 1 to 30 do.')
r+=1
section('How the scores were checked')
line('Looked up','A disputed detail in this row was checked against a source online while the calendar was built.')
line('From the text','Scored from my knowledge of the text named. Not re-checked online.')
line('From memory; check when scripted','Days 31 to 400. The source and score come from memory and will be checked when the script for that row is written. Treat them as a guide until then.')
for rr in range(4,r): ws.row_dimensions[rr].height=None
for rr in range(10,r):
    v=ws[f'C{rr}'].value
    if v: ws.row_dimensions[rr].height=max(15,13.5*math.ceil(len(v)/100)+3)
ws.sheet_view.showGridLines=False

# ---------------- Calendar ----------------
cs=wb.create_sheet('Calendar')
heads=['Day','Date','Series','Video no.','Topic','Source','Fact score (%)','Fact note','How checked','Voice hook (first 3 seconds)','On-screen text hook','Visual hook (first shot)','Full script (hook + story + CTA)','CTA (last line)','Instagram caption (with hashtags)','Script status','Posted?']
widths=[6,17,15,9,38,30,9,40,22,40,24,40,72,36,62,13,10]
for i,(h,w) in enumerate(zip(heads,widths),1):
    c=cs.cell(row=1,column=i,value=h); c.font=F(bold=True,color='FFFFFF'); c.fill=HDR; c.alignment=Alignment(wrap_text=True,vertical='center'); c.border=BORDER
    cs.column_dimensions[get_column_letter(i)].width=w
cs.row_dimensions[1].height=32
def nlines(text,w):
    if not text: return 1
    cpl=max(1,int(w*1.05))
    return sum(max(1,math.ceil(len(p)/cpl)) for p in str(text).split('\n'))
for i,r_ in enumerate(rows,2):
    vals=[r_['day'],f"='Start here'!$B$4+A{i}-1",r_['series'],r_['video'],r_['topic'],r_['source'],r_['score'],r_['note'],r_['how'],r_['vh'],r_['th'],r_['xh'],r_['script'],r_['cta'],r_['cap'],r_['status'],'No']
    for j,v in enumerate(vals,1):
        c=cs.cell(row=i,column=j,value=(v if v!='' else None)); c.font=F(); c.alignment=TOP; c.border=BORDER
    cs.cell(row=i,column=2).number_format='ddd, d mmm yyyy'
    cs.cell(row=i,column=3).fill=SFILL[r_['series']]
    cs.cell(row=i,column=5).font=F(bold=True)
    ml=max(nlines(v,w) for v,w in zip(vals,widths) if not str(v).startswith('='))
    cs.row_dimensions[i].height=min(409,max(16,13.2*ml+4))
last=len(rows)+1
cs.freeze_panes='F2'; cs.auto_filter.ref=f'A1:Q{last}'
dv1=DataValidation(type='list',formula1='"Ready,Topic only"',allow_blank=False); dv2=DataValidation(type='list',formula1='"Yes,No"',allow_blank=False)
cs.add_data_validation(dv1); cs.add_data_validation(dv2); dv1.add(f'P2:P{last}'); dv2.add(f'Q2:Q{last}')
G=f'G2:G{last}'
cs.conditional_formatting.add(G,CellIsRule(operator='greaterThanOrEqual',formula=['85'],fill=PatternFill('solid',bgColor='C6EFCE')))
cs.conditional_formatting.add(G,CellIsRule(operator='between',formula=['60','84'],fill=PatternFill('solid',bgColor='FFEB9C')))
cs.conditional_formatting.add(G,CellIsRule(operator='lessThan',formula=['60'],fill=PatternFill('solid',bgColor='F8CBAD')))

# ---------------- Progress ----------------
ps=wb.create_sheet('Progress')
ps['A1']='Progress'; ps['A1'].font=F(bold=True,size=16)
ps['A2']='Counts update when you set Posted? or Script status on the Calendar sheet.'; ps['A2'].font=F()
ph=['Series','Videos','Scripts ready','Topic only','Posted','Posted %','Average fact score','Score 85 or higher','Score below 60']
for i,h in enumerate(ph,1):
    c=ps.cell(row=4,column=i,value=h); c.font=F(bold=True,color='FFFFFF'); c.fill=HDR; c.alignment=Alignment(wrap_text=True,vertical='center'); c.border=BORDER
ps.row_dimensions[4].height=30
C=f"Calendar!$C$2:$C${last}"; P=f"Calendar!$P$2:$P${last}"; Q=f"Calendar!$Q$2:$Q${last}"; GG=f"Calendar!$G$2:$G${last}"
for k,(code,name,tag,fb) in enumerate(SERIES):
    rr=5+k
    vals=[name,f'=COUNTIF({C},A{rr})',f'=COUNTIFS({C},A{rr},{P},"Ready")',f'=COUNTIFS({C},A{rr},{P},"Topic only")',f'=COUNTIFS({C},A{rr},{Q},"Yes")',
          f'=IF(B{rr}=0,0,E{rr}/B{rr})',f'=AVERAGEIFS({GG},{C},A{rr})',f'=COUNTIFS({C},A{rr},{GG},">=85")',f'=COUNTIFS({C},A{rr},{GG},"<60")']
    for j,v in enumerate(vals,1):
        c=ps.cell(row=rr,column=j,value=v); c.font=F(); c.border=BORDER
    ps.cell(row=rr,column=1).fill=SFILL[name]; ps.cell(row=rr,column=6).number_format='0%'; ps.cell(row=rr,column=7).number_format='0.0'
tr=8
tv=['All series','=SUM(B5:B7)','=SUM(C5:C7)','=SUM(D5:D7)','=SUM(E5:E7)','=IF(B8=0,0,E8/B8)',f'=AVERAGE({GG})','=SUM(H5:H7)','=SUM(I5:I7)']
for j,v in enumerate(tv,1):
    c=ps.cell(row=tr,column=j,value=v); c.font=F(bold=True); c.border=BORDER
ps.cell(row=tr,column=6).number_format='0%'; ps.cell(row=tr,column=7).number_format='0.0'
ps['A11']='Fact scores by band (all 1,200 videos)'; ps['A11'].font=F(bold=True,size=12)
def bandrow(rr,a_,b_,g_,h_,bold=False,head=False):
    for col,v in ((1,a_),(2,b_),(7,g_),(8,h_)):
        c=ps.cell(row=rr,column=col,value=(v or None)); c.border=BORDER
        c.font=F(bold=True,color='FFFFFF') if head else F(bold=bold)
        if head: c.fill=HDR
    for col in range(3,7):
        c=ps.cell(row=rr,column=col); c.border=BORDER
        if head: c.fill=HDR
    ps.merge_cells(start_row=rr,start_column=2,end_row=rr,end_column=6)
    ps.cell(row=rr,column=8).number_format='0%'
bandrow(12,'Band','What it means','Videos','Share',head=True)
bands=[('90 to 100','In the primary text',f'=COUNTIF({GG},">=90")'),
       ('80 to 89','In the text, details vary between versions',f'=COUNTIFS({GG},">=80",{GG},"<90")'),
       ('60 to 79','Later Purana, classical poem or well-attested tradition',f'=COUNTIFS({GG},">=60",{GG},"<80")'),
       ('40 to 59','Regional or folk retelling',f'=COUNTIFS({GG},">=40",{GG},"<60")'),
       ('Below 40','Popular belief with no text named',f'=COUNTIF({GG},"<40")')]
for k,(a_,b_,f_) in enumerate(bands):
    rr=13+k; bandrow(rr,a_,b_,f_,f'=IF($B$8=0,0,G{rr}/$B$8)')
bandrow(18,'Total','','=SUM(G13:G17)','=SUM(H13:H17)',bold=True)
for col,w in zip('ABCDEFGHI',[22,12,14,12,10,11,13,13,12]): ps.column_dimensions[col].width=w
ps.sheet_view.showGridLines=False
wb.active=0
import os; os.makedirs(os.path.dirname(OUT),exist_ok=True)
wb.save(OUT); print('saved',OUT)
