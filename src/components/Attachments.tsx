import { useRef, useState } from 'react';
import { Download, FileText, Paperclip, Upload, X } from 'lucide-react';
import { apiUrl, fileSize, request, type Attachment } from '../lib/playground';
import { Modal } from './Playground';

export function AttachmentLinks({files=[]}:{files?:Attachment[]}){
 if(!files.length)return null;
 return <ul className="attachment-links">{files.map(f=><li key={f.id}><FileText size={18}/><div><a href={apiUrl(`/files/${f.id}`)} target="_blank" rel="noopener noreferrer">{f.name}<span className="sr-only"> (새 탭에서 열기)</span></a><small>{fileSize(f.size)}</small></div><a className="icon-button" href={apiUrl(`/files/${f.id}?download=1`)} target="_blank" rel="noopener noreferrer" aria-label={`${f.name} 내려받기`}><Download size={18}/></a></li>)}</ul>;
}
export function FilePicker({files,onChange,configured,onBusy}:{files:Attachment[];onChange:(files:Attachment[])=>void;configured:boolean;onBusy:(busy:boolean)=>void}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[status,setStatus]=useState(''),[removing,setRemoving]=useState<Attachment|null>(null);const input=useRef<HTMLInputElement>(null);
 async function upload(chosen:FileList|null){
  if(!chosen?.length)return;
  if(files.length+chosen.length>5){setError('첨부파일은 최대 5개까지 등록할 수 있어요.');return}
  const selected=Array.from(chosen);
  if(selected.some(f=>f.size<=0||f.size>10*1024*1024)){setError('파일은 0바이트보다 크고 10MB 이하여야 해요.');return}
  if(selected.some(f=>! /\.(pdf|hwp|hwpx|png|jpe?g)$/i.test(f.name))){setError('PDF·HWP·HWPX·PNG·JPG 파일을 선택해 주세요.');return}
  setBusy(true);onBusy(true);setError('');const next=[...files];
  try{
   for(const file of selected){
    setStatus(`${file.name} 첨부 중…`);
    const pending=await request<Attachment&{uploadUrl:string}>('/admin/uploads','POST',{name:file.name,size:file.size});
    try{
     const result=await fetch(pending.uploadUrl,{method:'PUT',headers:{'Content-Type':pending.mime,'x-upsert':'false'},body:file});
     if(!result.ok)throw new Error('파일을 보내지 못했어요. 연결을 확인하고 다시 첨부해 주세요.');
     const ready=await request<Attachment>(`/admin/uploads/${pending.id}/complete`,'POST',{});next.push(ready);onChange([...next]);
    }catch(e){await request(`/admin/uploads/${pending.id}`,'DELETE',{confirm:true}).catch(()=>{});throw e}
   }
   setStatus('파일 첨부를 마쳤어요. 자료 저장을 누르면 등록돼요.');
  }catch(e){setError((e as Error).message);setStatus('')}finally{setBusy(false);onBusy(false);if(input.current)input.current.value=''}
 }
 return <section className="file-picker" aria-label="학습지 첨부"><div className="file-picker-title"><strong><Paperclip size={17}/>학습지 첨부</strong><span>{files.length}/5개</span></div><p>PDF·HWP·HWPX·PNG·JPG · 파일당 10MB까지</p>{!configured&&<div className="setup-notice" role="status">파일 보관 공간 연결을 마무리 중이에요. 연결 전에는 파일을 첨부할 수 없어요. 기존 활동 링크는 계속 등록할 수 있어요.</div>}<label className={`upload-button ${!configured||busy?'disabled':''}`}><Upload size={18}/>{busy?'파일을 올리는 중…':'파일 선택'}<input ref={input} type="file" multiple accept=".pdf,.hwp,.hwpx,.png,.jpg,.jpeg" disabled={!configured||busy||files.length>=5} onChange={e=>void upload(e.target.files)}/></label><ul className="attached-list">{files.map(f=><li key={f.id}><FileText size={17}/><span>{f.name}<small>{fileSize(f.size)}</small></span><button type="button" className="icon-button danger" disabled={busy} onClick={()=>setRemoving(f)} aria-label={`${f.name} 첨부 제거`}><X size={17}/></button></li>)}</ul>{status&&<p className="upload-status" role="status">{status}</p>}{error&&<p className="error-box" role="alert">{error}</p>}{removing&&<Modal title="첨부를 제거할까요?" onClose={()=>setRemoving(null)}><div className="confirm-content"><strong>{removing.name}</strong><p>자료 저장을 누르면 이 첨부가 제거돼요. 교체하려면 새 파일도 선택해 주세요.</p></div><div className="form-actions"><button type="button" className="button" onClick={()=>setRemoving(null)}>취소</button><button type="button" className="button destructive" onClick={()=>{onChange(files.filter(f=>f.id!==removing.id));setRemoving(null)}}>첨부 제거</button></div></Modal>}</section>;
}
