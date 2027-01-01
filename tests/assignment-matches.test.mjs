import test from "node:test";
import assert from "node:assert/strict";
import {rankMatches} from "../api/_shared/assignment-matches.js";
import {normalizePT,cityState} from "../src/lib/profileTerms.js";
import {INTERPRETER_REQUIRED_DOCUMENTS} from "../src/portal/documentRecords.js";
const job={id:"job",delivery_mode:"On-site",service_type:"In-Person Interpreting",language_preferences:"ASL (American Sign Language) | English",city:"Orlando",state:"FL",postal_code:"32801",start_at:"2030-01-07T14:00Z",end_at:"2030-01-07T16:00Z",specialty:"Medical"};
const base={id:"a",clerk_user_id:"one",roster_status:"active",modalities:"ASL",city:"Orlando",state:"Florida",postal_code:"32801",interpreter_documents:INTERPRETER_REQUIRED_DOCUMENTS.map(([document_type])=>({document_type,status:"uploaded"}))};
const rank=(people,assignment=job,others=[])=>rankMatches(assignment,people,others,Date.UTC(2028,0,1));
test("limit five, nearest first, no private fields",()=>{
 const pool=Array.from({length:7},(_,i)=>({...base,id:String(i),postal_code:"32195"}));
 const result=rank([...pool,base]);
 assert.equal(result.length,5);
 assert.equal(result[0].id,"a");
 assert.deepEqual(Object.keys(result[0]),["id","reasons"]);
 assert.equal(rank([{...base,postal_code:"32195",travel_radius:"10 miles"}]).length,0);
 assert.ok(rank([{...base,postal_code:""}])[0].reasons.includes("Same city"));
});
test("eligibility, conflicts and latest document status",()=>{
 for(const patch of [{availability_status:"not_accepting"},{assignment_type_preference:"VRI"},{roster_status:"pending_documentation"},{interpreter_documents:[]},{interpreter_documents:[...base.interpreter_documents,{document_type:"resume",status:"rejected",uploaded_at:"2027-02-01"}]},{interpreter_availability:[{...job,availability_type:"unavailable"}]},{interpreter_availability:[{recurrence_rule:"FREQ=WEEKLY;BYDAY=MO;X-MLS-BLOCK=morning",availability_type:"unavailable"}]}]) assert.equal(rank([{...base,...patch}]).length,0);
 const other={...job,id:"busy",assignment_interpreters:[{interpreter_id:"a",status:"accepted"}]};
 assert.equal(rank([base],job,[other]).length,0);
 assert.equal(rank([base],job,[{...other,start_at:job.end_at,end_at:"2030-01-07T18:00Z"}]).length,1);
 assert.equal(rank([base],{...job,status:"cancelled"}).length,0);
 assert.equal(rank([base],other).length,0);
});
test("remote ignores travel; PT never imputed from ASL",()=>{
 const remote={...job,delivery_mode:"VRI",language_preferences:"PT (ProTactile)"};
 assert.equal(rank([base],remote).length,0);
 const legacy="PTASL (Pro-Tactile ASL)";
 assert.equal(normalizePT(legacy),"PT (ProTactile)");
 assert.equal(rank([{...base,modalities:legacy,postal_code:"10001",travel_radius:"10 miles"}],remote).length,1);
 assert.equal(rank([{...base,technical_readiness_confirmed:"No"}],{...remote,language_preferences:"ASL"}).length,0);
});
test("profile location contains no street",()=>{
 assert.equal(cityState(base),"Orlando, FL");
 assert.equal(cityState({physical_address_text:"123 Example Way, Applelane, FL 32195"}),"Applelane, FL");
 assert.equal(cityState({address_line_1:"123 Example Way"}),"");
});
