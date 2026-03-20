// categorias.js

const Categorias = {
    async listar() {
        const wsId = Workspace.getActiveId();
        if (!wsId) return [];
        
        try {
            const response = await API.get(`/api/categorias?workspaceId=${wsId}`);
            if (response.status === 200 && response.data) {
                return response.data; // Array de CategoriaDTO
            }
            return [];
        } catch (error) {
            Utils.showNotification('Error al cargar categorías: ' + error.message, 'error');
            return [];
        }
    },

    async crear(nombre, tipo) {
        const wsId = Workspace.getActiveId();
        if (!wsId) {
            Utils.showNotification('Debe seleccionar un workspace primero', 'error');
            return null;
        }

        try {
            const body = {
                workspaceId: wsId,
                nombre: nombre,
                tipo: tipo // "INGRESO" o "GASTO"
            };
            const response = await API.post('/api/categorias', body);
            if (response.status === 200 && response.data) {
                Utils.showNotification('Categoría creada exitosamente', 'success');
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
            const response = await API.get(`/api/categorias/${id}`);
            if (response.status === 200 && response.data) {
                return response.data;
            }
            throw new Error('No se pudo cargar la categoría');
        } catch (error) {
            console.error(error);
            return null;
        }
    },

    async actualizar(id, nombre, tipo) {
        const wsId = Workspace.getActiveId();
        try {
            const body = { workspaceId: wsId, nombre, tipo };
            const response = await API.put(`/api/categorias/${id}`, body);
            if (response.status === 200) {
                Utils.showNotification('Categoría actualizada', 'success');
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
            const response = await API.delete(`/api/categorias/${id}`);
            if (response.status === 200 || response.status === 204) {
                Utils.showNotification('Categoría eliminada', 'success');
                return true;
            }
            throw new Error('Error al eliminar');
        } catch (error) {
            Utils.showNotification(error.message, 'error');
            return false;
        }
    }
};

window.Categorias = Categorias;
