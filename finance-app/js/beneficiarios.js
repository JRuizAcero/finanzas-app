// beneficiarios.js

const Beneficiarios = {
    async listar() {
        const wsId = Workspace.getActiveId();
        if (!wsId) return [];
        
        try {
            const response = await API.get(`/api/beneficiarios?workspaceId=${wsId}`);
            if (response.status === 200 && response.data) {
                return response.data; // Array de BeneficiarioDTO
            }
            return [];
        } catch (error) {
            Utils.showNotification('Error al cargar beneficiarios: ' + error.message, 'error');
            return [];
        }
    },

    async crear(nombre) {
        const wsId = Workspace.getActiveId();
        if (!wsId) {
            Utils.showNotification('Debe seleccionar un workspace primero', 'error');
            return null;
        }

        try {
            const body = {
                workspaceId: wsId,
                nombre: nombre
            };
            const response = await API.post('/api/beneficiarios', body);
            if (response.status === 200 && response.data) {
                Utils.showNotification('Beneficiario creado exitosamente', 'success');
                return response.data;
            }
            throw new Error(response.mensaje || 'Error al crear');
        } catch (error) {
            Utils.showNotification(error.message, 'error');
            return null;
        }
    },

    async obtener(id) {
        try {
            const response = await API.get(`/api/beneficiarios/${id}`);
            if (response.status === 200 && response.data) return response.data;
            throw new Error('Error al cargar beneficiario');
        } catch (error) {
            console.error(error);
            return null;
        }
    },

    async actualizar(id, nombre) {
        const wsId = Workspace.getActiveId();
        try {
            const body = { workspaceId: wsId, nombre };
            const response = await API.put(`/api/beneficiarios/${id}`, body);
            if (response.status === 200) {
                Utils.showNotification('Beneficiario actualizado', 'success');
                return true;
            }
            throw new Error('Error al actualizar');
        } catch (error) {
            Utils.showNotification(error.message, 'error');
            return false;
        }
    },

    async eliminar(id) {
        try {
            const response = await API.delete(`/api/beneficiarios/${id}`);
            if (response.status === 200 || response.status === 204) {
                Utils.showNotification('Beneficiario eliminado', 'success');
                return true;
            }
            throw new Error('Error al eliminar');
        } catch (error) {
            Utils.showNotification(error.message, 'error');
            return false;
        }
    }
};

window.Beneficiarios = Beneficiarios;
