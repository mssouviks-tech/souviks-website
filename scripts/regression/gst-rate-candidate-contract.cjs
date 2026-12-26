#!/usr/bin/env node
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const manifest=read("assets/data/gst-rate-candidate-overrides-2026-11-08.json");
const askApproval=read("assets/data/ask-product-verification-approval-2026-12-04.json");
const policy=read("assets/data/gst-rate-final-policy-2026-11-08.json");
const catalogue=read("assets/data/catalogue-index.json");
const products=read("assets/data/products.json");
const pendingRecords=manifest.pending_records||[];
const fleetguardApprovalManifest=read("assets/data/fleetguard-accountant-approved-gst-2026-12-21.json");
const fleetguardHsnManifest=read("assets/data/fleetguard-hsn-accountant-mappings-2026-12-21.json");
const fleetguardApprovedRecords=fleetguardApprovalManifest.records||[];
const fleetguardApprovedExpectedCount=fleetguardApprovalManifest.record_count;
const fleetguardApprovedIds=fleetguardApprovedRecords.map(record=>String(record.id||""));
const expectedPendingIds=Array.from({length:90},(_,i)=>"SVKS"+String(2669+i).padStart(6,"0"));
const expectedAskIds=[...expectedPendingIds];
if(fleetguardApprovalManifest.schema_version!==1||fleetguardApprovalManifest.approved_on!=="2026-12-21"||!fleetguardApprovalManifest.approval_source||!fleetguardApprovalManifest.scope||!fleetguardApprovalManifest.limitation||!Number.isInteger(fleetguardApprovedExpectedCount)||fleetguardApprovedExpectedCount<=0||fleetguardApprovedRecords.length!==fleetguardApprovedExpectedCount||fleetguardApprovedIds.length!==fleetguardApprovedExpectedCount||fleetguardApprovedIds.some(id=>!id)||new Set(fleetguardApprovedIds).size!==fleetguardApprovedExpectedCount) throw new Error("Fleetguard accountant GST approval manifest must match its declared unique SKU count and approval evidence");
if(fleetguardHsnManifest.schema_version!==1||fleetguardHsnManifest.record_count!==19||!Array.isArray(fleetguardHsnManifest.records)||fleetguardHsnManifest.records.length!==19||new Set(fleetguardHsnManifest.records.map(record=>String(record.id||""))).size!==19) throw new Error("Fleetguard HSN accountant mapping manifest must contain 19 unique SKU records");
if(manifest.schema_version!==2||manifest.record_count!==manifest.records.length||!Array.isArray(pendingRecords)||pendingRecords.length!==expectedPendingIds.length||manifest.records.length+pendingRecords.length+fleetguardApprovedRecords.length!==catalogue.length||manifest.records.length!==manifest.accountant_approval?.catalogue_product_count||policy.accountant_approval?.catalogue_product_count!==manifest.records.length) throw new Error("GST candidate manifest must preserve the approved snapshot and separately track ASK and Fleetguard accountant-approved products");
if(policy.schema_version!==1||policy.default_rate_percent!==18||policy.effective_from!=="2025-09-22") throw new Error("Invalid final GST policy");
if(manifest.accountant_approval?.status!=="approved"||manifest.accountant_approval?.approved_on!=="2026-11-27"||manifest.accountant_approval?.catalogue_product_count!==1993||policy.accountant_approval?.status!=="approved"||policy.accountant_approval?.approved_on!=="2026-11-27"||policy.accountant_approval?.catalogue_product_count!==1993) throw new Error("Missing the 27 November GST approval snapshot for its 1,993 approved product records");
const byId=new Map(catalogue.map(p=>[String(p.id),p]));
const projected=new Map(products.map(p=>[String(p.id),p]));
const activeIds=new Set(catalogue.filter(p=>p.active!==false).map(p=>String(p.id)));
const projectedIds=new Set(products.map(p=>String(p.id)));
if(catalogue.length!==1993+expectedPendingIds.length+fleetguardApprovedRecords.length||byId.size!==catalogue.length||products.length!==activeIds.size||products.length!==2068+fleetguardApprovedRecords.length||projectedIds.size!==products.length||[...activeIds].some(id=>!projectedIds.has(id))||[...projectedIds].some(id=>!activeIds.has(id))) throw new Error("Unexpected catalogue/projection coverage: ASK products and Fleetguard additions must match the catalogue projection and accountant approval state");
const exceptions=new Map(policy.tractor_exceptions.map(x=>[String(x.id),x]));
const general=new Map(policy.resolved_general_rate_products.map(x=>[String(x.id),x]));
const tractorGeneral=new Map(policy.tractor_general_rate_review.map(x=>[String(x.id),x]));
if(exceptions.size!==1||!exceptions.has("SVKS000429")) throw new Error("Unexpected 5% exception coverage");
if(!tractorGeneral.has("SVKS001121")) throw new Error("Steering repair-kit 18% boundary review missing");
const seen=new Set(),statusCounts={candidate_for_accountant_review:0,material_and_hsn_review:0,vehicle_use_exception_check:0};
let standard18=0,exception5=0;
for(const row of manifest.records){
 const id=String(row.id||""),p=byId.get(id),c=p?.gst_rate_candidate;
 if(!id||seen.has(id)||!p||!c) throw new Error("Missing/duplicate/unknown GST SKU "+id);
 seen.add(id);
 if(row.hsn_code&&p.hsn_code!==row.hsn_code) throw new Error("GST overlay altered HSN mapping "+id);
 const exception=exceptions.get(id),rate=exception?5:18,half=rate/2;
 if(p.gst_rate_percent!==rate||p.gst_cgst_rate_percent!==half||p.gst_sgst_rate_percent!==half||p.gst_igst_rate_percent!==rate) throw new Error("Top-level GST rate/split mismatch "+id);
 if(p.gst_rate_effective_from!==policy.effective_from||!p.gst_rate_source_reference||!p.gst_rate_basis) throw new Error("Missing GST rate traceability "+id);
 if(c.total_rate_percent!==rate||c.cgst_rate_percent!==half||c.sgst_rate_percent!==half||c.igst_rate_percent!==rate) throw new Error("GST candidate/final rate parity mismatch "+id);
 if(c.effective_from!==policy.effective_from||c.invoice_ready!==true||c.accountant_approval_required!==false||c.accountant_approval_status!=="approved") throw new Error("GST accountant approval/invoice-readiness mismatch "+id);
 if(!c.review_note||!Array.isArray(c.source_references)||c.source_references.length<2) throw new Error("Missing GST evidence "+id);
 if(!Object.hasOwn(statusCounts,c.status)) throw new Error("Unexpected GST candidate status "+id);
 statusCounts[c.status]++;
 if(exception){
  exception5++;
  if(p.hsn_code!==exception.hsn_code||String(p.name||p.product_name)!==exception.product_name||!p.vehicles?.some(v=>/tractor/i.test(v))) throw new Error("5% tractor product evidence mismatch "+id);
 } else standard18++;
 if(p.active){
  const q=projected.get(id);
  if(!q||q.gst_rate_percent!==rate||q.gst_cgst_rate_percent!==half||q.gst_sgst_rate_percent!==half||q.gst_igst_rate_percent!==rate||q.gst_rate_effective_from!==p.gst_rate_effective_from||q.gst_rate_source_reference!==p.gst_rate_source_reference||q.gst_rate_basis!==p.gst_rate_basis||JSON.stringify(q.gst_rate_candidate)!==JSON.stringify(c)) throw new Error("Public product projection mismatch "+id);
 }
}
const expectedApprovedIds=Array.from({length:16},(_,i)=>"SVKS"+String(1161+i).padStart(6,"0"));
// Four SKU IDs at the end of the original Leykart source range were reassigned
// to ASK. Keep their ASK image assets out of the Leykart coverage calculation.
const askReassignedIds = new Set(expectedPendingIds);
const imageRoot=path.join(root,"assets/images/products");
const newLeykartIds=fs.readdirSync(imageRoot,{withFileTypes:true}).filter(entry=>entry.isDirectory()&&/^SVKS\d{6}$/.test(entry.name)).map(entry=>entry.name).filter(id=>Number(id.slice(4))>=1177&&Number(id.slice(4))<=2672&&!askReassignedIds.has(id)&&fs.existsSync(path.join(imageRoot,id,"1.webp"))).sort((a,b)=>Number(a.slice(4))-Number(b.slice(4)));
if(newLeykartIds.length!==818) throw new Error("Expected 818 image-backed Leykart SKUs in the committed product image tree");
const pendingById=new Map(pendingRecords.map(record=>[String(record.id||""),record]));
const fleetguardApprovedById=new Map(fleetguardApprovedRecords.map(record=>[String(record.id||""),record]));
const fleetguardHsnById=new Map(fleetguardHsnManifest.records.map(record=>[String(record.id||""),record]));
if(expectedApprovedIds.some(id=>!seen.has(id))||newLeykartIds.some(id=>!seen.has(id))||expectedPendingIds.some(id=>!pendingById.has(id))||pendingById.size!==expectedPendingIds.length||fleetguardApprovedById.size!==fleetguardApprovedExpectedCount) throw new Error("Approved legacy additions, image-backed Leykart SKUs and pending ASK and accountant-approved Fleetguard GST additions are not fully accounted for");
if(askApproval.schema_version!==1||askApproval.approval_status!=="approved"||askApproval.approved_on!=="2026-12-04"||askApproval.product_ids.length!==90||new Set(askApproval.product_ids).size!==90||askApproval.hsn_code!=="68138100"||askApproval.gst_rate_percent!==18) throw new Error("Missing dated ASK verification approval overlay");
if(expectedAskIds.some(id=>!askApproval.product_ids.includes(id))) throw new Error("ASK verification overlay does not cover the complete 90-SKU batch");
let askImageCount=0;
for(const id of expectedAskIds){
 const pendingRecord=pendingById.get(id),p=byId.get(id),candidate=p?.gst_rate_candidate;
 const hasImage=fs.existsSync(path.join(root,"assets/images/products",id,"1.webp"));
 if(!pendingRecord||pendingRecord.gst_rate_candidate?.invoice_ready!==false||pendingRecord.gst_rate_candidate?.accountant_approval_status!=="pending") throw new Error("Original ASK pending GST evidence was not preserved "+id);
 if(!p||p.brand_id!=="ask"||p.hsn_code!=="68138100"||p.hsn_classification_status!=="classified"||p.hsn_confidence!=="high"||p.gst_rate_percent!==18||p.gst_cgst_rate_percent!==9||p.gst_sgst_rate_percent!==9||p.gst_igst_rate_percent!==18) throw new Error("ASK SKU HSN/GST verification mismatch "+id);
 if(p.active!==hasImage||Boolean(projected.get(id))!==hasImage) throw new Error("ASK publication state does not match primary-image coverage "+id);
 if(p.image_folder!==id||!Array.isArray(p.gallery)||p.gallery.length>(hasImage?4:0)||p.gallery.some(name=>typeof name!=="string"||!fs.existsSync(path.join(root,"assets/images/products",id,name)))||!p.supplier_technical_details||p.supplier_technical_details.supplier_part_number!==p.part_number) throw new Error("ASK SKU image/technical detail mapping mismatch "+id);
 if(hasImage){askImageCount++;if(!p.gallery.includes("1.webp"))throw new Error("Image-backed ASK SKU has no primary gallery view "+id);}
 if(!candidate||candidate.total_rate_percent!==18||candidate.cgst_rate_percent!==9||candidate.sgst_rate_percent!==9||candidate.igst_rate_percent!==18||candidate.invoice_ready!==true||candidate.accountant_approval_required!==false||candidate.accountant_approval_status!=="approved"||candidate.status!=="candidate_for_accountant_review") throw new Error("ASK GST candidate approval mismatch "+id);
}
if(askImageCount!==76) throw new Error("Expected 76 published ASK SKUs and 14 image-missing SKUs");
if(seen.size!==manifest.records.length||standard18!==1992||exception5!==1) throw new Error("Incomplete/incorrect approved GST rate distribution");
for(const id of ["SVKS000060","SVKS000108","SVKS000110","SVKS000111"]){const p=byId.get(id);if(!p||p.gst_rate_percent!==18||p.gst_rate_candidate.status!=="candidate_for_accountant_review")throw new Error("Tata Ace/Intra brake product not resolved to 18% "+id);}
for(const id of ["SVKS000258","SVKS000268"]){const p=byId.get(id);if(!p||p.gst_rate_percent!==18)throw new Error("Starter-drive component incorrectly treated as tractor clutch assembly "+id);}
const steering=byId.get("SVKS001121");
if(steering.gst_rate_percent!==18||!steering.gst_rate_candidate.review_note.includes("steering"))throw new Error("Steering repair kit must stay at 18% pending precise exception match");
const pressure=byId.get("SVKS000429");
if(pressure.gst_rate_percent!==5||pressure.gst_cgst_rate_percent!==2.5||pressure.gst_sgst_rate_percent!==2.5||pressure.gst_igst_rate_percent!==5)throw new Error("Tractor pressure plate 5% rate mismatch");
let fleetguardPriced=0,fleetguardUnpriced=0;
for(const [id,record] of fleetguardApprovedById){
 const p=byId.get(id),q=projected.get(id),candidate=p?.gst_rate_candidate;
 if(!p||p.brand_id!=="fleetguard"||p.active!==true||!q) throw new Error("Fleetguard SKU missing or inactive in public projection "+id);
 if(p.gst_rate_percent!==18||p.gst_cgst_rate_percent!==9||p.gst_sgst_rate_percent!==9||p.gst_igst_rate_percent!==18||candidate?.total_rate_percent!==18||candidate?.invoice_ready!==true||candidate?.accountant_approval_required!==false||candidate?.accountant_approval_status!=="approved"||candidate?.status!=="candidate_for_accountant_review") throw new Error("Fleetguard canonical accountant-approved GST rate/readiness mismatch "+id);
  const publicCandidate=q.gst_rate_candidate;
  if(publicCandidate?.total_rate_percent!==18||publicCandidate?.invoice_ready!==true||publicCandidate?.accountant_approval_required!==false||publicCandidate?.accountant_approval_status!=="approved"||publicCandidate?.status!=="candidate_for_accountant_review") throw new Error("Fleetguard public GST candidate projection mismatch "+id);
 if(String(record.hsn_code||"")!==String(p.hsn_code||"")) throw new Error("Fleetguard supplied HSN mismatch "+id);
 const hsnOverride=fleetguardHsnById.get(id);
 if(hsnOverride&&(p.hsn_code!==hsnOverride.hsn_code||p.hsn_classification_status!==hsnOverride.hsn_classification_status||p.hsn_confidence!==hsnOverride.hsn_confidence)) throw new Error("Fleetguard accountant HSN mapping was not applied "+id);
 if(hsnOverride&&id!=="SVKS002759"&&id!=="SVKS002805"&&id!=="SVKS002823"&&id!=="SVKS002826"&&p.hsn_classification_status!=="classified") throw new Error("Fleetguard brake-lining/indicator HSN should be classified "+id);
 if(hsnOverride&&["SVKS002759","SVKS002805","SVKS002823","SVKS002826"].includes(id)&&p.hsn_classification_status!=="review_required") throw new Error("Drain-valve tariff-description mismatch must remain in HSN review "+id);
 if(p.availability!=="In Stock"||p.availability_status!=="In Stock"||p.stock_status!=="In Stock") throw new Error("Fleetguard stock declaration mismatch "+id);
 if(q.gst_rate_percent!==18||q.gst_cgst_rate_percent!==9||q.gst_sgst_rate_percent!==9||q.gst_igst_rate_percent!==18||q.availability!=="In Stock"||q.availability_status!=="In Stock"||q.stock_status!=="In Stock") throw new Error("Fleetguard public projection mismatch "+id);
 if(p.mrp===null||p.mrp===undefined) fleetguardUnpriced++;
 else {
  fleetguardPriced++;
  if(Math.abs(Number(p.mrp)-Math.round(Number(p.base_mrp_2024)*120)/100)>.01||Math.abs(Number(p.selling_price)-Math.round(Number(p.mrp)*95)/100)>.01||p.discount_percent!==5) throw new Error("Fleetguard price policy mismatch "+id);
 }
 if(p.image_folder!==id||!Array.isArray(p.gallery)||p.gallery.length!==4||p.gallery.some((name,index)=>name!==String(index+1)+".webp")) throw new Error("Fleetguard four-view gallery mapping mismatch "+id);
}
if(fleetguardPriced!==111||fleetguardUnpriced!==fleetguardApprovedExpectedCount-fleetguardPriced||fleetguardPriced+fleetguardUnpriced!==fleetguardApprovedExpectedCount) throw new Error("Fleetguard priced/unpriced coverage changed");
console.log("GST rate and GST readiness contract passed",{catalogue_records:catalogue.length,active_products:products.length,image_backed_leykart_skus:newLeykartIds.length,approved_rate_18_count:standard18,approved_rate_5_count:exception5,approved_gst_records:manifest.accountant_approval.catalogue_product_count+expectedAskIds.length+fleetguardApprovedRecords.length,pending_ask_gst:pendingById.size,approved_fleetguard_gst:fleetguardApprovedById.size,fleetguard_gst_approved:true,fleetguard_priced:fleetguardPriced,fleetguard_unpriced:fleetguardUnpriced,status_counts:statusCounts});
