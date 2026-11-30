import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowUpRight, Shapes, Sprout, X } from 'lucide-react';

export function Brand() { return <Link to="/" className="brand"><span className="brand-symbol"><Shapes size={23}/></span><span>우리 반 수학 놀이터<span className="brand-caption">같이 놀고, 함께 자라는 수학</span></span></Link>; }
export function Header({ children }: { children: ReactNode }) { return <><a className="skip-link" href="#page-content">본문 바로가기</a><header className="site-header"><div className="header-inner"><Brand/><nav aria-label="주 메뉴">{children}</nav></div></header><span id="page-content" tabIndex={-1}/></>; }
export function Empty({ title = '새로운 활동을 준비 중이에요', children }: { title?: string; children?: ReactNode }) { return <div className="empty-state"><span className="sprout"><Sprout size={35} strokeWidth={1.6}/></span><h3>{title}</h3><p>{children || '조금만 기다려 주세요. 새로운 배움이 찾아올 거예요.'}</p></div>; }
export function Thumbnail({ url, title }: { url: string; title: string }) {
 const [broken,setBroken]=useState(false);
 useEffect(()=>setBroken(false),[url]);
 return url && !broken ? <img className="game-thumbnail" src={url} width={640} height={360} alt={`${title} 썸네일`} loading="lazy" referrerPolicy="no-referrer" onError={()=>setBroken(true)}/> : <div className="thumbnail-fallback" aria-label="기본 게임 이미지"><Shapes size={50} strokeWidth={1.2}/><span>생각이 자라는 수학 시간</span></div>;
}
export function ExternalLink({ url, children }: { url: string; children: ReactNode }) { return <a className="button primary" href={url} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={17}/><span className="sr-only"> (새 탭)</span></a>; }
export function Modal({ title, onClose, children }: { title: string; onClose: ()=>void; children: ReactNode }) {
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const node=dialog.current,previous=document.activeElement;node?.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return ()=>{node?.close();document.body.style.overflow=old;if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true})}},[]);
 return <dialog ref={dialog} className="modal" aria-label={title} onCancel={e=>{e.preventDefault();onClose()}}><div className="modal-heading"><h2>{title}</h2><button type="button" className="icon-button" aria-label="닫기" onClick={onClose}><X size={21}/></button></div>{children}</dialog>;
}
