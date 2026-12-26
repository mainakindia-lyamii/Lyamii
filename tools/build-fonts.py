# Fetches the website's fonts into fonts/ and writes css/fonts.css and css/fonts-india.css.
# Needs: pip install fonttools brotli uharfbuzz regex. Run from the website folder: python3 tools/build-fonts.py [india]
import sys,tempfile,re,glob,hashlib,urllib.request,subprocess,os,html
S=tempfile.mkdtemp()+'/'; os.mkdir(S+'fw'); UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=60).read()
G='https://fonts.googleapis.com/css2?'
def faces(q): 
    css=get(G+q+'&display=swap').decode()
    return re.findall(r'/\* ([^*]+) \*/\s*@font-face \{(.*?)\}',css,re.S)
def prop(b,k): m=re.search(k+r': ([^;]+);',b); return m and m[1]
slug=lambda s:re.sub('[^a-z0-9]+','-',s.lower()).strip('-')
def gids(path,t,f):
    if f['sub'] in('latin','latin-ext','arabic'): return []
    import uharfbuzz as hb,regex
    from fontTools.ttLib import TTFont
    tt=TTFont(path); tt.flavor=None; tt.save(S+'fw/x.ttf'); face=hb.Face(hb.Blob.from_file_path(S+'fw/x.ttf')); font=hb.Font(face); g=set(); cs=set(t)
    runs=set()
    for r in regex.findall('['+regex.escape(t)+' ]+',text):
        runs.add(r); runs.update(r.split()); 
        for w in r.split():
            cl=regex.findall(r'\X',w); runs.update(cl); runs.update(''.join(cl[:i]) for i in range(1,len(cl)))
    runs|=cs
    for w in (400,700,800):
        font.set_variations({'wght':w})
        for r,lang in [(r,l) for r in runs for l in {'devanagari':['hi','mr','ne','sa','kok','sd','ks'],'bengali':['bn','as','mni']}.get(f['sub'],['en'])]:
            b=hb.Buffer(); b.add_str(r); b.guess_segment_properties(); b.language=lang; b.set_message_func(lambda m:(g.update(i.codepoint for i in b.glyph_infos),True)[1]); hb.shape(font,b); g|={i.codepoint for i in b.glyph_infos}
    return ['--no-layout-closure','--gids='+','.join(str(i) for i in sorted(g) if i<tt['maxp'].numGlyphs)]
def build(items,out,subset=None):
    seen={};F=[]
    for q in items:
        for sub,b in faces(q):
            u=re.search(r'url\(([^)]+)\)',b)[1]; fam=prop(b,'font-family').strip("'\""); st=prop(b,'font-style')
            k=(u,fam,st); 
            if k in seen: seen[k]['w'].append(prop(b,'font-weight')); continue
            seen[k]=dict(fam=fam,st=st,sub=sub,u=u,w=[prop(b,'font-weight')],r=prop(b,'unicode-range'),s=prop(b,'font-stretch')); F.append(seen[k])
    css='';tot=0
    for f in F:
        d=get(f['u']); 
        if subset:
            t=subset(f)
            if t is None: continue
            open(S+'fw/in.woff2','wb').write(d); open(S+'fw/t.txt','w').write(t)
            subprocess.run(['pyftsubset',S+'fw/in.woff2','--text-file='+S+'fw/t.txt','--layout-features=*']+gids(S+'fw/in.woff2',t,f)+['--flavor=woff2','--output-file='+S+'fw/out.woff2'],check=True); d=open(S+'fw/out.woff2','rb').read()
        ws=sorted({int(x) for w in f['w'] for x in w.split()}); w=str(ws[0]) if len(ws)==1 else f'{ws[0]} {ws[-1]}'
        n='%s-%s%s-%s-%s.woff2'%(slug(f['fam']),slug(f['sub']),'-italic' if f['st']=='italic' else '',ws[0],hashlib.md5(d).hexdigest()[:6])
        open('fonts/'+n,'wb').write(d); tot+=len(d)
        css+='@font-face{font-family:"%s";font-style:%s;font-weight:%s;%sfont-display:swap;src:url(../fonts/%s) format("woff2");unicode-range:%s}\n'%(f['fam'],f['st'],w,'font-stretch:%s;'%f['s'] if f['s'] and f['s']!='100%' else '',n,f['r'].replace(', ',',')+(',U+20' if f['sub']=='arabic' else ''))
        print(n,len(d))
    open(out,'w').write('/* Our own copies of the fonts, so nothing waits for another website. All are free under the SIL Open Font License. */\n'+css); print(out,len(css),tot)
if 'india' not in sys.argv: build(['family=Plus+Jakarta+Sans:wght@400;500;600;700;800','family=Playball','family=Playfair+Display:ital,wght@0,600;0,700;1,500','family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500','family=Tiro+Devanagari+Hindi','family=Caveat:wght@500;700'],'css/fonts.css')
text=html.unescape(re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:chr(int(m[1],16)),open('data/languages.js').read()+open('languages.html').read()+open('js/languages.js').read()+open('js/language-map.js').read()))
print('odd escapes:',re.findall(r'\\u\{',text)[:3])
def sub(f):
    rs=[]
    for r in f['r'].split(','):
        a,_,b=r.strip()[2:].partition('-'); rs.append((int(a,16),int(b or a,16)))
    c={ch for ch in set(text) if ord(ch)>127 and any(a<=ord(ch)<=b for a,b in rs)}
    if f['sub'] in('latin','latin-ext'):
        if f['fam']!='Anek Latin': return None
        c|={ch for ch in set(text) if any(a<=ord(ch)<=b for a,b in rs)}|({chr(i) for i in range(32,127)} if f['sub']=='latin' else set())
    if not c: return None
    return ''.join(sorted(c))+('\u200c\u200d\u25cc ' if f['sub'] not in('latin','latin-ext') else '')
q='family=Anek+Latin:wdth,wght@75..125,400..800&family=Anek+Devanagari:wght@400..800&family=Anek+Bangla:wght@400..800&family=Anek+Telugu:wght@400..800&family=Anek+Tamil:wght@400..800&family=Anek+Gujarati:wght@400..800&family=Anek+Kannada:wght@400..800&family=Anek+Odia:wght@400..800&family=Anek+Malayalam:wght@400..800&family=Anek+Gurmukhi:wght@400..800&family=Noto+Nastaliq+Urdu:wght@400..700&family=Noto+Sans+Meetei+Mayek:wght@400..700&family=Noto+Sans+Ol+Chiki:wght@400..700&family=Noto+Serif+Tibetan:wght@400..700'
build([q],'css/fonts-india.css',sub)
