const Reportes = {
    async gastosPorCategoria() {
        const wsId = Workspace.getActiveId();
        if(!wsId) return null;
        try {
            const response = await API.get(`/api/reportes/gastos-por-categoria?workspaceId=${wsId}`);
            if(response.status === 200 && response.data) return response.data;
            return null;
        } catch(e) { return null; }
    },
    async dashboardResumen() {
        const wsId = Workspace.getActiveId();
        if(!wsId) return null;
        try {
            const response = await API.get(`/api/dashboard/resumen-mensual?workspaceId=${wsId}`);
            if(response.status === 200 && response.data) return response.data;
            // Also try the raw response in case it doesn't wrap in data
            if(response.ingresos !== undefined) return response;
            return null;
        } catch(e) { return null; }
    }
};

window.Reportes = Reportes;
