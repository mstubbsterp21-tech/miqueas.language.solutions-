import { useCallback, useState, useRef, useEffect } from "react";
import {
  FeedbackForm,
  InviteUserForm,
} from "./forms";
import DocumentRequestEmailForm from "./DocumentRequestEmailForm";
import OpportunityEmailForm from "./OpportunityEmailForm";
import PortalInterpreterRequestForm, { initialValuesFromAssignment } from "./PortalInterpreterRequestForm";
import { Modal } from "./ui";

export default function WorkflowModals({ controller, actions }) {
  const {
    modal, setModal,
    feedbackDraft, setFeedbackDraft, inviteDraft, setInviteDraft,
    app, workspace, saving, requestTemplateAssignment,
    submitFeedback, inviteUser,
  } = controller;
  const client = workspace?.client?.profile || null;

  const [drafts,setDrafts]=useState({});
  const [notice,setNotice]=useState("");
  const templateId=requestTemplateAssignment?.id||"new";
  const clientId=client?.id;
  const draftKey=JSON.stringify([workspace?.user?.id,clientId,templateId]);
  const queue=useRef(Promise.resolve());
  const request=useRef(actions.requestDraft);
  useEffect(()=>{request.current=actions.requestDraft},[actions.requestDraft]);
  const loaded=Object.hasOwn(drafts,draftKey);
  useEffect(()=>{
    if(modal!=="request"||!clientId||loaded)return;
    let active=true;
    setNotice("");
    request.current({operation:"load",clientId,templateId}).then(({draft})=>{
      if(active)setDrafts(prev=>({...prev,[draftKey]:draft}));
    }).catch(()=>{
      if(active){setDrafts(prev=>({...prev,[draftKey]:null}));setNotice("Draft storage unavailable. Keep this tab open.");}
    });
    return ()=>{active=false};
  },[modal,clientId,templateId,draftKey,loaded]);
  const saveDraft=useCallback(value=>{
    setDrafts(previous=>({...previous,[draftKey]:value}));
    setNotice(value?"Saving draft…":"");
    const operation=value?"save":"discard";
    const task=queue.current.then(()=>request.current({operation,clientId,templateId,draft:value}));
    const done=task.then(()=>{if(queue.current===done)setNotice(value?"Draft saved to your account.":"")})
      .catch(()=>setNotice("Could not update your saved draft. Keep this tab open."));
    queue.current=done;
  },[draftKey,clientId,templateId]);
  return (
    <>
      <Modal open={modal === "request"} close={() => setModal("")} title={requestTemplateAssignment ? "Request this service again" : "Request an interpreter"} wide>
        {client
          ? !loaded ? <p role="status">Checking for a saved draft…</p> : <PortalInterpreterRequestForm draftNotice={notice} key={`${client.id || client.email}:${requestTemplateAssignment?.id || "new"}`} savedDraft={drafts[draftKey]} saveDraft={saveDraft} client={client} source={requestTemplateAssignment ? "client_portal_repeat" : "client_portal"} initialValues={requestTemplateAssignment ? initialValuesFromAssignment(requestTemplateAssignment, client) : undefined} submitLabel={requestTemplateAssignment ? "Submit repeated request" : "Submit request"} onSubmit={(assignment) => actions.createAssignment({ assignment })} />
          : <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm font-bold text-slate-500">Complete your client profile before submitting an Interpreter Request.</div>}
      </Modal>

      <Modal open={modal === "feedback"} close={() => setModal("")} title="Share Feedback">
        <FeedbackForm draft={feedbackDraft} setDraft={setFeedbackDraft} assignments={app?.assignments || []} submit={submitFeedback} saving={saving} />
      </Modal>

      <Modal open={modal === "invite"} close={() => setModal("")} title="Invite a Portal User">
        <InviteUserForm draft={inviteDraft} setDraft={setInviteDraft} submit={inviteUser} saving={saving} />
      </Modal>

      <Modal open={modal === "documentRequest"} close={() => setModal("")} title="Request a Document">
        <DocumentRequestEmailForm controller={controller} />
      </Modal>


      <Modal open={modal === "opportunity"} close={() => setModal("")} title="Publish Assignment Opportunity">
        <OpportunityEmailForm controller={controller} />
      </Modal>
    </>
  );
}
