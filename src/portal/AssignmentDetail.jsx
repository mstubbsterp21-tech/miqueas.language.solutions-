import {authorizationIssue} from "./servicePolicy.js";
import { useRef } from "react";
import { cityState } from "../lib/profileTerms.js";
import AssignmentAdminControls from "./AssignmentAdminControls";
import AssignmentDocumentCenter from "./AssignmentDocumentCenter";
import { AssignmentDetail as CoreAssignmentDetail } from "./views";

export function AssignmentDetail(props) {
  const staffing=useRef(null);
  return (
    <div className="space-y-6">
      <CoreAssignmentDetail staffing={staffing} {...props} />
      {props.role === "admin" && !authorizationIssue(props.assignment) && (props.matchingUnavailable || props.matches) &&
        <section className="match-list" aria-label="Top Interpreter Matches">
          <h2>Top Interpreter Matches</h2>
          {props.matchingUnavailable ? <p>Matching is unavailable. Sync to retry.</p> : props.matches.length ?
            <ol>{props.matches.map(({id,reasons},index)=>{
              const person=props.interpreters.find(row=>row.id===id);
              if(!person) return null;
              return <li key={id}>
                <span>{index+1}</span>
                <div><strong>{[person.first_name,person.last_name].filter(Boolean).join(" ") || "Interpreter"}</strong>
                  <p>{[cityState(person),...reasons].filter(Boolean).join(" · ")}</p>
                </div>
                <button type="button" className="mls-table-control" aria-label={"Select "+person.first_name+" "+person.last_name+" for staffing"} onClick={()=>staffing.current?.(id)}>Select</button>
              </li>;
            })}</ol> : <p>No eligible matches. Check the schedule, open slots, and roster requirements.</p>}
          {props.matches?.length>0 && <p>Confirm availability and qualifications before staffing. Recommendations appear when the opportunity is open.</p>}
        </section>}
      {!(props.role==="interpreter" && props.assignment?.assignment_interpreters?.[0]?.status==="invited") && <details data-assignment-document-center><summary className="cursor-pointer py-3 font-semibold">Assignment files</summary><AssignmentDocumentCenter assignment={props.assignment} role={props.role} /></details>}
      {props.role === "admin" && <details><summary className="cursor-pointer py-3 font-semibold">Manage assignment</summary><AssignmentAdminControls assignment={props.assignment} clients={props.clients || []} actions={props.actions} /></details>}
    </div>
  );
}
