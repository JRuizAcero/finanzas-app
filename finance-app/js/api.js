// api.js

const API_BASE_URL = 'https://finanzas-api.ubunifusoft.digital';

const API = {
    getAuthToken() {
        return localStorage.getItem('token');
    },

    async request(endpoint, method = 'GET', body = null) {
        const url = `${API_BASE_URL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json'
        };

        const token = this.getAuthToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const options = {
            method,
            headers
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    // Unauthorized - handle logout
                    Auth.logout();
                    throw new Error('Sesión expirada o no autorizada');
                }
                
                // Tratar de devolver el mensaje de la API si existe, o el status text
                throw new Error(data.mensaje || data.message || `Error ${response.status}: ${response.statusText}`);
            }

            return data; // Usualmente response de Spring: { status, mensaje, data }
        } catch (error) {
            console.error(`API Error on ${method} ${endpoint}:`, error);
            throw error;
        }
    },

    get(endpoint) {
        return this.request(endpoint, 'GET');
    },

    post(endpoint, body) {
        return this.request(endpoint, 'POST', body);
    },

    put(endpoint, body) {
        return this.request(endpoint, 'PUT', body);
    },

    delete(endpoint) {
        return this.request(endpoint, 'DELETE');
    }
};

window.API = API;
