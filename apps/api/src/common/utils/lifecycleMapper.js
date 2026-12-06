   
                                
  
                                                                                   
                                                                                  
  
                              
                                                                                 
  
                                                
                                                                   
  
                    
                                                                        
                                                             
                                                                            
                                                                            
   

const STATUS_MAP = {
  pending_approval: "pending",
  approved: "approved",
  rejected: "rejected",
  update_pending: "approved",                                                                    
  paused: "archived",
  cancelled: "cancelled",
};

   
                                                                
  
                                                                                                  
                                                                                     
   
export function deriveLifecycleState(event) {
  const now = new Date();
  const rawStatus = event.status || "pending_approval";
  const start = event.startDate ? new Date(event.startDate) : null;
  const end = event.endDate ? new Date(event.endDate) : null;

  let uiStatus = STATUS_MAP[rawStatus] || "pending";
  const hasPendingUpdate = rawStatus === "update_pending";

                                                   
  if (uiStatus === "approved" && start && end) {
    if (end < now) {
      uiStatus = "completed";
    } else if (start <= now && now <= end) {
      uiStatus = "active";
    }
                                                  
  }

  const LIFECYCLE_LABELS = {
    pending: "Pending Approval",
    approved: "Approved & Upcoming",
    active: "Live / Ongoing",
    completed: "Completed",
    cancelled: "Cancelled",
    archived: "Archived",
    rejected: "Rejected",
  };

  return {
    uiStatus,
    hasPendingUpdate,
    lifecycleLabel: LIFECYCLE_LABELS[uiStatus] || uiStatus,
  };
}

   
                                                                                      
                                                                            
  
                        
                                                                                       
   
export function enrichEventWithLifecycle(event) {
  const lifecycle = deriveLifecycleState(event);
  return {
    ...event,
    ...lifecycle,
  };
}

   
                                                    
  
                           
                      
   
export function enrichEventsWithLifecycle(events) {
  return events.map((event) => {
    const raw = typeof event.toObject === "function" ? event.toObject() : event;
    return enrichEventWithLifecycle(raw);
  });
}
