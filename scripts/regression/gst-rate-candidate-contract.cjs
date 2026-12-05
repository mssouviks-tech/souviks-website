#!/usr/bin/env node
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const manifest=read("assets/data/gst-rate-candidate-overrides-2026-11-08.json");
const policy=read("assets/data/gst-rate-final-policy-2026-11-08.json");
const catalogue=read("assets/data/catalogue-index.json");
const products=read("assets/data/products.json");
const pendingRecords=manifest.pending_records||[];
const expectedPendingIds=Array.from({length:90},(_,i)=>"SVKS"+String(2669+i).padStart(6,"0"));
if(manifest.schema_version!==2||manifest.record_count!==manifest.records.length||!Array.isArray(pendingRecords)||pendingRecords.length!==expectedPendingIds.length||manifest.records.length+pendingRecords.length!==catalogue.length||manifest.records.length!==manifest.accountant_approval?.catalogue_product_count||policy.accountant_approval?.catalogue_product_count!==manifest.records.length) throw new Error("GST candidate manifest must separate the approved snapshot from later pending products");
if(policy.schema_version!==1||policy.default_rate_percent!==18||policy.effective_from!=="2025-09-22") throw new Error("Invalid final GST policy");
if(manifest.accountant_approval?.status!=="approved"||manifest.accountant_approval?.approved_on!=="2026-11-27"||manifest.accountant_approval?.catalogue_product_count!==1993||policy.accountant_approval?.status!=="approved"||policy.accountant_approval?.approved_on!=="2026-11-27"||policy.accountant_approval?.catalogue_product_count!==1993) throw new Error("Missing the 27 November GST approval snapshot for its 1,993 approved product records");
const byId=new Map(catalogue.map(p=>[String(p.id),p]));
const projected=new Map(products.map(p=>[String(p.id),p]));
const activeIds=new Set(catalogue.filter(p=>p.active!==false).map(p=>String(p.id)));
const projectedIds=new Set(products.map(p=>String(p.id)));
if(catalogue.length!==1993+expectedPendingIds.length||byId.size!==catalogue.length||products.length!==activeIds.size||products.length!==1992||projectedIds.size!==products.length||[...activeIds].some(id=>!projectedIds.has(id))||[...projectedIds].some(id=>!activeIds.has(id))) throw new Error("Unexpected catalogue/projection coverage: the 90 pending ASK products must stay out of the active product projection");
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
const imageRoot=path.join(root,"assets/images/products");
// These four IDs were reassigned from the original Leykart range to ASK.
const ASK_REASSIGNED_IDS = new Set(["SVKS002669", "SVKS002670", "SVKS002671", "SVKS002672"]);
const newLeykartIds=fs.readdirSync(imageRoot,{withFileTypes:true}).filter(entry=>entry.isDirectory()&&/^SVKS\d{6}$/.test(entry.name)).map(entry=>entry.name).filter(id=>Number(id.slice(4))>=1177&&Number(id.slice(4))<=2672&&!ASK_REASSIGNED_IDS.has(id)&&fs.existsSync(path.join(imageRoot,id,"1.webp"))).sort((a,b)=>Number(a.slice(4))-Number(b.slice(4)));
if(newLeykartIds.length!==818) throw new Error("Expected 818 image-backed Leykart SKUs in the committed product image tree");
const pendingById=new Map(pendingRecords.map(record=>[String(record.id||""),record]));
if(expectedApprovedIds.some(id=>!seen.has(id))||newLeykartIds.some(id=>!seen.has(id))||expectedPendingIds.some(id=>!pendingById.has(id))||pendingById.size!==expectedPendingIds.length) throw new Error("Approved legacy additions, image-backed Leykart SKUs and pending ASK additions are not fully accounted for");
for(const id of expectedPendingIds){
 const record=pendingById.get(id),p=byId.get(id),candidate=record?.gst_rate_candidate;
 if(!p||p.active!==false||p.hsn_code!=="68138100"||p.hsn_classification_status!=="review_required"||p.hsn_confidence!=="low"||p.gst_rate_percent!==18||p.gst_cgst_rate_percent!==9||p.gst_sgst_rate_percent!==9||p.gst_igst_rate_percent!==18) throw new Error("ASK SKU must retain supplier-declared HSN, inactive status and 18% candidate rate "+id);
 const gallery=Array.isArray(p.gallery)?p.gallery:null;
 const validGallery=gallery!==null&&gallery.length<=4&&new Set(gallery).size===gallery.length&&gallery.every(name=>typeof name==="string"&&name===path.basename(name)&&/^[1-4]\\.webp$/i.test(name)&&fs.existsSync(path.join(imageRoot,id,name)))&&(!gallery.length||(p.image===gallery[0]&&p.primary_image===gallery[0]));
 // New ASK image assets may be present even while the SKU is held pending GST/HSN approval.
 // Their files can be referenced internally, but pending records must stay inactive
 // and must never enter the public products projection.
 if(p.image_folder!==id||!validGallery||!p.supplier_technical_details||p.supplier_technical_details.supplier_part_number!==p.part_number||p.active!==false||projected.has(id)) throw new Error("ASK SKU image/supplier mapping or publication-state mismatch "+id);
 if(!candidate||candidate.total_rate_percent!==18||candidate.cgst_rate_percent!==9||candidate.sgst_rate_percent!==9||candidate.igst_rate_percent!==18||candidate.invoice_ready!==false||candidate.accountant_approval_required!==true||candidate.accountant_approval_status!=="pending"||candidate.status!=="candidate_for_accountant_review") throw new Error("ASK GST candidate must remain accountant-pending "+id);
}
if(seen.size!==manifest.records.length||standard18!==1992||exception5!==1) throw new Error("Incomplete/incorrect approved GST rate distribution");
for(const id of ["SVKS000060","SVKS000108","SVKS000110","SVKS000111"]){const p=byId.get(id);if(!p||p.gst_rate_percent!==18||p.gst_rate_candidate.status!=="candidate_for_accountant_review")throw new Error("Tata Ace/Intra brake product not resolved to 18% "+id);}
for(const id of ["SVKS000258","SVKS000268"]){const p=byId.get(id);if(!p||p.gst_rate_percent!==18)throw new Error("Starter-drive component incorrectly treated as tractor clutch assembly "+id);}
const steering=byId.get("SVKS001121");
if(steering.gst_rate_percent!==18||!steering.gst_rate_candidate.review_note.includes("steering"))throw new Error("Steering repair kit must stay at 18% pending precise exception match");
const pressure=byId.get("SVKS000429");
if(pressure.gst_rate_percent!==5||pressure.gst_cgst_rate_percent!==2.5||pressure.gst_sgst_rate_percent!==2.5||pressure.gst_igst_rate_percent!==5)throw new Error("Tractor pressure plate 5% rate mismatch");
console.log("GST rate and GST readiness contract passed",{catalogue_records:catalogue.length,active_products:products.length,image_backed_leykart_skus:newLeykartIds.length,approved_rate_18_count:standard18,approved_rate_5_count:exception5,approved_gst_records:manifest.accountant_approval.catalogue_product_count,pending_gst_approval:pendingRecords.length,new_products_invoice_ready:false,status_counts:statusCounts});
