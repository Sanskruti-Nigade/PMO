import { store, save } from "./store.js";
// Keeps the original business logic unchanged: S always points at the live workspace state.
const S = new Proxy({}, { get: (_, k) => store.S[k], set: (_, k, v) => { store.S[k] = v; return true; } });
/* ---------- utilities ---------- */
export const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const TODAY=(()=>{const t=new Date();t.setHours(0,0,0,0);return t})();
export const pad=n=>String(n).padStart(2,"0");
export const iso=x=>x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate());
export const parse=s=>{if(!s)return null;const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
export const d=n=>{const x=new Date(TODAY);x.setDate(x.getDate()+n);return iso(x)};
export const addDays=(s,n)=>{const x=parse(s)||new Date(TODAY);x.setDate(x.getDate()+n);return iso(x)};
export const daysTo=s=>s?Math.round((parse(s)-TODAY)/864e5):null;
export const daysSince=s=>s?Math.round((TODAY-parse(s))/864e5):null;
export const monthsSince=s=>s?Math.max(0,Math.floor((TODAY-parse(s))/(864e5*30.44))):0;
export const fdate=s=>{if(!s)return "—";const x=parse(s);return x.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})};
export const money=n=>n==null||n===""?"—":"$"+Math.round(Number(n)).toLocaleString("en-US");
export const kmoney=n=>{n=Number(n)||0;return n>=1e6?"$"+(n/1e6).toFixed(2)+"M":n>=1e3?"$"+Math.round(n/1e3)+"K":"$"+n};
export const uid=p=>p+Math.random().toString(36).slice(2,8);
export const sum=(a,f)=>a.reduce((s,x)=>s+(Number(f(x))||0),0);
export const DUE_SOON=s=>{const n=daysTo(s);return n!=null&&n<0};

/* ---------- seed data ---------- */
export const SERVICE_LINES=[
 {id:"SL1",name:"SAP Service Line",leaders:"Ashutosh Mutsaddi (Sr. VP - SAP)",emails:"ashish.mutsaddi@jadeglobal.com, ashutoshmutsaddi@jadeglobal.com"},
 {id:"SL2",name:"Workday Practice",leaders:"Uday Kharsan (Senior Director)",emails:"uday.kharsan@jadeglobal.com, udaykharsan@jadeglobal.com"},
 {id:"SL3",name:"Data & Analytics",leaders:"Amit Deshpande (VP - Data & Integration Service Line); Manoj Machiwal (Enterprise AI Officer & Head of Data Analytics & Integration); Debasish Jagaty (Director of Data Science & Analytics)",emails:"amitdeshpande@jadeglobal.com, manoj.machiwal@jadeglobal.com, debasish.jagaty@jadeglobal.com"},
 {id:"SL4",name:"Salesforce Practice",leaders:"Raj Danave (SVP - CRM Service Line); Sachin Ghaisas (Enterprise AI Officer & Head of Salesforce); Jagdish Lohar (AVP - Technology Head, Salesforce)",emails:"raj.danave@jadeglobal.com, jagdish.lohar@jadeglobal.com"},
 {id:"SL5",name:"AI & Digital Engineering",leaders:"Shalini Bhojwani (Enterprise AI Officer & Head – AI & Digital Engineering)",emails:""},
 {id:"SL6",name:"Managed Services & Infrastructure",leaders:"Srinivas K Belthur (Head of Managed Services & Infrastructure)",emails:""},
 {id:"SL7",name:"Oracle and NetSuite Practice",leaders:"Pooja Bansal (Head of Oracle and NetSuite)",emails:""},
 {id:"SL8",name:"Enterprise Service Management (ESM)",leaders:"Chuck Stahl (Head of ESM)",emails:"chuckstahl@jadeglobal.com"}
];
export const ACCTS=[
 {id:"A1",name:"DocuSign, Inc.",address:"San Francisco, CA, USA",du:"HiTech Software and Platform",drive:"https://drive.google.com/",custManager:"Jennifer Walsh",domain:"docusign.com",wsr:d(-3),msr:d(-24),qbr:d(-70),status:"Active",
  steps:["BGV Initiated","BGV Letter","CWF Form","Docusign e-Sign","Docusign Credentials","Joss allocation","Docusign application access","Slack Installation","Uploaded profile picture at customer account"]},
 {id:"A2",name:"Indeed, Inc.",address:"Austin, TX, USA",du:"HiTech Software and Platform",drive:"https://drive.google.com/",custManager:"Mark Holloway",domain:"indeed.com",wsr:d(-9),msr:d(-33),qbr:d(-40),status:"Active",
  steps:["BGV Initiated","BGV Letter","CWF Form","Indeed SSO account","Joss allocation","VPN and laptop provisioning","Slack Installation"]},
 {id:"A3",name:"Glassdoor, Inc.",address:"San Francisco, CA, USA",du:"HiTech Software and Platform",drive:"https://drive.google.com/",custManager:"Priya Raman",domain:"glassdoor.com",wsr:d(-5),msr:d(-12),qbr:d(-104),status:"Active",
  steps:["BGV Initiated","BGV Letter","CWF Form","Okta access","Joss allocation","GitHub access","Slack Installation"]},
 {id:"A4",name:"Pandora Media, LLC",address:"Oakland, CA, USA",du:"HiTech Software and Platform",drive:"https://drive.google.com/",custManager:"Chris Delgado",domain:"pandora.com",wsr:d(-2),msr:d(-18),qbr:d(-55),status:"Active",
  steps:["BGV Initiated","BGV Letter","CWF Form","SiriusXM network access","Joss allocation","Jira and Confluence access","Slack Installation"]}
];
export const HOLI=[["New Year's Day","2027-01-01"],["Martin Luther King Jr. Day","2027-01-18"],["Presidents' Day","2027-02-15"],["Memorial Day","2026-05-25"],["Memorial Day","2027-05-31"],["Juneteenth","2026-06-19"],["Independence Day (observed)","2026-07-03"],["Labor Day","2026-09-07"],["Labor Day","2027-09-06"],["Thanksgiving","2026-11-26"],["Day after Thanksgiving","2026-11-27"],["Christmas Eve","2026-12-24"],["Christmas Day","2026-12-25"],["Thanksgiving","2027-11-25"],["Christmas Day","2027-12-24"]];
export function seed(){
 const S={v:1,config:{hoursPerDay:8,defaultTA:"Amit Thakur",taEmail:"amit.thakur@jadeglobal.com",duLeader:"Ashish Vishwakarma",gdHead:"Raja Sekhar",deliveryOps:"delivery.operations@jadeglobal.com",renewalWindow:60,complianceDays:7,portfolios:"HiTech Software and Platform, Enterprise Applications, Data & AI, Healthcare and Life Sciences, Manufacturing"}};
 S.accounts=ACCTS.map(a=>({...a}));
 S.serviceLines=SERVICE_LINES.map(x=>({...x}));
 S.holidays=[];S.accounts.forEach(a=>HOLI.forEach(([n,dt])=>S.holidays.push({id:uid("H"),customer:a.name,name:n,date:dt})));
 S.holidays.push({id:uid("H"),customer:"DocuSign, Inc.",name:"DocuSign Recharge Day",date:"2026-12-28"});
 const AN=id=>S.accounts.find(a=>a.id===id).name;
 S.projects=[
  {id:"P1",customer:AN("A1"),sow:"DocuSign CLM Managed Services FY27",type:"Managed Service",start:d(-200),end:d(25),funding:1250000,burned:1080000,shortClosure:0,oppId:"OPP-24811",pm:"Sneha Joshi",em:"Rohit Kulkarni",costVar:3,schedVar:2,scopeVar:1,marginVar:4,ragOverride:"Auto",status:"Active",statusNote:"Renewal SOW in customer legal review.",lastUpdate:d(-2)},
  {id:"P2",customer:AN("A1"),sow:"DocuSign Salesforce CPQ Enhancements",type:"T&M",start:d(-120),end:d(150),funding:640000,burned:300000,shortClosure:40000,oppId:"OPP-25102",pm:"Sneha Joshi",em:"Rohit Kulkarni",costVar:6,schedVar:4,scopeVar:2,marginVar:8,ragOverride:"Auto",status:"Active",statusNote:"Two backfills pending; margin dip due to onshore architect.",lastUpdate:d(-9)},
  {id:"P3",customer:AN("A1"),sow:"DocuSign AI Agent PoC",type:"Investment",start:d(-30),end:d(45),funding:60000,burned:28000,shortClosure:0,oppId:"INV-0091",pm:"Sahil Gupta",em:"Rohit Kulkarni",costVar:12,schedVar:6,scopeVar:4,marginVar:0,ragOverride:"Auto",status:"Active",statusNote:"Model evaluation slipping; extra GPU spend.",lastUpdate:d(-5)},
  {id:"P4",customer:AN("A2"),sow:"Indeed Workday HCM Capacity Pod",type:"Managed Capacity",start:d(-300),end:d(55),funding:980000,burned:870000,shortClosure:25000,oppId:"OPP-23377",pm:"Kavya Shetty",em:"Arjun Reddy",costVar:4,schedVar:7,scopeVar:3,marginVar:5,ragOverride:"Auto",status:"Active",statusNote:"Q1 release scope under discussion.",lastUpdate:d(-3)},
  {id:"P5",customer:AN("A2"),sow:"Indeed Data Platform Modernization",type:"T&M",start:d(-60),end:d(300),funding:720000,burned:140000,shortClosure:0,oppId:"OPP-25540",pm:"Emily Carter",em:"Arjun Reddy",costVar:2,schedVar:1,scopeVar:3,marginVar:2,ragOverride:"Auto",status:"Active",statusNote:"On track.",lastUpdate:d(-4)},
  {id:"P6",customer:AN("A3"),sow:"Glassdoor Platform Engineering MS",type:"Managed Service",start:d(-150),end:d(215),funding:1100000,burned:520000,shortClosure:0,oppId:"OPP-24990",pm:"Neha Kapoor",em:"Suresh Menon",costVar:11,schedVar:5,scopeVar:6,marginVar:9,ragOverride:"Auto",status:"Active",statusNote:"Unplanned P1 incidents increased on-call cost.",lastUpdate:d(-12)},
  {id:"P7",customer:AN("A4"),sow:"Pandora Ad-Tech QA Capacity",type:"Managed Capacity",start:d(-90),end:d(12),funding:410000,burned:395000,shortClosure:0,oppId:"OPP-24402",pm:"Ashwin Kumar",em:"Ashwin Kumar",costVar:2,schedVar:3,scopeVar:1,marginVar:3,ragOverride:"Auto",status:"Active",statusNote:"Extension request sent to Chris Delgado.",lastUpdate:d(-1)},
  {id:"P8",customer:AN("A4"),sow:"Pandora ServiceNow ESM Rollout",type:"T&M",start:d(-20),end:d(340),funding:300000,burned:25000,shortClosure:0,oppId:"OPP-25811",pm:"Lauren Mitchell",em:"Ashwin Kumar",costVar:1,schedVar:2,scopeVar:0,marginVar:1,ragOverride:"Auto",status:"Active",statusNote:"Discovery complete.",lastUpdate:d(-1)}
 ];
 S.projects.forEach(p=>{p.hpd=8;p.effort=calcEffort(p,S).hours});
 const R=[
 ["Rohit","Kulkarni","A1","P1","C2","Engagement Manager","FTE","Pune","Managed Services & Infrastructure",42,68,-420,168,60],
 ["Sneha","Joshi","A1","P1","C1","Project Manager","FTE","Pune","Managed Services & Infrastructure",34,55,-380,132,48],
 ["Vikram","Patil","A1","P1","B2","Tech Lead","FTE","Hyderabad","Managed Services & Infrastructure",28,45,-300,108,36],
 ["Ananya","Deshmukh","A1","P1","B1","Sr. Developer","FTE","Pune","Managed Services & Infrastructure",22,38,-250,72,24],
 ["Karan","Mehta","A1","P1","A2","Developer","CTC","Pune","Managed Services & Infrastructure",18,32,-180,40,12],
 ["Priya","Nair","A1","P1","A1","Support Engineer","FTE","Hyderabad","Managed Services & Infrastructure",14,28,-26,18,6],
 ["Daniel","Brooks","A1","P2","C1","Salesforce Architect","FTE","US","Salesforce Practice",88,135,-120,180,96],
 ["Aditya","Kale","A1","P2","B2","Salesforce Developer","FTE","Pune","Salesforce Practice",27,48,-118,96,40],
 ["Meera","Iyer","A1","P2","A2","Salesforce Developer","CTC","Hyderabad","Salesforce Practice",19,36,-100,36,18],
 ["Sahil","Gupta","A1","P3","B1","AI Engineer","FTE","Pune","AI & Digital Engineering",24,0,-30,60,14],
 ["Tanvi","Rao","A1","P3","A1","Data Scientist","FTE","Pune","Data & Analytics",15,0,-28,20,8],
 ["Arjun","Reddy","A2","P4","C1","Engagement Manager","FTE","Hyderabad","Workday Practice",36,60,-500,150,72],
 ["Kavya","Shetty","A2","P4","B2","Project Manager","FTE","Hyderabad","Workday Practice",29,50,-290,100,54],
 ["Nikhil","Jain","A2","P4","B1","Workday Integration Developer","FTE","Pune","Workday Practice",23,42,-260,70,30],
 ["Pooja","Sawant","A2","P4","A2","Workday Analyst","CTC","Pune","Workday Practice",17,33,-150,34,14],
 ["Emily","Carter","A2","P5","C1","Data Architect","FTE","Canada","Data & Analytics",70,115,-58,160,84],
 ["Rahul","Verma","A2","P5","B1","Data Engineer","FTE","Pune","Data & Analytics",22,40,-55,62,20],
 ["Ishaan","Bhat","A2","P5","A1","Data Engineer","CTC","Hyderabad","Data & Analytics",14,30,-12,22,10],
 ["Suresh","Menon","A3","P6","C2","Engagement Manager","FTE","Pune","AI & Digital Engineering",45,70,-150,190,40],
 ["Neha","Kapoor","A3","P6","B2","Project Manager","FTE","Pune","AI & Digital Engineering",29,48,-148,110,50],
 ["Omkar","Pawar","A3","P6","A2","Developer","FTE","Pune","AI & Digital Engineering",17,34,-140,30,12],
 ["Riya","Saxena","A3","P6","A1","QA Engineer","FTE","Hyderabad","AI & Digital Engineering",13,27,-60,14,4],
 ["Michael","Tran","A3","P6","B2","Cloud Engineer","CTC","US","Managed Services & Infrastructure",75,110,-100,120,48],
 ["Ashwin","Kumar","A4","P7","B2","QA Lead","FTE","Hyderabad","Managed Services & Infrastructure",27,46,-90,100,36],
 ["Shruti","Kulkarni","A4","P7","A2","QA Engineer","FTE","Hyderabad","Managed Services & Infrastructure",16,31,-88,30,10],
 ["Varun","Singh","A4","P7","A1","QA Engineer","CTC","Pune","Managed Services & Infrastructure",13,26,-80,16,6],
 ["Lauren","Mitchell","A4","P8","C1","ESM Consultant","FTE","US","Enterprise Service Management (ESM)",85,130,-20,150,72],
 ["Deepak","Yadav","A4","P8","B1","ServiceNow Developer","FTE","Pune","Enterprise Service Management (ESM)",22,40,-18,64,28]];
 const EM={A1:"Rohit Kulkarni",A2:"Arjun Reddy",A3:"Suresh Menon",A4:"Ashwin Kumar"};
 const vendors=["TechServe Staffing – Neha Rao, +91 98220 11223, neha@techserve.in","Quadrant Talent – Sameer Kulkarni, +91 99230 44556, sameer@quadranttalent.com"];
 S.resources=R.map((r,i)=>{
  const a=S.accounts.find(x=>x.id===r[2]);const p=S.projects.find(x=>x.id===r[3]);
  const ctc=r[6]==="CTC";
  return {id:"R"+(100+i),empId:"JG"+(21040+i*7),first:r[0],last:r[1],portfolio:"HiTech Software and Platform",duLeader:"Ashish Vishwakarma",customer:a.name,projectId:p.id,grade:r[4],role:r[5],empType:r[6],location:r[7],serviceLine:r[8],costRate:r[9],billRate:r[10],projStart:d(r[11]),projEnd:p.end,itExpJoin:r[12],relExpJoin:r[13],status:"Active",customerManager:a.custManager,supervisor:EM[r[2]]===r[0]+" "+r[1]?"Ashish Vishwakarma":EM[r[2]],
   customerEmpId:"C"+(70100+i*13),phone:"+91 98"+String(22000000+i*137911).slice(0,8),emergencyContact:(i%7===5||r[11]>-15)?"":"Parent, +91 97"+String(30000000+i*91357).slice(0,8),
   customerAsset:i%3===0?"Yes":"No",jadeTA:ctc?"Amit Thakur":"",vendor:ctc?vendors[i%2]:"",jadeEmail:(r[0]+"."+r[1]).toLowerCase()+"@jadeglobal.com",custEmail:(r[0][0]+r[1]).toLowerCase()+"@"+a.domain,address:r[7]==="US"?"California, USA":r[7]==="Canada"?"Toronto, Canada":r[7]+", India",
   rating:[4,5,4,3,4,4,5][i%7],feedback:["Strong ownership","Customer appreciation in QBR","Reliable delivery","Needs closer mentoring","Good communication"][i%5],
   releaseReason:"",releaseDate:"",offboarded:"",onb:Object.fromEntries(a.steps.map((s,k)=>[s,r[11]<-40||k<3]))};
 });
 const rel=(name,reason,days,off)=>{const x=S.resources.find(r=>r.first+" "+r.last===name);x.status="Inactive";x.releaseReason=reason;x.releaseDate=d(days);x.projEnd=d(days);x.offboarded=off};
 rel("Meera Iyer","Performance",-6,"No");rel("Varun Singh","Ramp-down",-20,"Yes");
 S.trainings=[];
 const T=(c,n,src)=>S.trainings.push({id:uid("T"),customer:c,name:n,source:src,dueDays:30,def:"Yes",allocAll:false,realloc:false});
 T("DocuSign, Inc.","Jira Training","Customer LMS");T("DocuSign, Inc.","AI Training","Jade Academy");T("DocuSign, Inc.","Induction Training","Customer LMS");
 T("Indeed, Inc.","Indeed Security Awareness","Customer LMS");T("Indeed, Inc.","Induction Training","Customer LMS");
 T("Glassdoor, Inc.","Secure Coding Essentials","Udemy Business");T("Glassdoor, Inc.","Induction Training","Customer LMS");
 T("Pandora Media, LLC","Data Privacy Essentials","Customer LMS");T("Pandora Media, LLC","Induction Training","Customer LMS");
 S.trainings.push({id:uid("T"),customer:"DocuSign, Inc.",name:"Prompt Engineering for Developers",source:"Jade Academy",dueDays:45,def:"No",allocAll:false,realloc:false});
 S.assign=[];
 S.resources.filter(r=>r.status==="Active").forEach((r,i)=>S.trainings.filter(t=>t.customer===r.customer&&t.def==="Yes").forEach((t,k)=>{
  const due=addDays(r.projStart,t.dueDays);const old=daysTo(due)<0;
  const st=old?((i+k)%5===0?"In progress":"Completed"):((i+k)%3===0?"In progress":"Not started");
  S.assign.push({id:uid("TA"),resourceId:r.id,trainingId:t.id,assigned:r.projStart,due,status:st,completedOn:st==="Completed"?addDays(due,-5):""});
 }));
 S.escalations=[
  {id:uid("E"),account:"Glassdoor, Inc.",title:"Repeated P1 incidents on search indexing service",severity:"High",raisedBy:"Priya Raman",date:d(-8),owner:"Suresh Menon",status:"In progress",actions:"RCA shared; on-call rota strengthened; weekly incident review with customer."},
  {id:uid("E"),account:"DocuSign, Inc.",title:"CPQ release slipped by two sprints",severity:"Medium",raisedBy:"Jennifer Walsh",date:d(-15),owner:"Sneha Joshi",status:"Open",actions:"Recovery plan with two additional developers; backfill pending."},
  {id:uid("E"),account:"Indeed, Inc.",title:"Delayed onboarding of data engineers",severity:"Medium",raisedBy:"Mark Holloway",date:d(-30),owner:"Arjun Reddy",status:"Resolved",actions:"BGV vendor escalated; SLA agreed at 5 days."}];
 S.raid=[
  {id:uid("RD"),account:"DocuSign, Inc.",type:"Risk",desc:"CLM renewal SOW may not be signed before current end date",impact:"High",owner:"Rohit Kulkarni",due:d(10),status:"Open"},
  {id:uid("RD"),account:"Indeed, Inc.",type:"Dependency",desc:"Workday tenant refresh needed from customer IT before Q1 release",impact:"Medium",owner:"Kavya Shetty",due:d(14),status:"Open"},
  {id:uid("RD"),account:"Glassdoor, Inc.",type:"Issue",desc:"On-call effort exceeding SOW assumption by 18%",impact:"High",owner:"Neha Kapoor",due:d(5),status:"Open"},
  {id:uid("RD"),account:"Pandora Media, LLC",type:"Assumption",desc:"Customer provides ServiceNow sub-prod instance by sprint 2",impact:"Low",owner:"Lauren Mitchell",due:d(20),status:"Open"}];
 S.demand=[
  {id:uid("DM"),account:"DocuSign, Inc.",role:"Salesforce Developer",skill:"CPQ, Apex",requested:d(-75),months:6,monthlyRev:6900,status:"Lost",lostReason:"No matching profile in time"},
  {id:uid("DM"),account:"Indeed, Inc.",role:"Data Engineer",skill:"Snowflake, dbt",requested:d(-60),months:9,monthlyRev:7000,status:"Lost",lostReason:"Delayed onboarding"},
  {id:uid("DM"),account:"Glassdoor, Inc.",role:"SRE",skill:"Kubernetes, Datadog",requested:d(-50),months:12,monthlyRev:8200,status:"Lost",lostReason:"Rate mismatch"},
  {id:uid("DM"),account:"Pandora Media, LLC",role:"QA Automation Engineer",skill:"Playwright",requested:d(-40),months:6,monthlyRev:5300,status:"Lost",lostReason:"Customer budget cut"},
  {id:uid("DM"),account:"DocuSign, Inc.",role:"ML Engineer",skill:"LLM ops",requested:d(-20),months:6,monthlyRev:9600,status:"Open",lostReason:""},
  {id:uid("DM"),account:"Indeed, Inc.",role:"Workday Consultant",skill:"Payroll",requested:d(-35),months:12,monthlyRev:8600,status:"Fulfilled",lostReason:""},
  {id:uid("DM"),account:"Glassdoor, Inc.",role:"Frontend Developer",skill:"React",requested:d(-90),months:6,monthlyRev:5900,status:"Lost",lostReason:"Lost to competitor"}];
 S.gdPrograms=[
  {id:uid("G"),category:"AI-led",name:"Methodology Streamlining",objective:"Standardize the delivery lifecycle around AI-led ISV frameworks",team:"SL & Practice Leaders",target:"2026-12-31",rag:"Green",risks:"No blockers"},
  {id:uid("G"),category:"AI-led",name:"AI Rollout across GD Accounts Ph1",objective:"Default AI-embedded delivery across GD accounts",team:"DU Leaders, Vinit V., Team iLabs",target:"2026-12-31",rag:"Amber",risks:"3 DPG accounts lack execution plans; 5 show no client-side AI progress; tracking system pending for 5 AI KPIs"},
  {id:uid("G"),category:"AI-led",name:"AI-First Managed Services Ph1",objective:"Deploy JadeEnsemble/Kanverse agentic automation to replace reactive ticketing",team:"Prosenjit B., Manoj M., Vinit V., Sanad J., KK, Shreenivas C., Vijay N., Vidya K., Rajesh N., Sanjay K., Eshant M., Cheriyan",target:"2026-12-31",rag:"Amber",risks:"12 use cases on hold; assessment done for 2 of 7 alt apps (Keycloak, OpenVPN); 5 still remain"},
  {id:uid("G"),category:"Business opportunities",name:"Margin Improvement Drive",objective:"Close the 2% account margin gap across all GD accounts",team:"DU Leaders, Surya K., Sagar V.",target:"End of Q3",rag:"Amber",risks:"Timesheet-based revenue & margin reporting in UAT; DU leaders yet to call out specific margin tasks"},
  {id:uid("G"),category:"Operational excellence",name:"JOSS Process Optimization",objective:"Backlog-led enhancements to remove manual effort and secure data accuracy",team:"Rajesh N., Ameet M.",target:"End of Q3",rag:"Green",risks:"No blockers"},
  {id:uid("G"),category:"Thought leadership",name:"JadeNOVA",objective:"Grow market presence through internal and external thought leadership",team:"Murty K., Ashish V., Atharv B., Bhagyashri K., Pratik M., Sanskruti N., Shambhavi C.",target:"2026-12-31",rag:"Green",risks:"No blockers"},
  {id:uid("G"),category:"Brand & governance",name:"Security & Compliance TF",objective:"Enforce task force standards to close compliance gaps and protect revenue",team:"Praveen T., Munish C., Aman A., Suyog D., Parthiv M., Sanjay K., Sanjay Karmarkar",target:"2026-10-31",rag:"Green",risks:"No blockers"},
  {id:uid("G"),category:"Operational excellence",name:"SOW Standardization",objective:"AI-driven templates to speed reviews & reduce financial risk",team:"Karin M., Deeparoop H., Amit D., Anisha A., Sanjay S.",target:"2026-11-02",rag:"Green",risks:"No blockers"}];
 S.acctInit=[
  {id:uid("AI"),account:"DocuSign, Inc.",name:"AI rollout plan",owner:"Rohit Kulkarni",status:"Copilot enabled for 9 of 11 engineers; test-case generation pilot live",rag:"Green",link:"https://docs.google.com/spreadsheets/",target:"2026-12-31"},
  {id:uid("AI"),account:"Indeed, Inc.",name:"AI rollout plan",owner:"Arjun Reddy",status:"Customer approval for AI tools pending",rag:"Amber",link:"https://docs.google.com/spreadsheets/",target:"2026-12-31"},
  {id:uid("AI"),account:"Glassdoor, Inc.",name:"Margin improvement",owner:"Suresh Menon",status:"Pyramid correction: replace 1 senior with 2 juniors; target +2.5%",rag:"Amber",link:"",target:"2027-03-31"},
  {id:uid("AI"),account:"Pandora Media, LLC",name:"Margin improvement",owner:"Ashwin Kumar",status:"Automation suite reduces manual regression by 40%",rag:"Green",link:"",target:"2027-01-31"}];
 S.csat=[
  {id:uid("CS"),account:"DocuSign, Inc.",date:d(-40),respondent:"Jennifer Walsh",score:4.4,feedback:"Responsive team; want faster CPQ releases",actions:"Add 2 developers; sprint demo cadence",actionStatus:"In progress"},
  {id:uid("CS"),account:"Indeed, Inc.",date:d(-75),respondent:"Mark Holloway",score:4.1,feedback:"Onboarding delays affected Q3",actions:"BGV SLA with vendor",actionStatus:"Done"},
  {id:uid("CS"),account:"Glassdoor, Inc.",date:d(-100),respondent:"Priya Raman",score:3.6,feedback:"Incident handling needs improvement",actions:"On-call rota and RCA template",actionStatus:"In progress"},
  {id:uid("CS"),account:"Pandora Media, LLC",date:d(-60),respondent:"Chris Delgado",score:4.6,feedback:"Great QA coverage",actions:"—",actionStatus:"Done"}];
 S.stakeholders=[
  {id:uid("SK"),account:"DocuSign, Inc.",name:"Jennifer Walsh",title:"Director, Business Systems",role:"Sponsor",email:"jennifer.walsh@docusign.com",phone:"+1 415 555 0142"},
  {id:uid("SK"),account:"Indeed, Inc.",name:"Mark Holloway",title:"Sr. Manager, HR Technology",role:"Decision maker",email:"mholloway@indeed.com",phone:"+1 512 555 0110"},
  {id:uid("SK"),account:"Glassdoor, Inc.",name:"Priya Raman",title:"Head of Platform Engineering",role:"Sponsor",email:"priya.raman@glassdoor.com",phone:"+1 415 555 0188"},
  {id:uid("SK"),account:"Pandora Media, LLC",name:"Chris Delgado",title:"QA Director",role:"Decision maker",email:"cdelgado@pandora.com",phone:"+1 510 555 0127"}];
 S.mail=[{id:uid("M"),dir:"out",date:d(-1),to:"meera.iyer@jadeglobal.com",subject:"Customer offboarding pending for Meera Iyer",body:"Reminder: customer offboarding is not complete for Meera Iyer (DocuSign, Inc.)."}];
 return S;
}
/* ---------- domain logic ---------- */
export function calcEffort(p,st){st=st||S;const s=parse(p.start),e=parse(p.end);if(!s||!e||e<s)return{days:0,hol:0,hours:0};
 const hs=new Set(st.holidays.filter(h=>h.customer===p.customer).map(h=>h.date));let days=0,hol=0;const x=new Date(s);
 while(x<=e){const w=x.getDay();if(w!==0&&w!==6){if(hs.has(iso(x)))hol++;else days++}x.setDate(x.getDate()+1)}
 const hpd=Number(p.hpd)||st.config.hoursPerDay;return{days,hol,hours:days*hpd}}
export function ragOf(p){if(p.ragOverride&&p.ragOverride!=="Auto")return p.ragOverride;const m=Math.max(...["costVar","schedVar","scopeVar","marginVar"].map(k=>Math.abs(Number(p[k])||0)));return m<5?"Green":m<=10?"Amber":"Red"}
export const rname=r=>r.first+" "+r.last;
export const proj=id=>S.projects.find(p=>p.id===id);
export const band=g=>/^C|^D/.test(g)?"Senior":/^B/.test(g)?"Mid":"Junior";
export const isBillable=r=>{const p=proj(r.projectId);return p&&p.type!=="Investment"};
export const active=()=>S.resources.filter(r=>r.status==="Active");
export const marginOf=r=>Number(r.billRate)>0?Math.round((r.billRate-r.costRate)/r.billRate*1000)/10:null;
export function onbStatus(r){const a=S.accounts.find(x=>x.name===r.customer);if(!a)return"—";const n=a.steps.length,done=a.steps.filter(s=>r.onb&&r.onb[s]).length;return done===n?"Complete":done+" of "+n+" done"}
export const slEmails=name=>{const s=S.serviceLines.find(x=>x.name===name);return s&&s.emails?s.emails:(s?s.leaders.split(";")[0].replace(/\(.*\)/,"").trim():"")};
export function needsUpdate(p){return (p.type==="Managed Service"||p.type==="T&M")&&p.status==="Active"&&daysSince(p.lastUpdate)>S.config.complianceDays}
export function compliance(){const set=S.projects.filter(p=>(p.type==="Managed Service"||p.type==="T&M")&&p.status==="Active");const ok=set.filter(p=>!needsUpdate(p)).length;return{total:set.length,ok,pct:set.length?Math.round(ok/set.length*100):100}}
export const renewals=()=>S.projects.filter(p=>p.status==="Active"&&daysTo(p.end)!=null&&daysTo(p.end)>=0&&daysTo(p.end)<=S.config.renewalWindow).sort((a,b)=>a.end.localeCompare(b.end));
export const overdueTrain=()=>S.assign.filter(a=>a.status!=="Completed"&&daysTo(a.due)<0&&(S.resources.find(r=>r.id===a.resourceId)||{}).status==="Active");
export const offboardPending=()=>S.resources.filter(r=>r.status==="Inactive"&&r.offboarded!=="Yes");
export const missingEmergency=()=>active().filter(r=>!r.emergencyContact);
export const govOverdue=()=>{const o=[];S.accounts.forEach(a=>{if(daysSince(a.wsr)>7)o.push([a,"WSR"]);if(daysSince(a.msr)>31)o.push([a,"MSR"]);if(daysSince(a.qbr)>92)o.push([a,"QBR"])});return o};
export function mail(to,subject,body,dir){S.mail.unshift({id:uid("M"),dir:dir||"out",date:iso(TODAY),to,subject,body})}
export function assignDefaults(r){const t=S.trainings.filter(t=>t.customer===r.customer&&t.def==="Yes");let n=0;
 t.forEach(t=>{if(!S.assign.some(a=>a.resourceId===r.id&&a.trainingId===t.id&&a.status!=="Completed")){S.assign.push({id:uid("TA"),resourceId:r.id,trainingId:t.id,assigned:iso(TODAY),due:addDays(iso(TODAY),Number(t.dueDays)||30),status:"Not started",completedOn:""});n++}});return{n,names:t.map(x=>x.name)}}
export function allocateToAll(t){let n=0;active().filter(r=>r.customer===t.customer).forEach(r=>{if(!S.assign.some(a=>a.resourceId===r.id&&a.trainingId===t.id)){S.assign.push({id:uid("TA"),resourceId:r.id,trainingId:t.id,assigned:iso(TODAY),due:addDays(iso(TODAY),Number(t.dueDays)||30),status:"Not started",completedOn:""});n++}});return n}
export function reallocate(t){let n=0;active().filter(r=>r.customer===t.customer).forEach(r=>{const mine=S.assign.filter(a=>a.resourceId===r.id&&a.trainingId===t.id);
 const recent=mine.some(a=>a.status==="Completed"&&daysSince(a.completedOn)<=30);const open=mine.some(a=>a.status!=="Completed");
 if(!recent&&!open){S.assign.push({id:uid("TA"),resourceId:r.id,trainingId:t.id,assigned:iso(TODAY),due:addDays(iso(TODAY),Number(t.dueDays)||30),status:"Not started",completedOn:"",refresher:true});n++}});return n}
export function deactivate(r,reason,date,notes){r.status="Inactive";r.releaseReason=reason;r.releaseDate=date;r.projEnd=date;r.offboarded="No";if(notes)r.feedback=(r.feedback?r.feedback+" | ":"")+"Release note: "+notes;
 const body=`${rname(r)} (${r.empId}, ${r.role}, ${r.grade}) is released from ${r.customer} effective ${fdate(date)}.\nReason: ${reason}${notes?"\nNotes: "+notes:""}\nPlease complete customer offboarding.`;
 if(r.empType==="FTE"){mail([slEmails(r.serviceLine),S.config.deliveryOps].filter(Boolean).join(", "),"Resource release: "+rname(r)+" ("+r.customer+")",body)}
 else{mail((r.jadeTA||S.config.defaultTA)+" <"+S.config.taEmail+">","CTC release: "+rname(r)+" ("+r.customer+")",body+"\nVendor: "+r.vendor)}
 save()}

/* ---------- entity schemas ---------- */
export const acctNames=()=>S.accounts.map(a=>a.name);
export const portfolios=()=>S.config.portfolios.split(",").map(s=>s.trim()).filter(Boolean);
export const ENT={
 accounts:{title:"Account",fields:[
  {k:"name",label:"Customer name",req:1},{k:"address",label:"Customer address"},{k:"du",label:"DU name",type:"select",opts:portfolios},
  {k:"drive",label:"Google Drive link",type:"url"},{k:"custManager",label:"Customer manager"},{k:"domain",label:"Customer email domain"},
  {k:"status",label:"Status",type:"select",opts:["Active","Inactive"],def:"Active"}],
  afterCreate:a=>{a.steps=["BGV Initiated","BGV Letter","CWF Form","Joss allocation","Slack Installation"];a.wsr="";a.msr="";a.qbr=""}},
 projects:{title:"Project",fields:[
  {k:"customer",label:"Customer name",type:"select",opts:acctNames,req:1,group:"SOW"},{k:"sow",label:"SOW name",req:1,group:"SOW"},
  {k:"type",label:"Project type",type:"select",opts:["Managed Service","Managed Capacity","T&M","Investment"],req:1,group:"SOW"},
  {k:"start",label:"SOW start date",type:"date",req:1,group:"SOW"},{k:"end",label:"SOW end date",type:"date",req:1,group:"SOW"},
  {k:"hpd",label:"Per day hours",type:"number",def:()=>S.config.hoursPerDay,help:"Default from global settings",group:"SOW"},
  {k:"effort",label:"Total estimated effort (hours)",type:"computed",calc:"effort",group:"SOW"},
  {k:"oppId",label:"Opportunity ID",group:"SOW"},{k:"status",label:"Current status",type:"select",opts:["Active","On hold","Closed","Pipeline"],def:"Active",group:"SOW"},
  {k:"funding",label:"Total funding amount (USD)",type:"number",req:1,group:"Financials"},{k:"burned",label:"Consumed to date (USD)",type:"number",def:0,group:"Financials"},
  {k:"shortClosure",label:"Tentative short closure (USD)",type:"number",def:0,group:"Financials"},
  {k:"pm",label:"Project manager",group:"Governance"},{k:"em",label:"Engagement manager",group:"Governance"},{k:"lastUpdate",label:"Last status update",type:"date",def:()=>iso(TODAY),group:"Governance"},
  {k:"costVar",label:"Cost deviation %",type:"number",def:0,group:"RAG inputs"},{k:"schedVar",label:"Schedule deviation %",type:"number",def:0,group:"RAG inputs"},
  {k:"scopeVar",label:"Scope deviation %",type:"number",def:0,group:"RAG inputs"},{k:"marginVar",label:"Margin deviation %",type:"number",def:0,group:"RAG inputs"},
  {k:"ragOverride",label:"RAG status",type:"select",opts:["Auto","Green","Amber","Red"],def:"Auto",help:"Auto: under 5% Green, 5–10% Amber, over 10% Red",group:"RAG inputs"},
  {k:"statusNote",label:"Status summary",type:"textarea",wide:1,group:"Governance"}],
  beforeSave:p=>{p.hpd=Number(p.hpd)||S.config.hoursPerDay;p.effort=calcEffort(p).hours},
  validate:p=>parse(p.end)<parse(p.start)?"SOW end date must be after the start date.":""},
 resources:{title:"Resource",fields:[
  {k:"first",label:"Resource first name",req:1,group:"Person"},{k:"last",label:"Resource last name",req:1,group:"Person"},{k:"empId",label:"Emp. ID",req:1,group:"Person"},
  {k:"empType",label:"Employee type",type:"select",opts:["FTE","CTC"],req:1,group:"Person"},{k:"grade",label:"Resource grade",type:"select",opts:["A1","A2","B1","B2","C1","C2","D1"],req:1,group:"Person",help:"A Junior, B Mid, C/D Senior"},
  {k:"location",label:"Location",type:"select",opts:["Pune","Hyderabad","Canada","US"],group:"Person"},{k:"jadeEmail",label:"Jade email address",type:"email",group:"Person"},
  {k:"phone",label:"Phone number",group:"Person"},{k:"emergencyContact",label:"Emergency contact",group:"Person",help:"Requested by email automatically when empty"},{k:"address",label:"Address",group:"Person",wide:1},
  {k:"portfolio",label:"Portfolio name",type:"select",opts:portfolios,group:"Assignment",def:"HiTech Software and Platform"},{k:"duLeader",label:"DU leader",group:"Assignment",def:()=>S.config.duLeader},
  {k:"customer",label:"Customer name",type:"select",opts:acctNames,req:1,group:"Assignment"},{k:"projectId",label:"Project name",type:"select",opts:f=>S.projects.filter(p=>!f||!f.customer||p.customer===f.customer).map(p=>[p.id,p.sow]),req:1,group:"Assignment"},
  {k:"projectType",label:"Project type",type:"computed",calc:"ptype",group:"Assignment"},{k:"role",label:"Resource role",req:1,group:"Assignment"},
  {k:"projStart",label:"Project start date",type:"date",req:1,def:()=>iso(TODAY),group:"Assignment"},{k:"projEnd",label:"Project end date",type:"date",group:"Assignment"},
  {k:"status",label:"Status",type:"select",opts:["Active","Inactive"],def:"Active",group:"Assignment"},{k:"serviceLine",label:"Service line",type:"select",opts:()=>S.serviceLines.map(s=>s.name),req:1,group:"Assignment"},
  {k:"supervisor",label:"Supervisor / SDM",group:"Assignment"},{k:"customerManager",label:"Customer manager",group:"Assignment"},
  {k:"costRate",label:"Cost rate (USD/hr)",type:"number",group:"Commercials"},{k:"billRate",label:"Bill rate (USD/hr)",type:"number",group:"Commercials"},{k:"margin",label:"Profit margin",type:"computed",calc:"margin",group:"Commercials"},
  {k:"jadeTA",label:"Jade TA for CTC resource",group:"Commercials",help:"Required for CTC; defaults from global settings"},{k:"vendor",label:"Vendor name and contact",group:"Commercials",wide:1,help:"Required for CTC"},
  {k:"itExpJoin",label:"Total IT experience at joining (months)",type:"number",group:"Experience"},{k:"relExpJoin",label:"Relevant experience at joining (months)",type:"number",group:"Experience"},
  {k:"itExpToday",label:"Total IT experience today (months)",type:"computed",calc:"itToday",group:"Experience"},{k:"relExpToday",label:"Relevant experience today (months)",type:"computed",calc:"relToday",group:"Experience"},
  {k:"customerEmpId",label:"Customer emp ID",group:"Customer"},{k:"custEmail",label:"Customer email address",type:"email",group:"Customer"},{k:"customerAsset",label:"Customer asset",type:"select",opts:["No","Yes"],group:"Customer"},
  {k:"onbStatus",label:"Customer onboarding status",type:"computed",calc:"onb",group:"Customer"},{k:"rating",label:"Resource rating (1–5)",type:"number",group:"Customer"},{k:"feedback",label:"Feedback",group:"Customer",wide:1},
  {k:"releaseReason",label:"Release reason",group:"Release",ro:1},{k:"releaseDate",label:"Release date",type:"date",group:"Release",ro:1},{k:"offboarded",label:"Customer offboarding completed",type:"select",opts:["","No","Yes"],group:"Release"}],
  validate:r=>r.empType==="CTC"&&(!r.jadeTA||!r.vendor)?"For CTC resources, Jade TA and vendor contact are required.":"",
  beforeSave:(r,isNew)=>{if(r.empType==="CTC"&&!r.jadeTA)r.jadeTA=S.config.defaultTA;const p=proj(r.projectId);if(p&&!r.projEnd)r.projEnd=p.end;if(isNew){const a=S.accounts.find(x=>x.name===r.customer);r.onb=Object.fromEntries((a?a.steps:[]).map(s=>[s,false]))}},
  afterCreate:r=>{const t=assignDefaults(r);const msgs=[];
   if(t.n){mail(r.jadeEmail+", "+(r.supervisor||"")+", "+S.config.duLeader,"Training assigned for "+r.customer,`Hi ${r.first},\nThese trainings are assigned to you, due in 30 days:\n- ${t.names.join("\n- ")}\nReply to this email with your status (Not started / In progress / Completed).`);msgs.push(t.n+" default trainings assigned")}
   if(!r.emergencyContact){mail(r.jadeEmail,"Please share your emergency contact","Hi "+r.first+",\nReply to this email with your emergency contact name and phone number. We'll update your record automatically.");msgs.push("emergency contact requested")}
   return msgs.join(", ")}},
 trainings:{title:"Training program",fields:[
  {k:"customer",label:"Customer name",type:"select",opts:acctNames,req:1},{k:"name",label:"Training name",req:1},{k:"source",label:"Source",type:"select",opts:["Customer LMS","Jade Academy","Udemy Business","Coursera","Instructor-led"]},
  {k:"dueDays",label:"Default due (days from allocation)",type:"number",def:30},{k:"def",label:"Default for new allocations",type:"select",opts:["Yes","No"],def:"Yes"},
  {k:"allocAll",label:"Allocate to all active resources in the account",type:"check"},{k:"realloc",label:"Reallocate as refresher (not completed in last 30 days)",type:"check"}],
  afterCreate:t=>trainingFlags(t),afterUpdate:t=>trainingFlags(t)},
 holidays:{title:"Holiday",fields:[{k:"customer",label:"Customer name",type:"select",opts:acctNames,req:1},{k:"name",label:"Holiday name",req:1},{k:"date",label:"Date",type:"date",req:1}],
  afterCreate:()=>recalcProjects(),afterUpdate:()=>recalcProjects(),afterDelete:()=>recalcProjects()},
 escalations:{title:"Escalation",fields:[{k:"account",label:"Account",type:"select",opts:acctNames,req:1},{k:"title",label:"Escalation",req:1,wide:1},{k:"severity",label:"Severity",type:"select",opts:["Critical","High","Medium","Low"]},{k:"raisedBy",label:"Raised by"},{k:"date",label:"Raised on",type:"date",def:()=>iso(TODAY)},{k:"owner",label:"Owner"},{k:"status",label:"Status",type:"select",opts:["Open","In progress","Resolved"],def:"Open"},{k:"actions",label:"Actions",type:"textarea",wide:1}]},
 raid:{title:"RAID item",fields:[{k:"account",label:"Account",type:"select",opts:acctNames,req:1},{k:"type",label:"Type",type:"select",opts:["Risk","Assumption","Issue","Dependency"],req:1},{k:"desc",label:"Description",req:1,wide:1,type:"textarea"},{k:"impact",label:"Impact",type:"select",opts:["High","Medium","Low"]},{k:"owner",label:"Owner"},{k:"due",label:"Due date",type:"date"},{k:"status",label:"Status",type:"select",opts:["Open","Mitigating","Closed"],def:"Open"}]},
 demand:{title:"Demand",fields:[{k:"account",label:"Account",type:"select",opts:acctNames,req:1},{k:"role",label:"Role",req:1},{k:"skill",label:"Skills"},{k:"requested",label:"Requested on",type:"date",def:()=>iso(TODAY)},{k:"months",label:"Duration (months)",type:"number",def:6},{k:"monthlyRev",label:"Monthly revenue (USD)",type:"number"},{k:"status",label:"Status",type:"select",opts:["Open","Fulfilled","Lost"],def:"Open"},{k:"lostReason",label:"Loss reason",type:"select",opts:["","No matching profile in time","Delayed onboarding","Rate mismatch","Customer budget cut","Lost to competitor","Customer hiring freeze","Other"]}],
  validate:x=>x.status==="Lost"&&!x.lostReason?"Pick a loss reason for lost demand.":""},
 gdPrograms:{title:"GD program",fields:[{k:"category",label:"Category",type:"select",opts:["AI-led","Business opportunities","Operational excellence","Thought leadership","Brand & governance"]},{k:"name",label:"Initiative",req:1},{k:"objective",label:"Objective",wide:1},{k:"team",label:"Team members",wide:1},{k:"target",label:"Target date"},{k:"rag",label:"RAG status",type:"select",opts:["Green","Amber","Red"]},{k:"risks",label:"Key risks & blockers",type:"textarea",wide:1}]},
 acctInit:{title:"Account initiative",fields:[{k:"account",label:"Account",type:"select",opts:acctNames,req:1},{k:"name",label:"Initiative",type:"select",opts:["AI rollout plan","Margin improvement","Automation","Pyramid correction","Other"],req:1},{k:"owner",label:"Owner"},{k:"target",label:"Target date",type:"date"},{k:"rag",label:"RAG status",type:"select",opts:["Green","Amber","Red"]},{k:"link",label:"Plan link (Excel / Sheet)",type:"url"},{k:"status",label:"Current status",type:"textarea",wide:1}]},
 csat:{title:"CSAT entry",fields:[{k:"account",label:"Account",type:"select",opts:acctNames,req:1},{k:"date",label:"Survey date",type:"date",def:()=>iso(TODAY)},{k:"respondent",label:"Respondent"},{k:"score",label:"Score (1–5)",type:"number"},{k:"feedback",label:"Feedback",wide:1,type:"textarea"},{k:"actions",label:"Action items",wide:1},{k:"actionStatus",label:"Action status",type:"select",opts:["Not started","In progress","Done"]}]},
 stakeholders:{title:"Stakeholder",fields:[{k:"account",label:"Account",type:"select",opts:acctNames,req:1},{k:"name",label:"Name",req:1},{k:"title",label:"Title"},{k:"role",label:"Role",type:"select",opts:["Sponsor","Decision maker","Influencer","User"]},{k:"email",label:"Email",type:"email"},{k:"phone",label:"Phone"}]},
 serviceLines:{title:"Service line",fields:[{k:"name",label:"Service line",req:1},{k:"leaders",label:"Leaders (name and title)",type:"textarea",wide:1},{k:"emails",label:"Contact emails",wide:1}]}
};
export function trainingFlags(t){const m=[];if(t.allocAll){m.push(allocateToAll(t)+" allocated");t.allocAll=false}if(t.realloc){m.push(reallocate(t)+" reallocated as refresher");t.realloc=false}return m.join(", ")}
export function recalcProjects(){S.projects.forEach(p=>p.effort=calcEffort(p).hours)}
export function computed(calc,f){
 if(calc==="effort"){const e=calcEffort(f);return e.days?`${e.hours.toLocaleString()} h`:"Set customer and dates"}
 if(calc==="ptype"){const p=proj(f.projectId);return p?p.type:"—"}
 if(calc==="margin"){const m=marginOf(f);return m==null?"Non-billable":m+"%"}
 if(calc==="itToday")return (Number(f.itExpJoin)||0)+monthsSince(f.projStart);
 if(calc==="relToday")return (Number(f.relExpJoin)||0)+monthsSince(f.projStart);
 if(calc==="onb")return f.customer?onbStatus(f):"—";return""}

