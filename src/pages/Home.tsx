import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, ArrowUpRight, BookOpen, ChevronRight, FileText, Gamepad2, Layers3, LockKeyhole, Menu, MessageSquare, Plus, Search, Settings2, Shapes, Sparkles } from 'lucide-react';
import { Empty, Thumbnail, Modal } from '../components/Playground';
import { AttachmentLinks } from '../components/Attachments';
import { Board } from '../components/Board';
import { apiUrl, emptyCatalog, request, type Catalog, type Game, type MaterialKind } from '../lib/playground';

const PLAYGROUND_QR_URL = 'https://keobook2-oss.github.io/class-math-playground/';

function qrImageUrl(targetUrl:string){
 return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&color=124c5c&bgcolor=ffffff&data=${encodeURIComponent(targetUrl)}`;
}

function MathArtwork(){return <svg className="ocean-art" viewBox="0 0 320 245" fill="none" aria-hidden="true"><circle cx="163" cy="124" r="104" fill="#c6efdf"/><g transform="rotate(-10 154 122)"><rect x="70" y="37" width="151" height="184" rx="12" fill="#174f60" opacity=".12"/><rect x="61" y="29" width="151" height="184" rx="12" fill="#fffef8" stroke="#1a5c68" strokeWidth="2"/><path d="M84 64h102M84 91h102M84 118h102M84 145h102M84 172h102" stroke="#cce5df"/><path d="m99 139 35-65 35 65Z" fill="#d8f2e6" stroke="#1b7f79" strokeWidth="3"/><path d="m116 158 15 15 30-34" stroke="#e9aa55" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/><path d="M77 32v177" stroke="#f0b6a5"/></g><rect x="186" y="124" width="75" height="81" rx="17" fill="#185d69" transform="rotate(11 186 124)"/><path d="m205 152 21 4m-8-13-4 21m-8 17 19 4" stroke="#c5f4db" strokeWidth="4" strokeLinecap="round"/><circle cx="258" cy="65" r="26" fill="#f6c778"/><path d="m248 66 7 7 13-16" stroke="#6d552d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><path d="M42 143H24m9-9v18m212-46h14m-7-7v14" stroke="#278c89" strokeWidth="3" strokeLinecap="round"/><circle cx="45" cy="78" r="5" fill="#e5ac59"/><circle cx="280" cy="155" r="4" fill="#299d92"/></svg>}

function BoardQrCode(){
 return <div className="ocean-qr-card">
  <img src={qrImageUrl(PLAYGROUND_QR_URL)} alt="수학 놀이터 QR 코드" width={176} height={176}/>
  <span>수학 놀이터 QR</span>
 </div>;
}

function MaterialCard({item,kind,catalog}:{item:Game;kind:MaterialKind;catalog:Catalog}){
 const isWorksheet=kind==='worksheets',grade=catalog.grades.find(g=>g.id===item.grade_id)?.name;
 const href=isWorksheet?(item.url||(item.files?.[0]?apiUrl(`/files/${item.files[0].id}`):'')):(item.mode==='embed'?`/play/${item.id}`:item.url);
 const activityQrUrl=!isWorksheet&&href?(item.mode==='embed'?`${PLAYGROUND_QR_URL}#${href}`:href):'';
 const content=<><div className={`resource-visual ${isWorksheet?'resource-document':'resource-qr-visual'}`}>
  {isWorksheet?<><div className="document-sheet"><FileText size={54} strokeWidth={1.25}/><span/><span/><span/></div><span className="visual-caption">학습지</span></>:activityQrUrl?<div className="resource-qr-box"><img src={qrImageUrl(activityQrUrl)} alt={`${item.title} QR 코드`} width={144} height={144} loading="lazy"/></div>:<Thumbnail url={item.thumbnail} title={item.title}/>}
  <span className="resource-open-icon"><ArrowUpRight size={20}/></span>
 </div><div className="resource-copy"><span className="resource-category">{grade}{!isWorksheet&&` · ${catalog.units.find(u=>u.id===item.unit_id)?.name||'수학 활동'}`}</span><h3>{item.title}</h3><p>{item.description||(isWorksheet?'나만의 풀이와 생각을 차근차근 정리해 보세요.':'직접 움직이고 탐구하며 수학을 발견해 보세요.')}</p></div></>;
 const internal=!isWorksheet&&item.mode==='embed';
 return <article className={`resource-card ${isWorksheet?'worksheet-card':''}`}>
  {internal?<Link className="resource-main" to={href} aria-label={`${item.title} 활동 열기`}>{content}</Link>:href?<a className="resource-main" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${item.title} ${isWorksheet?'학습지':'활동'} 열기 (새 탭)`}>{content}</a>:<div className="resource-main">{content}</div>}
  <div className="resource-actions">{isWorksheet?<span><FileText size={15}/>{item.files?.length||0}개 첨부{item.url?' · 링크 포함':''}</span>:<span><Gamepad2 size={15}/>직접 해 보는 수학</span>}
   {internal?<Link to={href}>활동 시작<ArrowRight size={15}/></Link>:href?<a href={href} target="_blank" rel="noopener noreferrer">{isWorksheet?(item.url?'학습지 링크 열기':'학습지 열기'):'활동 시작'}<ArrowUpRight size={15}/><span className="sr-only"> (새 탭)</span></a>:null}
  </div>
  <div className="resource-attachments"><AttachmentLinks files={item.files}/></div>
 </article>;
}

export default function Home(){
 const [params,setParams]=useSearchParams();
 const tab=params.get('tab')||'games',isBoard=tab==='board';
 const kind:MaterialKind=tab==='worksheets'?'worksheets':'games';
 const isWorksheet=kind==='worksheets';
 const grade=Number(params.get('grade'))||null,unit=isWorksheet?null:Number(params.get('unit'))||null,search=params.get('q')||'';
 const [catalog,setCatalog]=useState<Catalog>(emptyCatalog),[loading,setLoading]=useState(true),[error,setError]=useState(''),[admin,setAdmin]=useState(false),[menuOpen,setMenuOpen]=useState(false);
 function choose(values:Record<string,string|null>){const next=new URLSearchParams(params);Object.entries(values).forEach(([k,v])=>v===null?next.delete(k):next.set(k,v));setParams(next,{replace:Object.keys(values).length===1&&'q' in values})}
 useEffect(()=>{let active=true;void Promise.all([request<Catalog>('/catalog'),request<{authenticated:boolean}>('/auth/session')]).then(([data,session])=>{if(active){setCatalog(data);setAdmin(session.authenticated)}},e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 const label=kind==='games'?'활동':'학습지';
 const selected=catalog.grades.find(g=>g.id===grade),units=catalog.units.filter(u=>u.grade_id===grade),selectedUnit=units.find(u=>u.id===unit);
 const all=catalog[kind]||[],query=search.trim().toLocaleLowerCase();
 const items=all.filter(g=>(!grade||g.grade_id===grade)&&(query?g.title.toLocaleLowerCase().includes(query):!unit||g.unit_id===unit));
 const adminPath=isBoard?'/admin?tab=board':`/admin?tab=${kind}`;
 function navigate(values:Record<string,string|null>){choose(values);setMenuOpen(false)}
 const navigation=<>
  <p className="side-label">무엇을 해 볼까요?</p>
  <nav aria-label="자료 메뉴"><div className="side-types" role="group" aria-label="자료 종류">
   <button className={!isBoard&&!isWorksheet?'active':''} aria-pressed={!isBoard&&!isWorksheet} onClick={()=>navigate({tab:'games',unit:null,q:null})}><Gamepad2 size={21}/>활동<ChevronRight size={16}/></button>
   <button className={!isBoard&&isWorksheet?'active':''} aria-pressed={!isBoard&&isWorksheet} onClick={()=>navigate({tab:'worksheets',unit:null,q:null})}><FileText size={21}/>학습지<ChevronRight size={16}/></button>
   <button className={isBoard?'active':''} aria-pressed={isBoard} onClick={()=>navigate({tab:'board',q:null})}><MessageSquare size={21}/>게시판<ChevronRight size={16}/></button>
  </div></nav>
  {!isBoard&&<div className="side-grades"><p className="side-label">나의 학년</p><div role="group" aria-label="학년 탭"><button className={!grade?'active':''} aria-pressed={!grade} onClick={()=>navigate({grade:null,unit:null,q:null})}><Layers3 size={17}/>전체 학년<span>{all.length}</span></button>{catalog.grades.map(g=><button className={grade===g.id?'active':''} key={g.id} aria-pressed={grade===g.id} onClick={()=>navigate({grade:String(g.id),unit:null,q:null})}><span className="grade-dot"/>{g.name}<span>{all.filter(x=>x.grade_id===g.id).length}</span></button>)}</div></div>}
  <div className="side-bottom"><div className="side-note"><BookOpen size={23}/><strong>작은 도전, 큰 배움</strong><p>궁금한 수학을 골라<br/>나만의 생각을 펼쳐 봐요.</p></div><Link className="side-teacher" to={adminPath}>{admin?<Settings2 size={17}/>:<LockKeyhole size={17}/>} {admin?'놀이터 관리':'선생님 로그인'}<ArrowUpRight size={15}/></Link></div>
 </>;
 return <div className="playground ocean-layout">
  <a className="skip-link" href="#ocean-main">본문 바로가기</a>
  <aside className="ocean-sidebar"><Link to="/" className="ocean-brand"><span><Shapes size={27}/></span><div>우리 반<br/>수학 놀이터<small>같이 놀고, 함께 자라는 수학</small></div></Link>{navigation}</aside>
  <header className="ocean-mobile-header"><Link to="/" className="mobile-brand"><Shapes size={23}/>우리 반 수학 놀이터</Link><button className="mobile-menu-button" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={()=>setMenuOpen(true)}><Menu size={21}/>메뉴</button></header>
  {menuOpen&&<Modal title="자료 메뉴" onClose={()=>setMenuOpen(false)}><div className="ocean-mobile-navigation">{navigation}</div></Modal>}
  <main className="ocean-main" id="ocean-main" tabIndex={-1}>
   <div className="ocean-topline"><span><Shapes size={15}/>우리 반 수학 놀이터<ChevronRight size={14}/>{isBoard?'게시판':label}{selected&&!isBoard&&<><ChevronRight size={14}/>{selected.name}</>}</span><span className="ocean-welcome">생각하는 즐거움, 발견하는 재미</span></div>
   <section className="ocean-hero"><div><span className="ocean-hero-note"><Sparkles size={17} aria-hidden="true"/>우리의 생각이 자라는 곳</span><h1>생각을 펼치는<br/>우리 반 수학 놀이터</h1><p>궁금한 활동은 직접 해 보고, 배운 내용은 학습지에 담아요.<br className="desktop-break"/>{' '}나의 학년을 고르고 새로운 발견을 시작해 보세요.</p><span className="ocean-hero-tip"><BookOpen size={16} aria-hidden="true"/>그림을 누르면 자료가 열려요.</span></div>{isBoard?<BoardQrCode/>:<MathArtwork/>}</section>
   {isBoard?<Board admin={admin} search={search} onSearch={q=>choose({q:q||null})}/>:<section className="ocean-library" aria-labelledby="library-heading">
    <div className="ocean-library-heading"><div><span className="library-context">{isWorksheet?'생각을 차곡차곡 정리해요':'직접 해 보고 발견해요'}</span><h2 id="library-heading">{selected?.name||'전체 학년'} {label}<span>{items.length.toLocaleString('ko-KR')}개</span></h2></div><label className="search-field"><Search size={19} aria-hidden="true"/><span className="sr-only">{label} 제목 검색</span><input type="search" name="q" autoComplete="off" value={search} onChange={e=>choose({q:e.target.value||null})} placeholder={`${label} 제목으로 찾아보기…`}/></label></div>
    {!isWorksheet&&grade!==null&&units.length>0&&<div className="unit-tabs ocean-unit-tabs" role="group" aria-label="단원 선택">{units.map(u=><button key={u.id} aria-pressed={!query&&unit===u.id} className={!query&&unit===u.id?'active':''} onClick={()=>choose({unit:unit===u.id?null:String(u.id),q:null})}>{u.name}</button>)}</div>}
    {(query||selectedUnit||admin)&&<div className="ocean-results"><p role="status">{query?`‘${search}’ 검색 결과`:selectedUnit?.name||'학년별 자료를 모았어요.'}</p>{admin&&<Link className="button primary" to={`/admin?tab=${kind}&add=1`}><Plus size={17}/>{label} 추가</Link>}</div>}
    {error?<div className="error-box" role="alert">{error}<button className="button" onClick={()=>location.reload()}>다시 불러오기</button></div>:loading?<div className="ocean-loading" role="status">자료를 불러오고 있어요…</div>:items.length>0?<div className="resource-grid">{items.map(item=><MaterialCard key={item.id} item={item} kind={kind} catalog={catalog}/>)}</div>:<Empty title={query?(isWorksheet?'찾는 학습지가 없어요':'찾는 활동이 없어요'):`새로운 ${isWorksheet?'학습지를':'활동을'} 준비 중이에요`}>{query?'다른 제목으로 검색하거나 검색어를 지워 보세요.':'다른 학년의 자료를 둘러보거나, 새로운 자료를 기다려 주세요.'}</Empty>}
   </section>}
   <footer className="ocean-footer"><span><Shapes size={16}/>우리 반 수학 놀이터</span><p>수학은 정답만 찾는 게 아니니까. 마음껏 시도해 보세요.</p><span aria-hidden="true">＋ − × ÷</span></footer>
  </main>
 </div>;
}
