import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FilePicker } from './Attachments';
import { Modal, Thumbnail } from './Playground';
import { request, type Attachment, type Catalog, type Game, type MaterialKind } from '../lib/playground';

export function MaterialEditor({catalog,kind,item,onClose,onSave}:{catalog:Catalog;kind:MaterialKind;item?:Game;onClose:()=>void;onSave:(data:Record<string,unknown>)=>Promise<void>}){
 const label=kind==='games'?'활동':'학습지';
 const defaultGrade=item?.grade_id||(kind==='worksheets'?catalog.grades[0]?.id:catalog.units[0]?.grade_id)||catalog.grades[0]?.id||0;
 const [grade,setGrade]=useState(defaultGrade),[unit,setUnit]=useState(item?.unit_id||catalog.units.find(u=>u.grade_id===defaultGrade)?.id||0);
 const [thumbnail,setThumbnail]=useState(item?.thumbnail||''),[files,setFiles]=useState<Attachment[]>(item?.files||[]),[busy,setBusy]=useState(false),[uploading,setUploading]=useState(false),[error,setError]=useState(''),[dirty,setDirty]=useState(false),[discard,setDiscard]=useState(false);
 const initialIds=new Set(item?.files?.map(f=>f.id)||[]),uploaded=useRef(new Set<string>()),inFlight=useRef(false),errorRef=useRef<HTMLParagraphElement>(null);
 const units=catalog.units.filter(u=>u.grade_id===grade);
 useEffect(()=>{if(!dirty)return;const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty]);
 useEffect(()=>{if(error)errorRef.current?.focus()},[error]);
 async function cleanup(ids:string[]){await Promise.all(ids.map(id=>request(`/admin/uploads/${id}`,'DELETE',{confirm:true}).catch(()=>{})))}
 function close(){if(busy||uploading)return;if(dirty){setDiscard(true);return}onClose()}
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(inFlight.current||uploading)return;
  const values=Object.fromEntries(new FormData(e.currentTarget));
  if(kind==='worksheets'&&!files.length&&!String(values.url||'').trim()){setError('학습지 링크를 입력하거나 파일을 한 개 이상 첨부해 주세요.');return}
  inFlight.current=true;setBusy(true);setError('');
  try{await onSave({...values,...(kind==='worksheets'?{grade_id:grade}:{unit_id:unit}),published:Number(values.published),thumbnail,file_ids:files.map(f=>f.id)});await cleanup([...uploaded.current].filter(id=>!files.some(f=>f.id===id)));onClose()}
  catch(e){setError((e as Error).message)}finally{inFlight.current=false;setBusy(false)}
 }
 return <>
  <Modal title={item?`${label} 수정`:`새 ${label} 추가`} onClose={close}>
   <form className="game-form" onChange={()=>setDirty(true)} onSubmit={submit}>
    <label className="field">{label} 이름 *<input name="title" required maxLength={100} defaultValue={item?.title} autoComplete="off" placeholder={`학생들에게 보일 ${label} 이름`}/></label>
    <label className="field">짧은 설명<textarea name="description" maxLength={500} rows={3} defaultValue={item?.description} placeholder="무엇을 배우는 자료인지 알려 주세요"/></label>
    <div className={kind==='games'?'form-columns':undefined}>
     <label className="field">학년 *<select aria-label="학년" value={grade} onChange={e=>{const id=Number(e.target.value);setGrade(id);setUnit(catalog.units.find(u=>u.grade_id===id)?.id||0)}}>{catalog.grades.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
     {kind==='games'&&<label className="field">단원 *<select aria-label="단원" required value={unit||''} onChange={e=>setUnit(Number(e.target.value))}><option value="" disabled>단원을 선택해 주세요</option>{units.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></label>}
    </div>
    {kind==='games'&&!units.length&&<p className="setup-notice">이 학년에는 단원이 없어요. 학년·단원 관리에서 먼저 단원을 추가해 주세요.</p>}
    {kind==='worksheets'&&<p className="management-hint">선택한 학년의 학습지 목록에 등록돼요.</p>}
    {kind==='games'?<>
     <label className="field">활동 주소 *<input name="url" type="url" pattern="https://.*" required maxLength={2048} defaultValue={item?.url} autoComplete="off" spellCheck={false} placeholder="https://로 시작하는 실제 활동 주소"/></label>
     <label className="field">썸네일 이미지 주소<input name="thumbnail" type="url" pattern="https://.*" maxLength={2048} value={thumbnail} onChange={e=>setThumbnail(e.target.value)} placeholder="https://로 시작하는 이미지 주소"/></label>
     {thumbnail&&<div className="thumbnail-preview"><Thumbnail url={thumbnail} title="활동"/></div>}
     <label className="field">실행 방식<select name="mode" defaultValue={item?.mode||'tab'}><option value="tab">새 탭에서 열기</option><option value="embed">사이트 안에서 열기</option></select></label>
     <p className="management-hint">사이트 안에서 실행이 차단되면 새 탭 안내를 보여 줘요.</p>
    </>:<>
     <label className="field">학습지 링크<input name="url" type="url" pattern="https://.*" maxLength={2048} defaultValue={item?.url||''} autoComplete="off" spellCheck={false} placeholder="https://…"/></label>
     <p className="management-hint">링크 또는 첨부파일 중 하나는 필요해요. 둘 다 등록할 수도 있으며, 링크는 새 탭에서 열려요.</p>
    </>}
    <FilePicker files={files} configured={!!catalog.storageConfigured} onBusy={setUploading} onChange={next=>{next.forEach(f=>{if(!initialIds.has(f.id))uploaded.current.add(f.id)});setFiles(next);setDirty(true)}}/>
    <label className="field">공개 여부<select name="published" defaultValue={item?.published??1}><option value={1}>공개 — 학생에게 보여요</option><option value={0}>비공개 — 관리자만 보여요</option></select></label>
    {error&&<p className="error-box" role="alert" tabIndex={-1} ref={errorRef}>{error}</p>}
    <div className="form-actions"><button className="button" type="button" disabled={busy||uploading} onClick={close}>취소</button><button className="button primary" disabled={busy||uploading||(kind==='games'?!unit:!grade)}>{busy?'저장 중…':`${label} 저장`}</button></div>
   </form>
  </Modal>
  {discard&&<Modal title="수정을 취소할까요?" onClose={()=>setDiscard(false)}><div className="confirm-content"><p>저장하지 않은 변경과 이번에 올린 첨부파일이 취소돼요.</p></div><div className="form-actions"><button type="button" className="button" onClick={()=>setDiscard(false)}>계속 수정</button><button type="button" className="button destructive" onClick={()=>{setDiscard(false);void cleanup([...uploaded.current]).finally(onClose)}}>수정 취소</button></div></Modal>}
 </>;
}
