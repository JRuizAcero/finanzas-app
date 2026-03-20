// workspace.js

const Workspace = {
    setActive(id, nombre) {
        localStorage.setItem('active_workspace_id', id);
        if (nombre) {
            localStorage.setItem('active_workspace_name', nombre);
        }
        
        const display = document.getElementById('workspace-display');
        if (display) {
            display.innerText = `WS: ${nombre || id}`;
        }
    },

    getActiveId() {
        return parseInt(localStorage.getItem('active_workspace_id'), 10);
    },

    getActiveName() {
        return localStorage.getItem('active_workspace_name') || 'Desconocido';
    },
    
    // Si fuera necesario recargar la lista de workspaces:
    // async fetchMyWorkspaces() ...

    async obtenerMiembros(workspaceId) {
        try {
            const response = await API.get(`/api/workspaces/${workspaceId}/miembros`);
            if (response.status === 200 && response.data) return response.data;
            return response || [];
        } catch(e) { return []; }
    },

    async obtenerRolMiembro(workspaceId, usuarioId) {
        try {
            const response = await API.get(`/api/workspaces/${workspaceId}/miembros/${usuarioId}/rol`);
            if (response.status === 200 && response.data) return response.data;
            return null;
        } catch(e) { return null; }
    },

    async eliminarMiembro(workspaceId, usuarioId) {
        try {
            const response = await API.delete(`/api/workspaces/${workspaceId}/miembros/${usuarioId}`);
            return response.status === 200 || response.status === 204;
        } catch(e) { return false; }
    },

    async seleccionar(workspaceId) {
        try {
            const response = await API.post(`/api/workspaces/${workspaceId}/seleccionar`);
            return response.status === 200;
        } catch(e) { return false; }
    }
};

window.Workspace = Workspace;
