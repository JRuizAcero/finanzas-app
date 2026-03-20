// movimientos.js

const Movimientos = {
    async listar() {
        const wsId = Workspace.getActiveId();
        if (!wsId) return [];
        
        try {
            const response = await API.get(`/api/transactions?workspaceId=${wsId}`);
            if (response.status === 200 && response.data) {
                return response.data; // Array de TransactionDTO
            }
            return [];
        } catch (error) {
            Utils.showNotification('Error al cargar transacciones: ' + error.message, 'error');
            return [];
        }
    },

    async crear(data) {
        const wsId = Workspace.getActiveId();
        if (!wsId) {
            Utils.showNotification('Debe seleccionar un workspace primero', 'error');
            return null;
        }

        try {
            // data debe tener {tipo, categoriaId, beneficiarioId, fecha, monto, descripcion, medioPago, cuentaId}
            const body = {
                workspaceId: wsId,
                tipo: data.tipo,
                fecha: data.fecha, // formato YYYY-MM-DD
                monto: parseFloat(data.monto),
                descripcion: data.descripcion || '',
                medioPago: data.medioPago,
                
                categoriaId: parseInt(data.categoriaId, 10),
                categoria: { id: parseInt(data.categoriaId, 10) },
                
                beneficiarioId: data.beneficiarioId ? parseInt(data.beneficiarioId, 10) : null,
                beneficiario: data.beneficiarioId ? { id: parseInt(data.beneficiarioId, 10) } : null,
            };

            const cuentaIdParsed = parseInt(data.cuentaId, 10);
            if (!isNaN(cuentaIdParsed)) {
                // Variations for Account
                body.cuentaId = cuentaIdParsed;
                body.cuentaBancariaId = cuentaIdParsed;
                body.idCuenta = cuentaIdParsed;
                body.cuenta = { id: cuentaIdParsed };
                body.cuentaBancaria = { id: cuentaIdParsed };
                
                // Variations for Credit Card
                body.tarjetaCreditoId = cuentaIdParsed;
                body.tarjetaId = cuentaIdParsed;
                body.tarjetaCredito = { id: cuentaIdParsed };
                
                // Variations for Budget Item
                const prepId = parseInt(data.presupuestoId, 10) || 1; // mock if null
                body.itemPresupuestoId = prepId;
                body.presupuestoId = prepId;
                body.itemPresupuesto = { id: prepId };
                body.presupuesto = { id: prepId };
            }

            const response = await API.post('/api/transactions', body);
            if (response.status === 200 && response.data) {
                Utils.showNotification('Movimiento registrado exitosamente', 'success');
                return response.data;
            }
            throw new Error(response.mensaje || 'Error al registrar movimiento');
        } catch (error) {
            Utils.showNotification(error.message, 'error');
            return null;
        }
    },

    async obtener(id) {
        try {
            const response = await API.get(`/api/transactions/${id}`);
            if (response.status === 200 && response.data) return response.data;
            return null;
        } catch(e) { return null; }
    },

    async actualizar(id, data) {
        const wsId = Workspace.getActiveId();
        try {
            // Re-using the same body builder logic as in crear(), slightly simplified
            const body = {
                workspaceId: wsId,
                tipo: data.tipo,
                fecha: data.fecha,
                monto: parseFloat(data.monto),
                descripcion: data.descripcion || '',
                medioPago: data.medioPago,
                categoriaId: parseInt(data.categoriaId, 10),
                beneficiarioId: data.beneficiarioId ? parseInt(data.beneficiarioId, 10) : null
            };
            const response = await API.put(`/api/transactions/${id}`, body);
            if (response.status === 200) {
                Utils.showNotification('Movimiento actualizado', 'success');
                return true;
            }
            return false;
        } catch(e) {
            Utils.showNotification(e.message, 'error');
            return false;
        }
    },

    async eliminar(id) {
        try {
            const response = await API.delete(`/api/transactions/${id}`);
            if (response.status === 200 || response.status === 204) {
                Utils.showNotification('Movimiento eliminado', 'success');
                return true;
            }
            return false;
        } catch(e) {
            Utils.showNotification(e.message, 'error');
            return false;
        }
    }
};

window.Movimientos = Movimientos;
