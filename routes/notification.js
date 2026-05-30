const express = require('express');
const axios = require('axios');
const router = express.Router();
const CATEGORY_PRIORITY_WEIGHTS = {
    'Placement': 3,
    'Result': 2,
    'Event': 1
};


function computePriorityInbox(notifications, limit) {
    return notifications
        .map(item => {
            const weight = CATEGORY_PRIORITY_WEIGHTS[item.Type] || 0;
            const recencyTimestamp = new Date(item.Timestamp).getTime();
            return {
                ...item,
                weight,
                recencyTimestamp
            };
        })
        .sort((a, b) => {
            
            if (b.weight !== a.weight) {
                return b.weight - a.weight;
            }
        
            return b.recencyTimestamp - a.recencyTimestamp;
        })
        .slice(0, limit)
        
        .map(({ weight, recencyTimestamp, ...cleanNotification }) => cleanNotification);
}


router.get('/priority-notifications', async (req, res) => {
    try {
        const authToken = req.headers['authorization'];
        const limit = parseInt(req.query.limit, 10) || 10;

        if (!authToken) {
            return res.status(401).json({ error: "Unauthorized: Missing authentication credentials token" });
        }

        
        const response = await axios.get('http://4.224.186.213/evaluation-service/notifications', {
            headers: { 'Authorization': authToken }
        });

        const rawNotificationsList = response.data.notifications;
        const prioritizedInbox = computePriorityInbox(rawNotificationsList, limit);

        return res.status(200).json({
            count: prioritizedInbox.length,
            priorityInbox: prioritizedInbox
        });

    } catch (error) {
        console.error("Priority Inbox computation endpoint failure:", error.message);
        return res.status(error.response?.status || 500).json({
            error: "Failed to load and resolve organized notification objects stream",
            details: error.message
        });
    }
});

module.exports = router;