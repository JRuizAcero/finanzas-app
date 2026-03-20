// utils.js

const Utils = {
    showNotification: (message, type = 'success') => {
        const container = document.getElementById('notification-container');
        const notif = document.createElement('div');
        notif.className = `notification ${type}`;
        notif.innerText = message;
        
        container.appendChild(notif);

        // Remove after 3 seconds
        setTimeout(() => {
            if (notif.parentNode) {
                notif.parentNode.removeChild(notif);
            }
        }, 3000);
    },

    formatCurrency: (amount) => {
        return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(amount);
    },

    formatDate: (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('es-CO').format(date);
    },
    
    setLoadingState: (buttonId, isLoading, originalText = 'Guardar') => {
        const btn = document.getElementById(buttonId);
        if(!btn) return;
        
        if (isLoading) {
            btn.disabled = true;
            btn.innerText = 'Cargando...';
        } else {
            btn.disabled = false;
            btn.innerText = originalText;
        }
    }
};

window.Utils = Utils;
