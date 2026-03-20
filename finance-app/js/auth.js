// auth.js

const Auth = {
    isAuthenticated() {
        return !!localStorage.getItem('token');
    },

    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    async login(email, password) {
        try {
            const response = await API.post('/api/auth/login', { email, password });
            if (response.status === 200 && response.data) {
                this.saveSession(response.data);
                return true;
            }
            throw new Error(response.mensaje || 'Error en login');
        } catch (error) {
            Utils.showNotification(error.message, 'error');
            return false;
        }
    },

    async register(nombre, email, password) {
        try {
            const response = await API.post('/api/auth/registro', { nombre, email, password });
            if (response.status === 200 && response.data) {
                this.saveSession(response.data);
                return true;
            }
            throw new Error(response.mensaje || 'Error en registro');
        } catch (error) {
            Utils.showNotification(error.message, 'error');
            return false;
        }
    },

    saveSession(data) {
        // data es tipo AuthResponse: token, email, nombre, workspaces[]
        localStorage.setItem('token', data.token);
        
        const userObj = {
            nombre: data.nombre,
            email: data.email
        };
        localStorage.setItem('user', JSON.stringify(userObj));

        // Por defecto guardamos el primer workspace que nos entregue la API
        if (data.workspaces && data.workspaces.length > 0) {
            Workspace.setActive(data.workspaces[0].id, data.workspaces[0].nombre);
        }
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('active_workspace_id');
        localStorage.removeItem('active_workspace_name');
        
        // Disparar evento para que app.js lo tome si es necesario
        window.dispatchEvent(new Event('auth_changed'));
    }
};

window.Auth = Auth;
