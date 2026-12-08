# generator for storyboard v2 (cut-paper, four inks)
BLK='#1B1714'; PAP='#EFE4C9'; RED='#D23A22'; MUS='#E2A52A'; BLU=MUS
PAPs='#CDBF9D'; MUSs='#B4821B'; REDs='#A22A16'
F="font-family=\"'Archivo Black',Impact,sans-serif\""
def svg(label, body):
    return f'<svg viewBox="0 0 160 90" role="img" aria-label="{label}" style="display:block;width:100%;height:auto">{body}</svg>'
def use(sym,x,y,w,h,c,extra=''):
    return f'<use href="#{sym}" x="{x}" y="{y}" width="{w}" height="{h}" color="{c}" {extra}/>'
def T(s,x,y,size,fill,anchor='start',extra=''):
    return f'<text x="{x}" y="{y}" {F} font-size="{size}" fill="{fill}" text-anchor="{anchor}" {extra}>{s}</text>'
def bg(c): return f'<rect width="160" height="90" fill="{c}"/>'

frames=[]
def scarf(x,y,w,h,kind='walk'):
    nx,ny=(x+w*.5,y+h*.23) if kind=='walk' else ((x+w*.58,y+h*.25) if kind=='run' else (x+w*.68,y+h*.42))
    return f'<rect x="{nx-w*.24:.1f}" y="{ny-h*.02:.1f}" width="{w*.48:.1f}" height="{h*.06:.1f}" fill="{RED}"/><polygon points="{nx-w*.24:.1f},{ny:.1f} {nx-w*.55:.1f},{ny+h*.1:.1f} {nx-w*.3:.1f},{ny+h*.11:.1f}" fill="{RED}"/>'
def hero(sym,x,y,w,h,c=None,sc=True):
    return use(sym,x,y,w,h,c or BLK)+(scarf(x,y,w,h,sym) if sc else '')
# 1 rooftops : ground mustard, props shadow-mustard
b=bg(MUS)+f'<circle cx="132" cy="18" r="9" fill="{PAP}"/>'
for (x,y,w,h,txt) in [(0,48,30,42,'STARRING'),(34,30,26,60,'DIRECTED BY'),(64,52,28,38,'MUSIC BY'),(96,36,30,54,'PRODUCED BY'),(130,56,30,34,'WITH')]:
    b+=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{MUSs}"/>'
    b+=T(txt,0,0,7,PAP,'start',f'transform="translate({x+w/2+2.5},{88}) rotate(-90)"')
b+=hero('run',64,31,12,20)+f'<path d="M48 38H61M46 43H59" stroke="{BLK}" stroke-width="1" fill="none"/>'
frames.append(svg('ดาดฟ้าพื้นมัสตาร์ด ตึกสีมัสตาร์ดเข้มเป็นเครดิตแนวตั้ง เงาชายผ้าพันคอแดงกระโดดข้ามตึก',b))
# 2 security : ground cream, props shadow-cream, lasers red
b=bg(PAP)+f'<polygon points="122,0 86,90 112,90" fill="{PAPs}"/><rect x="4" y="0" width="12" height="90" fill="{PAPs}"/><rect x="144" y="0" width="12" height="90" fill="{PAPs}"/>'
for y in (16,30,44,58):
    b+=T('DIRECTED BY · DIRECTED BY',0,y,9,RED,'start','textLength="160" lengthAdjust="spacingAndGlyphs"')
b+=f'<rect y="76" width="160" height="14" fill="{PAPs}"/>'+hero('crouch',56,62,28,17,None,True)
frames.append(svg('ห้องรักษาความปลอดภัยพื้นครีม แถวตัวอักษรสีแดงเป็นคานเลเซอร์ ชายก้มหลบใต้คาน',b))
# 3 gallery : ground cream, frames shadow-cream, diamond mustard
b=bg(PAP)+f'<rect y="70" width="160" height="20" fill="{PAPs}"/>'
for i,txt in enumerate(['STARRING','AND','WITH']):
    x=4+i*40
    b+=f'<rect x="{x}" y="12" width="32" height="44" fill="{PAPs}"/>'+T(txt,x+16,36,5.5,BLK,'middle')
b+=f'<rect x="124" y="12" width="32" height="44" fill="{PAPs}"/><polygon points="140,20 150,30 140,50 130,30" fill="{MUS}"/>'
b+=hero('walk',66,42,14,28)
frames.append(svg('ผนังหอศิลป์พื้นครีม กรอบรูปคือเครดิต กรอบสุดท้ายมีเพชรสีมัสตาร์ด ชายผ้าพันคอแดงเดินผ่าน',b))
# 4 lasers : danger ground red, props shadow-red, lasers cream
b=bg(RED)+f'<rect x="0" y="0" width="14" height="90" fill="{REDs}"/><rect x="146" y="0" width="14" height="90" fill="{REDs}"/><rect y="76" width="160" height="14" fill="{REDs}"/>'
for y in (26,42,58):
    b+=T('NO ALARM · NO FORCED ENTRY · NO ALARM',-20,y,7,PAP,'start',f'textLength="200" lengthAdjust="spacingAndGlyphs" transform="rotate(-14 80 45)"')
b+=hero('crouch',52,50,34,20,None,False)+f'<path d="M30 64Q50 30 76 40" stroke="{BLK}" stroke-width=".8" stroke-dasharray="2 2" fill="none"/>'
frames.append(svg('ทางเดินเลเซอร์พื้นแดงเป็นฉากอันตราย บรรทัดเครดิตสีครีมเป็นเลเซอร์ ชายสีดำตีลังกาหลบ',b))
# 5 lift : ground cream, wall panel shadow-cream, diamond mustard
b=bg(PAP)+f'<rect x="8" y="6" width="84" height="78" fill="{PAPs}"/><rect x="20" y="12" width="60" height="64" fill="{PAP}" stroke="{BLK}" stroke-width="3"/>'
b+=f'<path d="M104 56V44" stroke="{BLK}" stroke-width=".8" stroke-dasharray="2 2"/><polygon points="104,8 116,20 104,40 92,20" fill="{MUS}"/>'
b+=f'<path d="M162 76L116 36" stroke="{BLK}" stroke-width="6" stroke-linecap="round"/><circle cx="112" cy="33" r="4.5" fill="{BLK}"/><rect x="132" y="62" width="14" height="5" fill="{RED}" transform="rotate(-40 136 64)"/>'
frames.append(svg('กรอบรูปว่างเปล่า มือสีดำมีผ้าพันข้อมือแดงยื่นมายกเพชรสีมัสตาร์ดออก',b))
# 6 card : ground mustard
b=bg(MUS)+f'<g transform="rotate(18 100 45)"><rect x="72" y="8" width="58" height="74" rx="3" fill="{PAP}"/>{use("bishop",86,20,30,45,BLK)}</g>'
b+=f'<path d="M20 28H58M8 42H52M24 56H60" stroke="{BLK}" stroke-width="1" fill="none"/>'+hero('walk',4,38,14,28)+f'<path d="M14 50L36 44" stroke="{BLK}" stroke-width="2.8" stroke-linecap="round"/>'
frames.append(svg('ชายดีดไพ่บิชอปเข้ากล้อง ไพ่หมุนบนพื้นมัสตาร์ด',b))
# 7 doors : ground mustard, doors shadow-mustard
b=bg(MUS)
for i,txt in enumerate(['COSTUMES BY','MAKE-UP BY','HAIR BY','WARDROBE BY']):
    x=6+i*40
    b+=f'<rect x="{x}" y="10" width="30" height="68" fill="{MUSs}"/>'+T(txt,0,0,6,PAP,'start',f'transform="translate({x+18},74) rotate(-90)"')
b+=f'<ellipse cx="61" cy="42" rx="5.5" ry="6.5" fill="{BLK}"/>'
for i in range(4): b+=hero('walk',14+i*40,36,14,28)
b+=f'<ellipse cx="21" cy="38.5" rx="7" ry="1.4" fill="{BLK}"/><rect x="17.5" y="34" width="7" height="4.5" fill="{BLK}"/>'
b+=f'<circle cx="99.6" cy="40" r="1.3" fill="none" stroke="{PAP}" stroke-width=".6"/><circle cx="102.6" cy="40" r="1.3" fill="none" stroke="{PAP}" stroke-width=".6"/>'
b+=f'<path d="M137 38Q141 33 145 38Z" fill="{BLK}"/><rect x="136" y="37.5" width="10" height="1.6" fill="{BLK}"/>'
frames.append(svg('ประตูสี่บานสีมัสตาร์ดเข้มเป็นเครดิต ชายเดินผ่านแต่ละบานแล้วเปลี่ยนหมวก วิกผม แว่น หมวกยาม',b))
# 8 reveal : ground cream, cabinets shadow-cream
b=bg(PAP)
for y in (6,20,34):
    b+=f'<rect x="0" y="{y}" width="160" height="11" fill="{PAPs}"/>'+T('EDITED BY · ART BY · EDITED BY',0,y+8.5,8,BLK,'start','textLength="160" lengthAdjust="spacingAndGlyphs"')
b+=f'<rect y="82" width="160" height="8" fill="{PAPs}"/>'
b+=f'<g transform="rotate(9 43 66)">{use("walk",36,54,14,28,BLK)}</g>'
b+=f'<circle cx="41.5" cy="57.5" r="1.2" fill="none" stroke="{PAP}" stroke-width=".6"/><circle cx="44.5" cy="57.5" r="1.2" fill="none" stroke="{PAP}" stroke-width=".6"/>'
b+=f'<path d="M66 56H88M82 51L88 56L82 61" stroke="{BLK}" stroke-width="2" fill="none"/>'+hero('walk',116,32,20,50)
frames.append(svg('ซ้ายชายก้มไหล่ใส่แว่นไม่มีผ้าพันคอ ขวาตัวจริงยืนตรงสูงมีผ้าพันคอแดง บนพื้นครีม',b))
# 9 guards : ground mustard, 13th red = danger
b=bg(MUS)+f'<rect y="78" width="160" height="12" fill="{MUSs}"/>'
for i in range(12): b+=use('guard',6+i*9.2,26,7,15,BLK)
b+=use('guard',126,22,11,22,RED)+T('?',148,40,18,BLK,'middle')+hero('walk',60,44,18,34)
frames.append(svg('ยามสิบสองคนสีดำเรียงแถว คนที่สิบสามสีแดงท้ายแถว ชายผ้าพันคอแดงเดินผ่านด้านหน้า',b))
# 10 chessboard : ground cream, dark squares shadow-cream
b=bg(PAP)
for r in range(8):
    for c in range(8):
        if (r+c)%2==0: b+=f'<rect x="{26+c*10}" y="{5+r*10}" width="10" height="10" fill="{PAPs}"/>'
for i,ch in enumerate('DIAGONAL'):
    x=26+i*10; y=5+(7-i)*10
    b+=T(ch,x+5,y+7.6,7,BLK,'middle')
b+=f'<rect x="26" y="5" width="80" height="80" fill="none" stroke="{BLK}" stroke-width="1.2"/>'
b+=hero('walk',54,38,9,19)+use('bishop',112,4,14,21,RED)
frames.append(svg('กระดานหมากรุกพื้นครีม ช่องเฉียงสะกด DIAGONAL ชายเดินขึ้นเฉียง มีบิชอปสีแดงอีกตัวไกลๆ',b))
# 11 shatter : ground cream, shards mustard
b=bg(PAP)+f'<rect y="76" width="160" height="14" fill="{PAPs}"/>'
for p in ['M30 20L42 26L34 34Z','M18 40L30 36L26 50Z','M44 44L56 40L52 54Z','M10 14L18 12L14 22Z','M60 24L70 30L62 36Z','M36 60L48 58L42 70Z']:
    b+=f'<path d="{p}" fill="{MUS}"/>'
for (x,y,r) in [(24,30,20),(52,34,-30),(14,52,45),(64,50,10)]:
    b+=f'<rect x="{x}" y="{y}" width="6" height="2.2" fill="{BLK}" transform="rotate({r} {x} {y})"/>'
b+=hero('walk',100,40,16,36)+f'<path d="M122 56H150M126 62H144" stroke="{BLK}" stroke-width=".8"/>'
frames.append(svg('เพชรแตกเป็นเศษกระดาษสีมัสตาร์ดลอยอยู่ข้างหลัง ชายผ้าพันคอแดงเดินออกจากกล้อง',b))
# 12 title : ground cream, title ink, shards mustard
b=bg(PAP)
letters=[('B',.70,-5,-10),('I',.34,6,8),('S',.66,-3,-6),('H',.74,5,9),('O',.78,-6,-12),('P',.68,3,7)]
size=26; total=sum(w for _,w,_,_ in letters)*size; x=80-total/2
for ch,w,dy,rot in letters:
    cx=x+w*size/2
    b+=T(ch,cx,52+dy,size,BLK,'middle',f'transform="rotate({rot} {cx} {48+dy})"'); x+=w*size
b+=T('THE',44,30,10,BLK,'middle','transform="rotate(-8 44 30)"')
for (px,py,r) in [(18,12,20),(140,14,-30),(24,72,45),(120,70,-12)]:
    b+=f'<path d="M{px} {py}l10 5 -7 6z" fill="{MUS}" transform="rotate({r} {px} {py})"/>'
b+=f'<path d="M30 22L44 30M130 26L112 40M34 70L50 58" stroke="{BLK}" stroke-width=".8" stroke-dasharray="2 2"/>'
b+=f'<g transform="rotate(18 138 68)"><rect x="126" y="52" width="24" height="32" rx="2" fill="{PAPs}"/>{use("bishop",131,57,14,21,BLK)}</g>'+hero('walk',6,52,12,24)
frames.append(svg('เศษตัวอักษรหมึกดำและเศษเพชรสีมัสตาร์ดลอยมาประกอบเป็นชื่อเรื่อง THE BISHOP ชายผ้าพันคอแดงดีดไพ่เป็นตอนจบ',b))

shots=[
 ('0:00–0:06','ดาดฟ้า','0:00 · 0:03','ตึกสีดำแต่ละหลังคือเครดิต อ่านเป็นแนวตั้ง STARRING, DIRECTED BY, MUSIC BY ท้องฟ้ามัสตาร์ด พระจันทร์กระดาษครีม','เงาชายผ้าพันคอแดงวิ่งบนหลังคา กระโดดข้ามช่องระหว่างตึก กล้องแทร็กด้านข้างซ้ายไปขวา','ฝน เบสเดี่ยว แตรสแตบแรกที่ 0:00','"ตีสอง หอศิลป์กลางกรุงเงียบสนิท"'),
 ('0:06–0:12','ระบบรักษาความปลอดภัย','0:06 · 0:09','บรรทัด DIRECTED BY ซ้อนกันเป็นคานเลเซอร์สีแดง แสงสปอตไลต์ทรงลิ่มสีครีมเข้มกวาดผ่าน','ชายย่องและกลิ้งใต้คาน หลบแสงทีละจังหวะ กล้องแทร็กตาม','บองโกเข้า คลิกกล้องวงจรปิด','"กล้องสามสิบแปดตัว ยามสิบสองนาย"'),
 ('0:12–0:18','หอศิลป์','0:12 · 0:15','กรอบรูปบนผนังคือเครดิต STARRING, AND, WITH กรอบสุดท้ายมีเพชรกระดาษสีมัสตาร์ด','ชายเดินชิลล์ผ่านกรอบทีละกรอบ กล้องแทร็กตาม หยุดนิ่งตรงเพชร','ไวบราโฟนเดี่ยวตอนเห็นเพชร','"ดวงตาแห่งราตรี สามสิบปีที่ไม่มีใครแตะต้อง"'),
 ('0:18–0:24','เลเซอร์','0:18 · 0:20 · 0:22','บรรทัดเครดิต "NO ALARM · NO FORCED ENTRY" พาดเฉียงเป็นเลเซอร์สีแดงบนพื้นแดง','ชายตีลังกาและก้มหลบ เปลี่ยนท่าทุกครั้งที่แตรสแตบ','แตรสแตบถี่ขึ้น กลองแปรงเร่ง','ไม่มีพากย์ ให้เพลงเล่น'),
 ('0:24–0:28','ยกเพชร','0:24 · 0:26','กรอบรูปว่าง เพชรกระดาษสีมัสตาร์ดถูกดึงออกมา','มือสีดำยื่นเข้ามายกเพชร กรอบเหลือแต่ความว่าง','ทุกอย่างหยุดชั่วครู่ เหลือฝนกับเบส','"เช้าวันพุธ มันหายไป"'),
 ('0:28–0:32','ไพ่บิชอป','0:28 · 0:30','พื้นมัสตาร์ดเต็มจอ ไพ่ครีมหมุนเข้ากล้อง','ชายดีดไพ่บิชอปเข้ากล้อง ไพ่หมุนขยายจนเต็มจอ แล้วคัตตามแตร','แตรสแตบเต็มวงตอนไพ่เต็มจอ','"เหลือแค่ไพ่ใบเดียว รูปบิชอป"'),
 ('0:32–0:40','ประตูเปลี่ยนตัว','0:32 · 0:34 · 0:36 · 0:38','ประตูสี่บานเป็นเครดิต COSTUMES BY, MAKE-UP BY, HAIR BY, WARDROBE BY','ชายเดินทะลุประตูทีละบาน ออกมาเป็นหมวกปีกกว้าง วิกผม แว่น หมวกยามตามลำดับ แต่ละบานคือหนึ่งคัต','แตรสแตบทุกบาน กลองบองโกรัว','"ตำรวจเรียกเขาว่าบิชอป เพราะเขาไม่เคยเดินตรงทาง"'),
 ('0:40–0:46','ตัวจริง','0:40 · 0:43 · 0:45','ห้องเอกสารพื้นครีม ตู้เป็นแถวเครดิต EDITED BY, ART BY','ชายก้มไหล่ใส่แว่นเดินธรรมดา คัตเป็นยืนตรง สูง หล่อ ไม่มีแว่น แล้วยิ้มมุมปากให้กล้อง','เพลงหยุดหนึ่งห้อง แล้วเบสกลับมา','"อายุยี่สิบแปด สูง หล่อ แต่ทำให้คนมองข้ามได้"'),
 ('0:46–0:52','ยามสิบสามคน','0:46 · 0:49 · 0:51','ยามสิบสองคนเรียงแถวเป็นเงาเล็กๆ ท้ายแถวมีคนที่สิบสามสีแดง','ชายเดินผ่านหน้าแถว คนที่สิบสามขยับตามหลังเขาทีละก้าว','สแนร์รัวไต่ระดับขึ้น หยุดทันทีที่เห็นคนที่สิบสาม','"ยามสิบสอง แต่กล้องนับได้สิบสาม ใครคือคนที่สิบสาม"'),
 ('0:52–0:57','กระดานหมากรุก','0:52 · 0:54 · 0:56','กระดานหมากรุกยักษ์ ช่องแนวเฉียงสะกดคำว่า D-I-A-G-O-N-A-L','ชายเดินเฉียงขึ้นกระดานทีละช่องแบบบิชอป ปลายทางมีเงาบิชอปสีแดงอีกตัว','ฮาร์ปซิคอร์ดไล่โน้ตเฉียงขึ้น','"บิชอปมีสองตัวบนกระดาน ตัวที่สองอยู่ไหน"'),
 ('0:57–1:01','เพชรแตก','0:57 · 0:59','พื้นครีม เศษกระดาษสีมัสตาร์ดและเศษตัวอักษรลอยกระจาย','ชายหันหลังเดินออกจากกล้อง ไม่หันกลับ เศษเพชรปลิวตามหลัง','คอร์ดไม่ลงตัว กระจกร้าวเบาๆ','"และเพชรเม็ดนั้น เป็นของปลอมมาตั้งแต่แรก"'),
 ('1:01–1:07','ชื่อเรื่องประกอบจากเศษ','1:01 · 1:03 · 1:05 · 1:06','เศษตัวอักษรจากเครดิตและเศษเพชรลอยเข้ามาต่อกันเป็น THE BISHOP ทีละตัวอักษรตามแตร','ชายเดินเข้ากล้อง ดีดไพ่ ไพ่ตกลงมุมจอเป็นจุดจบ','แตรเต็มวงตอนตัวอักษรตัวสุดท้ายเข้าที่ จบด้วยกีตาร์ทวางหนึ่งที','เสียงกระซิบ "เราฉลาดมาก เราจะไม่เสียอะไร"'),
]
cards=''
GROUNDS=['มัสตาร์ด', 'ครีม', 'ครีม', 'แดง (ฉากอันตราย)', 'ครีม', 'มัสตาร์ด', 'มัสตาร์ด', 'ครีม', 'มัสตาร์ด', 'ครีม', 'ครีม', 'ครีม']
for i,(sv,(tm,tag,cuts,sett,act,snd,vo)) in enumerate(zip(frames,shots),1):
    cards+=f'''
<article class="card">
<div class="art">{sv}</div>
<div class="cap">
<div class="meta"><span class="num">{i}</span><span class="t">{tm}</span><span class="tag">{tag}</span></div>
<p class="nar">{vo}</p>
<p class="note"><b>คัตที่แตร</b> {cuts}</p>
<p class="note"><b>สีพื้น</b> {GROUNDS[i-1]}</p>
<p class="note"><b>ฉาก</b> {sett}</p>
<p class="note"><b>คนเคลื่อนไหว</b> {act}</p>
<p class="note"><b>เสียง</b> {snd}</p>
</div>
</article>
'''
def sw(c,n): return f'<span style="display:flex;align-items:center;gap:6px"><span style="width:22px;height:22px;background:{c};border:1px solid #1B1714"></span>{n}</span>'
html=f'''<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<title>THE BISHOP — Storyboard v2 กระดาษตัด</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Noto+Sans+Thai:wght@400;600;700&display=swap">
<style>
body{{margin:0}}
.card{{background:#F6EDD6;border:2px solid #1B1714;display:flex;flex-direction:column;min-width:0}}
.art{{border-bottom:2px solid #1B1714;line-height:0}}
.cap{{padding:16px;display:flex;flex-direction:column;gap:9px}}
.meta{{display:flex;gap:10px;align-items:center;flex-wrap:wrap}}
.num{{background:#1B1714;color:#EFE4C9;font-family:'Archivo Black',sans-serif;font-size:13px;padding:3px 9px}}
.t{{font-weight:700;font-size:15px;color:#1B1714}}
.tag{{font-size:13px;color:#4A4437}}
.nar{{margin:0;font-size:15px;line-height:1.7;color:#1B1714;font-weight:600}}
.note{{margin:0;font-size:14px;line-height:1.65;color:#3B362B}}
.note b{{color:#1B1714}}
</style>
</helmet>
<div style="min-height:100%;background:#EFE4C9;font-family:'Noto Sans Thai',system-ui,sans-serif;color:#1B1714;box-sizing:border-box;padding:56px 48px 64px;display:flex;flex-direction:column;gap:40px">

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<defs>
<symbol id="walk" viewBox="0 0 20 40"><g fill="currentColor" stroke="currentColor" stroke-linecap="round"><circle cx="10" cy="5" r="3.6" stroke="none"/><path d="M10 9V22" stroke-width="5"/><path d="M10 22L6 38M10 22L15 37" stroke-width="3.4" fill="none"/><path d="M10 11L5 21M10 11L15 19" stroke-width="2.8" fill="none"/></g></symbol>
<symbol id="run" viewBox="0 0 24 40"><g fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="6" r="3.6" stroke="none"/><path d="M14 10L10 22" stroke-width="5"/><path d="M10 22L19 27L16 38M10 22L4 30L1 37" stroke-width="3.4" fill="none"/><path d="M13 12L20 17M13 12L6 16" stroke-width="2.8" fill="none"/></g></symbol>
<symbol id="crouch" viewBox="0 0 40 24"><g fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="31" cy="6" r="3.6" stroke="none"/><path d="M27 10L14 14" stroke-width="5"/><path d="M14 14L6 22M14 14L19 22" stroke-width="3.4" fill="none"/><path d="M26 11L35 17" stroke-width="2.8" fill="none"/></g></symbol>
<symbol id="guard" viewBox="0 0 10 20"><g fill="currentColor"><circle cx="5" cy="4" r="3.5"/><path d="M0 20Q0 9 5 9Q10 9 10 20Z"/></g></symbol>
<symbol id="bishop" viewBox="0 0 20 30"><g fill="currentColor"><circle cx="10" cy="2" r="1.8"/><ellipse cx="10" cy="9" rx="4.2" ry="6"/><rect x="5" y="14.5" width="10" height="2.2" rx="1"/><path d="M7 17H13L15.5 25H4.5Z"/><rect x="2" y="25" width="16" height="4" rx="1.5"/></g></symbol>
</defs>
</svg>

<header style="display:flex;flex-direction:column;gap:20px;max-width:1100px">
<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
<span style="background:#D23A22;color:#EFE4C9;font-family:'Archivo Black',sans-serif;font-size:13px;letter-spacing:.12em;padding:6px 12px">STORYBOARD V2</span>
<span style="font-size:15px;font-weight:600;color:#3B362B">ตอนที่ 1 · "ดวงตาแห่งราตรี" · 12 ช็อต · 32 คัต</span>
</div>
<h1 style="margin:0;font-family:'Archivo Black',sans-serif;font-size:76px;line-height:1;color:#1B1714">THE BISHOP</h1>
<p style="margin:0;font-size:18px;line-height:1.7;color:#2B271F;max-width:860px">ไตเติลซีเควนซ์กระดาษตัดสี่สีของหนังที่ไม่เคยมีอยู่จริง เงาคนเคลื่อนไหวตลอดเรื่อง วิ่งผ่านฉากที่สร้างจากตัวหนังสือเครดิตเอง กล้องแทร็กด้านข้าง ทุกครั้งที่แตรสแตบคือหนึ่งคัต และชื่อเรื่องประกอบขึ้นจากเศษชิ้นส่วนที่ลอยมาจากฉากก่อนหน้า</p>
<div style="display:flex;gap:28px;flex-wrap:wrap;align-items:center;font-size:14px;color:#2B271F">
<span>จอ 16:9</span><span>ยาวประมาณ 1 นาที 7 วินาที (สั้นลงจาก 1:45)</span><span>แตรสแตบ 120 บีพีเอ็ม</span>
</div>
<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center;font-size:13px;color:#2B271F">
<span style="font-weight:700;color:#1B1714">หมึกสี่สี</span>{sw(BLK,'ดำ #1b1714')}{sw(PAP,'ครีม #efe4c9')}{sw(RED,'แดง #d23a22')}{sw(MUS,'มัสตาร์ด #e2a52a')}<span style="font-weight:700;color:#1B1714;margin-left:10px">กระดาษเงา (ไว้ทำความลึกเท่านั้น)</span>{sw(PAPs,'ครีมเข้ม')}{sw(MUSs,'มัสตาร์ดเข้ม')}{sw(REDs,'แดงเข้ม')}
</div>
</header>

<section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:32px">
{cards}
</section>

<footer style="border-top:2px solid #1B1714;padding-top:20px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.7;color:#2B271F;max-width:920px">
<span style="font-weight:700;color:#1B1714">ตรรกะสี</span>
<span>แต่ละฉากมีสีพื้นหลักสีเดียว เปลี่ยนตามสถานที่ ตัวละครและตัวหนังสือใช้หมึกสีอื่นนอกจากสีพื้น ของประกอบฉากใช้สีพื้นเวอร์ชันเข้มขึ้น ไม่ใช้สีดำ จะได้ไม่ถูกอ่านเป็นตัวหนังสือ</span>
<span>แดงเป็นสีร้อน ใช้เป็นจุดเด่นเดียวที่ตัวเอก (ผ้าพันคอ) กับสิ่งอันตรายเท่านั้น คือเลเซอร์ ยามคนที่สิบสาม และบิชอปอีกตัว มัสตาร์ดเป็นสีของเป้าหมายการไล่ล่า คือเพชรกับเศษเพชร ฉากเลเซอร์ใช้พื้นแดงเป็นฉากอันตรายทั้งฉาก จึงไม่มีผ้าพันคอในฉากนั้น</span>
<span style="font-weight:700;color:#1B1714;margin-top:8px">กติกาของสไตล์นี้</span>
<span>สีทึบแบนล้วน ไม่มีไล่เฉด ไม่มีเงา ตัวละครย่อลงเหลือเงา ตัวหนังสือเป็นโครงสร้างของฉาก คัตทุกครั้งตรงกับแตรสแตบหนึ่งทีเท่านั้น</span>
<span>ไม่มีลำกล้องปืน ไม่มีตัวการ์ตูนย่องเท้า และไม่ลอกโลโก้ ตัวอักษร ตัวละคร หรือช็อตของชื่อหนังจริงเรื่องใด ตัวอักษรใช้ตัวหนาแบบของเราเอง</span>
<span style="font-weight:700;color:#1B1714;margin-top:8px">เสียง</span>
<span>แตรสแตบเป็นตัวกำหนดคัต เบสอัพไรท์ บองโก ไวบราโฟน ฮาร์ปซิคอร์ด เสียงฝนและเสียงเมืองเป็นพื้นตลอด เพลงเบาลงใต้เสียงพากย์ พากย์ในแต่ละช็อตเป็นตัวเลือก ถ้าไม่ใช้ ให้ปล่อยช็อตนั้นเป็นเพลงล้วน</span>
<span style="font-weight:700;color:#1B1714;margin-top:8px">เครดิตในภาพ</span>
<span>ตอนนี้ใช้คำบอกบทบาท (STARRING, DIRECTED BY ฯลฯ) แทนชื่อคนจริง เพื่อไม่ให้ชื่อของใครโผล่โดยไม่ตั้งใจ ถ้าอยากใส่ชื่อของคุณหรือชื่อทีม แทนที่ได้ทุกบรรทัด</span>
</footer>

</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1440,"height":3300}}}}'>
class Component extends DCLogic {{
  renderVals() {{
    return {{}};
  }}
}}
</script>
</body>
</html>
'''
open('/tmp/claude-0/s/359918670995/scratchpad/sb2/Main.dc.html','w',encoding='utf-8').write(html)
print(len(html))
