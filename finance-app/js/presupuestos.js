// presupuestos.js

const Presupuestos = {
    async listar() {
        const wsId = Workspace.getActiveId();
        if (!wsId) return [];
        
        try {
            const response = await API.get(`/api/presupuestos/items?workspaceId=${wsId}`);
            if (response.status === 200 && response.data) {
                return response.data; // Array de PresupuestoDTO
            }
            // En caso de que se devuelva el array directo desde la response
            if (Array.isArray(response)) {
                return response;
            }
            if (!Array.isArray(response) && response._embedded && response._embedded.presupuestos) {
                return response._embedded.presupuestos;
            }
            return [];
        } catch (error) {
            console.error('Error al cargar presupuestos: ', error);
            return [];
        }
    },

    async crear(nombre, montoLimite, fechaInicio, fechaFin) {
        const wsId = Workspace.getActiveId();
        if (!wsId) {
            Utils.showNotification('Debe seleccionar un workspace primero', 'error');
            return null;
        }

        try {
            const body = {
                workspaceId: wsId,
                nombre: nombre,
                montoLimite: parseFloat(montoLimite),
                fechaInicio: fechaInicio,
                fechaFin: fechaFin,
                activo: true
            };
            const response = await API.post('/api/presupuestos/items', body);
            if (response.status === 200 && response.data) {
                Utils.showNotification('Presupuesto creado exitosamente', 'success');
                return response.data;
            } else if (response.id) {
                Utils.showNotification('Presupuesto creado exitosamente', 'success');
                return response;
            }
            throw new Error(response.mensaje || 'Error al crear presupuesto');
        } catch (error) {
            Utils.showNotification(error.message, 'error');
            return null;
        }
    },

    async obtener(id) {
        try {
            const response = await API.get(`/api/presupuestos/items/${id}`);
            if (response.status === 200 && response.data) return response.data;
            return null;
        } catch(e) { return null; }
    },

    async eliminar(id) {
        try {
            const response = await API.delete(`/api/presupuestos/items/${id}`);
            if (response.status === 200 || response.status === 204) return true;
            return false;
        } catch(e) { return false; }
    },

    async generar(anio, mes) {
        const wsId = Workspace.getActiveId();
        try {
            const response = await API.post(`/api/presupuestos/generar?workspaceId=${wsId}&anio=${anio}&mes=${mes}`);
            return response.status === 200;
        } catch(e) { return false; }
    },

    async obtenerPorMes(anio, mes) {
        const wsId = Workspace.getActiveId();
        try {
            const response = await API.get(`/api/presupuestos/${anio}/${mes}?workspaceId=${wsId}`);
            if (response.status === 200 && response.data) return response.data;
            return [];
        } catch(e) { return []; }
    },

    async obtenerResumen(anio, mes) {
        const wsId = Workspace.getActiveId();
        try {
            const response = await API.get(`/api/presupuestos/${anio}/${mes}/resumen?workspaceId=${wsId}`);
            if (response.status === 200 && response.data) return response.data;
            return null;
        } catch(e) { return null; }
    }
};

window.Presupuestos = Presupuestos;
