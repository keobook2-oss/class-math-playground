import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowUpRight, FileText, Gamepad2, Link2, LogOut, MessageSquare, Pencil, Plus, Search, Settings2, Trash2 } from 'lucide-react';
import { Empty, Header, Modal } from './Playground';
import { request } from '../lib/playground';

type Post = { id:number; title:string; url:string; published?:number; created_at:string; updated_at:string };
type PostValues = {title:string;url:string;published:number};
const dayFormat=new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',timeZone:'Asia/Seoul'});
function parsePostDate(value:string){const normalized=/[zZ]|[+-]\d{2}:?\d{2}$/.test(value)?value:value.replace(' ','T')+'Z';return new Date(normalized)}
function postDate(value:string){return dayFormat.format(parsePostDate(value))}
function host(url:string){try{return new URL(url).hostname}catch{return '등록된 링크'}}
function usePosts(admin:boolean){
 const [posts,setPosts]=useState<Post[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const sequence=useRef(0);
 const load=useCallback(async()=>{
  const id=++sequence.current;setLoading(true);setError('');
  try{const data=await request<{posts:Post[]}>(admin?'/admin/board':'/board');if(sequence.current===id)setPosts(data.posts)}
  catch(e){if(sequence.current===id)setError((e as Error).message)}
  finally{if(sequence.current===id)setLoading(false)}
 },[admin]);
 useEffect(()=>{void load();return()=>{sequence.current++}},[load]);
 return {posts,loading,error,load};
}

export function Board({admin,search,onSearch}:{admin:boolean;search:string;onSearch:(value:string)=>void}){
 const {posts,loading,error,load}=usePosts(false);
 const query=search.trim().toLocaleLowerCase();const filtered=posts.filter(p=>p.title.toLocaleLowerCase().includes(query));
 return <section className="library board-library" aria-labelledby="board-heading">
  <div className="section-heading library-heading"><div><h2 id="board-heading">우리 반 게시판</h2><p>선생님이 나누는 소식과 링크를 한곳에서 확인해요.</p></div>
   <label className="search-field"><Search size={18} aria-hidden="true"/><span className="sr-only">게시판 제목 검색</span><input type="search" value={search} onChange={e=>onSearch(e.target.value)} placeholder="게시글 제목으로 찾아보기…"/></label>
  </div>
  <div className="results-heading"><h3>{query?'제목 검색 결과':'전체 게시글'}<span>{filtered.length}개</span></h3>{admin&&<Link className="button primary" to="/admin?tab=board"><Plus size={16} aria-hidden="true"/>게시판 관리</Link>}</div>
  {error?<div className="error-box" role="alert">{error}<button className="button" onClick={()=>void load()}>다시 불러오기</button></div>:loading?<p className="loading-state" role="status">게시글을 불러오고 있어요…</p>:filtered.length>0?<ol className="board-post-list">{filtered.map(post=><li key={post.id}><a className="board-post-link" href={post.url} target="_blank" rel="noopener noreferrer"><span className="board-post-symbol"><Link2 size={22} aria-hidden="true"/></span><div className="board-post-copy"><h3>{post.title}</h3><span>{host(post.url)}<span aria-hidden="true"> · </span><time dateTime={post.created_at.replace(' ','T')+'Z'}>{postDate(post.created_at)}</time></span></div><span className="board-open">링크 열기<ArrowUpRight size={18} aria-hidden="true"/></span><span className="sr-only"> (새 탭에서 열기)</span></a></li>)}</ol>:<Empty title={query?'찾는 게시글이 없어요':'아직 등록된 게시글이 없어요'}>{query?'다른 제목으로 검색하거나 검색어를 지워 보세요.':'선생님이 게시글을 공개하면 이곳에서 볼 수 있어요.'}</Empty>}
 </section>;
}

export function BoardAdmin({onLogout}:{onLogout:()=>Promise<void>}){
 const {posts,loading,error:loadError,load}=usePosts(true);
 const [editor,setEditor]=useState<{post?:Post}|null>(null),[deleting,setDeleting]=useState<Post|null>(null),[search,setSearch]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const inFlight=useRef(false);
 const filtered=posts.filter(p=>p.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
 async function save(values:PostValues){
  setError('');setNotice('');
  await request(editor?.post?`/admin/board/${editor.post.id}`:'/admin/board',editor?.post?'PUT':'POST',values);
  setEditor(null);setNotice('게시글을 저장했어요.');await load();
 }
 async function remove(){
  if(!deleting||inFlight.current)return;inFlight.current=true;setBusy(true);setError('');setNotice('');
  try{await request(`/admin/board/${deleting.id}`,'DELETE',{confirm:true});setDeleting(null);setNotice('게시글을 삭제했어요.');await load()}
  catch(e){setError((e as Error).message)}finally{inFlight.current=false;setBusy(false)}
 }
 return <div className="playground"><Header><Link className="header-link" to="/?tab=board"><ArrowLeft size={16} aria-hidden="true"/>학생 화면</Link><button className="header-link" onClick={()=>void onLogout().catch(e=>setError(e.message))}><LogOut size={16} aria-hidden="true"/>로그아웃</button></Header>
  <main className="page-container admin-page"><div className="admin-title"><div><h1>수학 놀이터 관리</h1><p>게시판의 제목과 링크를 등록하고 공개 여부를 정해요.</p></div><button className="button primary" onClick={()=>{setError('');setEditor({})}}><Plus size={18} aria-hidden="true"/>게시글 추가</button></div>
   <nav className="admin-tabs board-admin-tabs" aria-label="관리 메뉴"><Link to="/admin?tab=games"><Gamepad2 size={18} aria-hidden="true"/>활동 관리</Link><Link to="/admin?tab=worksheets"><FileText size={18} aria-hidden="true"/>학습지 관리</Link><Link className="active" to="/admin?tab=board" aria-current="page"><MessageSquare size={18} aria-hidden="true"/>게시판 관리</Link><Link to="/admin?tab=structure"><Settings2 size={18} aria-hidden="true"/>학년·단원 관리</Link></nav>
   {notice&&<p className="success-box" role="status">{notice}</p>}{error&&!deleting&&<p className="error-box" role="alert">{error}</p>}
   <div className="board-admin-toolbar"><p className="management-hint">최신 글부터 보여요. 비공개 글은 학생에게 보이지 않아요.</p><label className="search-field"><Search size={18} aria-hidden="true"/><span className="sr-only">게시판 제목 검색</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="게시글 제목으로 검색…"/></label></div>
   {loadError?<div className="error-box" role="alert">{loadError}<button className="button" onClick={()=>void load()}>다시 불러오기</button></div>:loading?<p role="status">게시글을 불러오고 있어요…</p>:filtered.length>0?<ul className="board-post-list board-admin-list">{filtered.map(post=><li key={post.id}><div className="board-admin-post"><div className="board-post-copy"><span className={post.published?'status-public':'status-private'}>{post.published?'공개':'비공개'}</span><h2>{post.title}</h2><a href={post.url} target="_blank" rel="noopener noreferrer">{post.url}<span className="sr-only"> (새 탭에서 열기)</span></a><time dateTime={post.created_at.replace(' ','T')+'Z'}>{postDate(post.created_at)}</time></div><div className="row-actions"><button className="button" onClick={()=>{setError('');setEditor({post})}}><Pencil size={16} aria-hidden="true"/>수정<span className="sr-only">: {post.title}</span></button><button className="icon-button danger" aria-label={`${post.title} 삭제`} onClick={()=>{setError('');setDeleting(post)}}><Trash2 size={18} aria-hidden="true"/></button></div></div></li>)}</ul>:<Empty title={search?'조건에 맞는 게시글이 없어요':'첫 게시글을 등록해 보세요'}>{search?'다른 제목으로 검색해 보세요.':'‘게시글 추가’를 눌러 제목과 링크를 등록해 주세요.'}</Empty>}
  </main>
  {editor&&<BoardEditor post={editor.post} onClose={()=>setEditor(null)} onSave={save}/>}
  {deleting&&<Modal title="게시글을 삭제할까요?" onClose={()=>{if(!busy)setDeleting(null)}}><div className="confirm-content"><strong>{deleting.title}</strong><p>삭제한 글은 되돌릴 수 없고 학생 화면에서도 사라져요.</p>{error&&<p className="error-box" role="alert">{error}</p>}</div><div className="form-actions"><button className="button" disabled={busy} onClick={()=>setDeleting(null)}>취소</button><button className="button destructive" disabled={busy} onClick={()=>void remove()}>{busy?'삭제 중…':'게시글 삭제'}</button></div></Modal>}
 </div>;
}

function BoardEditor({post,onClose,onSave}:{post?:Post;onClose:()=>void;onSave:(values:PostValues)=>Promise<void>}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[dirty,setDirty]=useState(false),[discard,setDiscard]=useState(false);const inFlight=useRef(false);const errorRef=useRef<HTMLParagraphElement>(null);
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty]);
 useEffect(()=>{if(error)errorRef.current?.focus()},[error]);
 function close(){if(busy)return;if(dirty)setDiscard(true);else onClose()}
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(inFlight.current)return;const data=new FormData(e.currentTarget);const title=String(data.get('title')||'').trim(),url=String(data.get('url')||'').trim();
  if(!title){setError('게시글 제목을 입력해 주세요.');return}
  try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)throw new Error()}catch{setError('https://로 시작하는 올바른 링크를 입력해 주세요.');return}
  inFlight.current=true;setBusy(true);setError('');try{await onSave({title,url,published:Number(data.get('published'))})}catch(e){setError((e as Error).message)}finally{inFlight.current=false;setBusy(false)}
 }
 return <><Modal title={post?'게시글 수정':'게시글 추가'} onClose={close}><form className="game-form" onChange={()=>setDirty(true)} onSubmit={submit}><label className="field">게시글 제목 *<input name="title" required maxLength={100} defaultValue={post?.title} autoComplete="off" placeholder="학생들에게 보여 줄 제목…"/></label><label className="field">게시글 링크 *<input name="url" type="url" pattern="https://.*" required maxLength={2048} defaultValue={post?.url} autoComplete="off" spellCheck={false} placeholder="https://…"/></label><p className="management-hint">링크는 새 탭에서 열려요. 학생이 접근할 수 있는 주소인지 확인해 주세요.</p><label className="field">공개 여부<select name="published" defaultValue={post?.published??1}><option value={1}>공개 — 학생에게 보여요</option><option value={0}>비공개 — 관리자만 보여요</option></select></label>{error&&<p className="error-box" role="alert" tabIndex={-1} ref={errorRef}>{error}</p>}<div className="form-actions"><button type="button" className="button" disabled={busy} onClick={close}>취소</button><button className="button primary" disabled={busy}>{busy?'저장 중…':'게시글 저장'}</button></div></form></Modal>{discard&&<Modal title="수정을 취소할까요?" onClose={()=>setDiscard(false)}><div className="confirm-content"><p>저장하지 않은 제목과 링크 변경이 취소돼요.</p></div><div className="form-actions"><button className="button" onClick={()=>setDiscard(false)}>계속 수정</button><button className="button destructive" onClick={onClose}>수정 취소</button></div></Modal>}</>;
}
