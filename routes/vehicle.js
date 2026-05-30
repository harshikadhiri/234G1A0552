const express = require('express');
const axios = require('axios');
const router = express.Router();


function maximizeMaintenanceImpact(mechanicHours, vehicles) {
    const n = vehicles.length;
    const dp = new Array(mechanicHours + 1).fill(0);
    const selectedAtCapacity = Array.from({ length: mechanicHours + 1 }, () => []);

    for (let i = 0; i < n; i++) {
        const { TaskID, Duration, Impact } = vehicles[i];
        
        // Traverse backwards to ensure vehicles are evaluated uniquely without duplication
        for (let w = mechanicHours; w >= Duration; w--) {
            if (dp[w - Duration] + Impact > dp[w]) {
                dp[w] = dp[w - Duration] + Impact;
                selectedAtCapacity[w] = [...selectedAtCapacity[w - Duration], TaskID];
            }
        }
    }

    return {
        totalImpact: dp[mechanicHours],
        selectedTasks: selectedAtCapacity[mechanicHours]
    };
}

// GET /api/schedule-maintenance/:depotId
router.get('/schedule-maintenance/:depotId', async (req, res) => {
    try {
        const { depotId } = req.params;
        const authToken = req.headers['authorization'];

        if (!authToken) {
            return res.status(401).json({ error: "Unauthorized: Missing authorization header token" });
        }

        const config = { headers: { 'Authorization': authToken } };

        // 1. Fetch live Depot parameters from server endpoint
        const depotsResponse = await axios.get('http://4.224.186.213/evaluation-service/depots', config);
        const targetDepot = depotsResponse.data.depots.find(d => d.ID == depotId);

        if (!targetDepot) {
            return res.status(404).json({ error: `Depot with ID ${depotId} not found` });
        }

        const totalAvailableHours = targetDepot.MechanicHours;

    
        const vehiclesResponse = await axios.get('http://4.224.186.213/evaluation-service/vehicles', config);
        const vehicles = vehiclesResponse.data.vehicles;

        
        const outcome = maximizeMaintenanceImpact(totalAvailableHours, vehicles);

        return res.status(200).json({
            depotID: parseInt(depotId, 10),
            availableMechanicHours: totalAvailableHours,
            maximizedImpact: outcome.totalImpact,
            scheduledTasks: outcome.selectedTasks
        });

    } catch (error) {
        console.error("Vehicle Scheduler microservice routing error:", error.message);
        return res.status(error.response?.status || 500).json({
            error: "Failed generating scheduling optimizations matrix",
            details: error.message
        });
    }
});

module.exports = router;