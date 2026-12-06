import { AdminLog } from "../models/AdminLog.js";

   
                                                
                                             
                                                   
                                               
                                                                
                                                                   
                                                         
                                                              
   
export const logAdminAction = async ({
    action,
    performedBy,
    targetId,
    targetType,
    details,
    ipAddress
}) => {
    try {
        await AdminLog.create({
            action,
            perfomedBy: performedBy,
            targetId,
            targetType,
            details,
            ipAddress
        });
    } catch (err) {
        console.error("ADMIN_LOG_ERROR:", err.message);
                             
    }
};
