const Tarjetas = {
    async listar() {
        const wsId = Workspace.getActiveId();
        if(!wsId) return [];
        try {
            const response = await API.get(`/api/credit-cards?workspaceId=${wsId}`);
            if(response.status === 200 && response.data) return response.data;
            if(response._embedded && response._embedded.tarjetasCredito) return response._embedded.tarjetasCredito;
            return [];
        } catch(e) { return []; }
    },
    async crear(data) {
        const wsId = Workspace.getActiveId();
        try {
            const body = { workspaceId: wsId, ...data };
            const response = await API.post('/api/credit-cards', body);
            if(response.status === 200) return response.data || true;
            return false;
        } catch(e) { return false; }
    },
    async obtener(id) {
        try {
            const response = await API.get(`/api/credit-cards/${id}`);
            if(response.status === 200 && response.data) return response.data;
            return null;
        } catch(e) { return null; }
    },
    async actualizar(id, data) {
        const wsId = Workspace.getActiveId();
        try {
            const body = { workspaceId: wsId, ...data };
            const response = await API.put(`/api/credit-cards/${id}`, body);
            return response.status === 200;
        } catch(e) { return false; }
    },
    async eliminar(id) {
        try {
            const response = await API.delete(`/api/credit-cards/${id}`);
            return response.status === 200 || response.status === 204;
        } catch(e) { return false; }
    },
    async obtenerPagos(id) {
        try {
            const response = await API.get(`/api/credit-cards/${id}/pagos`);
            return response.status === 200 ? response.data : [];
        } catch(e) { return []; }
    },
    async obtenerUtilizacion(id) {
        try {
            const response = await API.get(`/api/credit-cards/${id}/utilizacion`);
            return response.status === 200 ? response.data : null;
        } catch(e) { return null; }
    }
};

window.Tarjetas = Tarjetas;
