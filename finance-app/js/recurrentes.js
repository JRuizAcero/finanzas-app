const Recurrentes = {
    async listar() {
        const wsId = Workspace.getActiveId();
        if(!wsId) return [];
        try {
            const response = await API.get(`/api/items-recurrentes?workspaceId=${wsId}`);
            if(response.status === 200 && response.data) return response.data;
            return Array.isArray(response) ? response : [];
        } catch(e) { return []; }
    },
    async crear(data) {
        const wsId = Workspace.getActiveId();
        try {
            const body = { workspaceId: wsId, ...data };
            const response = await API.post('/api/items-recurrentes', body);
            if(response.status === 200) return response.data || true;
            return false;
        } catch(e) { return false; }
    },
    async obtener(id) {
        try {
            const response = await API.get(`/api/items-recurrentes/${id}`);
            if(response.status === 200 && response.data) return response.data;
            return null;
        } catch(e) { return null; }
    },
    async actualizar(id, data) {
        const wsId = Workspace.getActiveId();
        try {
            const body = { workspaceId: wsId, ...data };
            const response = await API.put(`/api/items-recurrentes/${id}`, body);
            return response.status === 200;
        } catch(e) { return false; }
    },
    async eliminar(id) {
        try {
            const response = await API.delete(`/api/items-recurrentes/${id}`);
            return response.status === 200 || response.status === 204;
        } catch(e) { return false; }
    }
};

window.Recurrentes = Recurrentes;
