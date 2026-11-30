import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ExternalLink as ExternalIcon } from 'lucide-react';
import { Header, ExternalLink } from '../components/Playground';
import { request, type Game } from '../lib/playground';
export default function Play() {
 const {id}=useParams();const [game,setGame]=useState<Game|null>(null),[error,setError]=useState(''),[failed,setFailed]=useState(false);
 useEffect(()=>{let active=true;void request<Game>(`/games/${id}`).then(g=>{if(active)setGame(g)},e=>{if(active)setError(e.message)});return()=>{active=false}},[id]);
 return <div className="playground"><Header><Link className="header-link" to="/"><ArrowLeft size={17}/>놀이터로 돌아가기</Link></Header><main className="page-container play-page">{error?<div className="error-box" role="alert">{error}<Link to="/" className="button">놀이터로 돌아가기</Link></div>:!game?<p role="status">게임을 불러오고 있어요…</p>:<><div className="section-heading"><h1>{game.title}</h1><ExternalLink url={game.url}>새 탭에서 열기</ExternalLink></div><p className="embed-notice"><ExternalIcon size={18}/><span>화면이 비어 있거나 ‘연결 거부’가 보이면 외부 사이트의 보안 정책 때문일 수 있어요. <strong>새 탭에서 열기</strong>를 눌러 주세요.</span></p>{game.mode==='embed'&&!failed?<iframe className="game-frame" title={game.title} src={game.url} sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups" allow="fullscreen" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:<div className="empty-state"><p>이 게임은 새 탭에서 이용해 주세요.</p><ExternalLink url={game.url}>새 탭에서 열기</ExternalLink></div>}</>}</main></div>;
}
