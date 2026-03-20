// app.js

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Referencias UI genéricas ---
    const viewAuth = document.getElementById('auth-view');
    const viewDashboard = document.getElementById('app-view');
    const formLogin = document.getElementById('login-form');
    // Elements for register toggle
    const registerFields = document.getElementById('register-fields');
    const btnToggleAuth = document.getElementById('btn-toggle-auth');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const authToggleText = document.getElementById('auth-toggle-text');
    const authToggleCta = document.getElementById('auth-toggle-cta');
    let isRegistering = false;
    
    const panels = document.querySelectorAll('.panel');
    const sidebarNav = document.getElementById('sidebar-nav');
    const navLinks = sidebarNav ? sidebarNav.querySelectorAll('.nav-link') : [];

    // --- Inicialización ---
    checkAuthState();

    window.addEventListener('auth_changed', checkAuthState);

    function checkAuthState() {
        if (Auth.isAuthenticated()) {
            if(viewAuth) viewAuth.classList.add('hidden');
            if(viewDashboard) viewDashboard.classList.remove('hidden');
            
            // Cargar panel por defecto
            switchPanel('panel-movimientos', document.getElementById('nav-movimientos'));
        } else {
            if(viewDashboard) viewDashboard.classList.add('hidden');
            if(viewAuth) viewAuth.classList.remove('hidden');
            isRegistering = false;
            updateAuthUI();
        }
    }

    // --- Navegación Dashboard ---
    function switchPanel(panelId, activeLinkElement) {
        // Toggle nav links
        if(navLinks.length > 0) {
            navLinks.forEach(l => {
                l.classList.remove('active');
                l.classList.add('inactive');
            });
            if(activeLinkElement) {
                activeLinkElement.classList.remove('inactive');
                activeLinkElement.classList.add('active');
            }
        }
        
        // Toggle panels
        panels.forEach(p => {
            if(p.id === panelId) {
                p.classList.remove('hidden');
                loadPanel(panelId);
            } else {
                p.classList.add('hidden');
            }
        });
    }

    if(navLinks.length > 0) {
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                // Extract panel id from link id (e.g. nav-categorias -> panel-categorias)
                const panelId = link.id.replace('nav-', 'panel-');
                switchPanel(panelId, link);
            });
        });
    }

    const btnLogout = document.getElementById('btn-logout');
    if(btnLogout) {
        btnLogout.addEventListener('click', (e) => {
            e.preventDefault();
            Auth.logout();
        });
    }

    // --- Navegación Auth ---
    function updateAuthUI() {
        if(isRegistering) {
            registerFields.classList.remove('hidden');
            authTitle.innerText = 'Crear Cuenta';
            authSubtitle.innerText = 'Comienza tu viaje editorial aquí.';
            authSubmitBtn.innerText = 'Registrarse';
            authToggleText.innerText = '¿Ya tienes una cuenta?';
            authToggleCta.innerText = 'Iniciar Sesión';
            document.getElementById('login-firstName').required = true;
            document.getElementById('login-lastName').required = true;
        } else {
            registerFields.classList.add('hidden');
            authTitle.innerText = 'Bienvenido';
            authSubtitle.innerText = 'Ingresa tus credenciales para acceder a tu portafolio.';
            authSubmitBtn.innerText = 'Iniciar Sesión';
            authToggleText.innerText = '¿No tienes una cuenta editorial?';
            authToggleCta.innerText = 'Crear cuenta';
            document.getElementById('login-firstName').required = false;
            document.getElementById('login-lastName').required = false;
            if(formLogin) formLogin.reset();
        }
    }

    if(btnToggleAuth) {
        btnToggleAuth.addEventListener('click', () => {
            isRegistering = !isRegistering;
            updateAuthUI();
        });
    }

    // --- Eventos Auth Forms ---
    if(formLogin) {
        formLogin.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const pass = document.getElementById('login-password').value;
            
            if(isRegistering) {
                const nombre = document.getElementById('login-firstName').value + ' ' + document.getElementById('login-lastName').value;
                Utils.setLoadingState('auth-submit-btn', true, 'Procesando...');
                const success = await Auth.register(nombre, email, pass);
                Utils.setLoadingState('auth-submit-btn', false, 'Registrarse');
                if(success) checkAuthState();
            } else {
                Utils.setLoadingState('auth-submit-btn', true, 'Procesando...');
                const success = await Auth.login(email, pass);
                Utils.setLoadingState('auth-submit-btn', false, 'Iniciar Sesión');
                if(success) checkAuthState();
            }
        });
    }

    // --- Utilidades Globales UI ---
    window.eliminarItem = async function(modulo, id) {
        if(!confirm('¿Estás seguro de eliminar este registro?')) return;
        
        let exito = false;
        if(modulo === 'categorias') exito = await Categorias.eliminar(id);
        else if(modulo === 'beneficiarios') exito = await Beneficiarios.eliminar(id);
        else if(modulo === 'movimientos') exito = await Movimientos.eliminar(id);
        else if(modulo === 'presupuestos') exito = await Presupuestos.eliminar(id);
        
        if(exito) {
            if(modulo === 'categorias') refreshCategoriasTable();
            else if(modulo === 'beneficiarios') refreshBeneficiariosTable();
            else if(modulo === 'movimientos') { refreshMovimientosTable(); refreshDashboard(); }
            else if(modulo === 'presupuestos') refreshPresupuestosTable();
        }
    };

    // --- Lógica de Paneles ---
    function loadPanel(panelId) {
        if (panelId === 'panel-dashboard') {
            refreshDashboard();
        } else if (panelId === 'panel-categorias') {
            refreshCategoriasTable();
        } else if (panelId === 'panel-beneficiarios') {
            refreshBeneficiariosTable();
        } else if (panelId === 'panel-presupuestos') {
            refreshPresupuestosTable();
        } else if (panelId === 'panel-movimientos') {
            refreshMovimientosTable();
            // Pre-cargar selects del form para cuando se abra
            cargarSelectsMovimiento();
        }
    }

    // --- Panel: Dashboard ---
    async function refreshDashboard() {
        try {
            const resumen = await Reportes.dashboardResumen();
            if(!resumen) {
                // Return gracefully if endpoint fails
                console.error("No se pudo obtener el resumen");
                return;
            }

            const balEl = document.getElementById('dash-balance');
            const ingEl = document.getElementById('dash-ingresos');
            const gasEl = document.getElementById('dash-gastos');

            // According to common conventions, the resumen object might have:
            // balance, totalIngresos, totalGastos (or similar)
            // We parse safely
            const balance = typeof resumen.balance !== 'undefined' ? resumen.balance :
                            typeof resumen.balanceTotal !== 'undefined' ? resumen.balanceTotal : 0;
            const ingresos = typeof resumen.totalIngresos !== 'undefined' ? resumen.totalIngresos :
                             typeof resumen.ingresosTotales !== 'undefined' ? resumen.ingresosTotales : 0;
            const gastos = typeof resumen.totalGastos !== 'undefined' ? resumen.totalGastos :
                           typeof resumen.gastosTotales !== 'undefined' ? resumen.gastosTotales : 0;

            if(balEl) balEl.innerText = Utils.formatCurrency(balance);
            if(ingEl) ingEl.innerText = Utils.formatCurrency(ingresos);
            if(gasEl) gasEl.innerText = Utils.formatCurrency(gastos);
        } catch(e) {
            console.error("Error refreshing dashboard stats", e);
        }
    }

    // --- Panel: Categorías ---
    document.getElementById('btn-new-categoria').addEventListener('click', () => {
        document.getElementById('form-categoria').classList.remove('hidden');
    });

    document.getElementById('btn-cancel-categoria').addEventListener('click', () => {
        document.getElementById('form-categoria').classList.add('hidden');
        document.getElementById('categoria-form').reset();
    });

    document.getElementById('categoria-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('cat-nombre').value;
        const tipo = document.getElementById('cat-tipo').value;
        const result = await Categorias.crear(nombre, tipo);
        if (result) {
            document.getElementById('btn-cancel-categoria').click();
            refreshCategoriasTable();
        }
    });

    async function refreshCategoriasTable() {
        const tbody = document.getElementById('table-body-categorias');
        tbody.innerHTML = '<div class="text-center p-4">Cargando...</div>';
        
        const data = await Categorias.listar();
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<div class="text-center p-4 text-slate-500">No hay categorías registradas</div>';
            return;
        }

        data.forEach(c => {
            const div = document.createElement('div');
            div.className = "group flex flex-col md:flex-row md:items-center justify-between p-6 bg-surface-container-lowest rounded-xl hover:bg-white hover:shadow-xl transition-all duration-300 border border-outline-variant/10";
            const icon = c.tipo === 'INGRESO' ? 'account_balance_wallet' : 'shopping_bag';
            const bgClass = c.tipo === 'INGRESO' ? 'bg-secondary-fixed text-on-secondary-fixed' : 'bg-tertiary-fixed text-on-tertiary-fixed';
            const badgeClass = c.tipo === 'INGRESO' ? 'bg-secondary text-white' : 'bg-error text-white';
            
            div.innerHTML = `
                <div class="flex items-center gap-6 mb-4 md:mb-0">
                    <div class="h-14 w-14 rounded-xl ${bgClass} flex items-center justify-center">
                        <span class="material-symbols-outlined text-2xl fill-icon">${icon}</span>
                    </div>
                    <div>
                        <h3 class="text-lg font-bold editorial-headline text-on-surface">${c.nombre}</h3>
                        <p class="text-xs text-on-surface-variant font-label uppercase ${c.activa ? '' : 'text-error'}">${c.activa ? 'Activa' : 'Inactiva'}</p>
                    </div>
                </div>
                <div class="flex items-center justify-between md:justify-end gap-6 md:gap-8 w-full md:w-auto">
                    <div class="px-4 py-1.5 rounded-full ${badgeClass} text-[10px] font-black uppercase tracking-widest">
                        ${c.tipo}
                    </div>
                    <button onclick="eliminarItem('categorias', ${c.id})" title="Eliminar" class="text-slate-300 hover:text-error transition-colors mt-1">
                        <span class="material-symbols-outlined">delete</span>
                    </button>
                </div>
            `;
            tbody.appendChild(div);
        });
    }

    // --- Panel: Beneficiarios ---
    document.getElementById('btn-new-beneficiario').addEventListener('click', () => {
        document.getElementById('form-beneficiario').classList.remove('hidden');
    });

    document.getElementById('btn-cancel-beneficiario').addEventListener('click', () => {
        document.getElementById('form-beneficiario').classList.add('hidden');
        document.getElementById('beneficiario-form').reset();
    });

    document.getElementById('beneficiario-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('ben-nombre').value;
        const result = await Beneficiarios.crear(nombre);
        if (result) {
            document.getElementById('btn-cancel-beneficiario').click();
            refreshBeneficiariosTable();
        }
    });

    async function refreshBeneficiariosTable() {
        const tbody = document.getElementById('table-body-beneficiarios');
        tbody.innerHTML = '<div class="text-center p-4">Cargando...</div>';
        
        const data = await Beneficiarios.listar();
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<div class="text-center p-4 text-slate-500">No hay beneficiarios registrados</div>';
            return;
        }

        data.forEach(ben => {
            const div = document.createElement('div');
            div.className = "grid grid-cols-12 items-center bg-surface-container-lowest rounded-2xl p-6 hover:bg-white transition-all group border border-outline-variant/10";
            div.innerHTML = `
                <div class="col-span-8 flex items-center gap-4">
                    <div class="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center text-primary">
                        <span class="material-symbols-outlined fill-icon">person</span>
                    </div>
                    <div>
                        <p class="font-headline font-bold text-on-surface">${ben.nombre}</p>
                        <p class="text-on-surface-variant text-xs font-label">ID: ${ben.id}</p>
                    </div>
                </div>
                <div class="col-span-4 flex justify-end gap-4">
                    <span class="bg-surface-container-highest text-primary text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter self-center">
                        ${ben.activo ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                    <button onclick="eliminarItem('beneficiarios', ${ben.id})" title="Eliminar" class="text-slate-300 hover:text-error transition-colors">
                        <span class="material-symbols-outlined">delete</span>
                    </button>
                </div>
            `;
            tbody.appendChild(div);
        });
    }

    // --- Panel: Presupuestos ---
    document.getElementById('btn-new-presupuesto').addEventListener('click', () => {
        document.getElementById('form-presupuesto').classList.remove('hidden');
    });

    document.getElementById('btn-cancel-presupuesto').addEventListener('click', () => {
        document.getElementById('form-presupuesto').classList.add('hidden');
        document.getElementById('presupuesto-form').reset();
    });

    document.getElementById('presupuesto-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('pres-nombre').value;
        const monto = document.getElementById('pres-monto').value;
        const fi = document.getElementById('pres-fecha-inicio').value;
        const ff = document.getElementById('pres-fecha-fin').value;
        
        const result = await Presupuestos.crear(nombre, monto, fi, ff);
        if (result) {
            document.getElementById('btn-cancel-presupuesto').click();
            refreshPresupuestosTable();
        }
    });

    async function refreshPresupuestosTable() {
        const tbody = document.getElementById('table-body-presupuestos');
        tbody.innerHTML = '<div class="text-center p-4">Cargando...</div>';
        
        const data = await Presupuestos.listar();
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<div class="text-center p-4 text-slate-500">No hay presupuestos registrados</div>';
            return;
        }

        data.forEach(p => {
            const div = document.createElement('div');
            div.className = "grid grid-cols-12 items-center bg-surface-container-lowest rounded-2xl p-6 hover:bg-white transition-all border border-outline-variant/10";
            div.innerHTML = `
                <div class="col-span-4 flex items-center gap-4">
                    <div class="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary">
                        <span class="material-symbols-outlined">account_balance_wallet</span>
                    </div>
                    <span class="font-headline font-bold text-on-surface text-sm md:text-base">${p.nombre}</span>
                </div>
                <div class="col-span-3">
                    <span class="font-weight-bold text-sm md:text-base text-secondary">${Utils.formatCurrency(p.montoLimite || p.monto_limite)}</span>
                </div>
                <div class="col-span-5 text-right flex flex-col md:flex-row md:items-center md:justify-end gap-4 text-xs md:text-sm text-on-surface-variant font-label">
                    <div class="gap-2 flex items-center">
                        <span>${Utils.formatDate(p.fechaInicio || p.fecha_inicio)}</span>
                        <span class="hidden md:inline">arr.</span>
                        <span>${Utils.formatDate(p.fechaFin || p.fecha_fin)}</span>
                    </div>
                    <button onclick="eliminarItem('presupuestos', ${p.id})" title="Eliminar" class="text-slate-300 hover:text-error transition-colors ml-4 mt-1 md:mt-0">
                        <span class="material-symbols-outlined">delete</span>
                    </button>
                </div>
            `;
            tbody.appendChild(div);
        });
    }

    // --- Panel: Movimientos ---
    const formMovBox = document.getElementById('form-movimiento');
    document.getElementById('btn-new-movimiento').addEventListener('click', async () => {
        // Validation: Must have at least one category
        const categorias = await Categorias.listar();
        if (categorias.length === 0) {
            Utils.showNotification('Debe crear al menos una categoría antes de registrar un movimiento', 'error');
            return;
        }
        formMovBox.classList.remove('hidden');
        document.getElementById('mov-fecha').valueAsDate = new Date(); // set today
    });

    document.getElementById('btn-cancel-movimiento').addEventListener('click', () => {
        formMovBox.classList.add('hidden');
        document.getElementById('movimiento-form').reset();
    });

    document.getElementById('movimiento-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const data = {
            tipo: document.getElementById('mov-tipo').value,
            fecha: document.getElementById('mov-fecha').value,
            monto: document.getElementById('mov-monto').value,
            categoriaId: document.getElementById('mov-categoria').value,
            beneficiarioId: document.getElementById('mov-beneficiario').value,
            descripcion: document.getElementById('mov-descripcion').value,
            medioPago: document.getElementById('mov-medio-pago').value,
            cuentaId: document.getElementById('mov-cuenta').value,
            presupuestoId: document.getElementById('mov-presupuesto').value
        };

        const result = await Movimientos.crear(data);
        if (result) {
            document.getElementById('btn-cancel-movimiento').click();
            refreshMovimientosTable();
        }
    });

    async function refreshMovimientosTable() {
        const tbody = document.getElementById('table-body-movimientos');
        tbody.innerHTML = '<tr><td colspan="4" class="text-center p-6 text-slate-500">Cargando...</td></tr>';
        
        const data = await Movimientos.listar();
        tbody.innerHTML = '';
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center p-6 text-slate-500">No hay movimientos registrados</td></tr>';
            return;
        }

        data.sort((a, b) => b.id - a.id);

        data.forEach(mov => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-surface-container-lowest transition-colors group cursor-pointer";
            const badgeClass = mov.tipo === 'INGRESO' ? 'bg-secondary-fixed text-on-secondary-fixed' : 'bg-tertiary-fixed text-on-tertiary-fixed';
            const icon = mov.tipo === 'INGRESO' ? 'business' : 'restaurant';
            const iconColor = mov.tipo === 'INGRESO' ? 'text-primary' : 'text-tertiary';
            
            tr.innerHTML = `
                <td class="px-6 py-6">
                    <span class="block text-sm font-bold text-on-surface">${Utils.formatDate(mov.fecha)}</span>
                </td>
                <td class="px-6 py-6">
                    <span class="${badgeClass} px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase">${mov.tipo}</span>
                </td>
                <td class="px-6 py-6 font-bold">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center">
                            <span class="material-symbols-outlined text-sm ${iconColor}">${icon}</span>
                        </div>
                        <span class="text-sm font-semibold text-on-surface">${mov.beneficiarioNombre || '-'} - ${mov.descripcion || 'Sin nota'}</span>
                    </div>
                </td>
                <td class="px-6 py-6 text-right relative">
                    <div class="flex items-center justify-end gap-4">
                        <span class="text-lg font-black font-headline ${mov.tipo === 'INGRESO' ? 'text-secondary' : 'text-error'}">${mov.tipo === 'INGRESO' ? '+' : '-'}${Utils.formatCurrency(mov.monto)}</span>
                        <button onclick="eliminarItem('movimientos', ${mov.id})" title="Eliminar" class="text-slate-300 hover:text-error transition-colors">
                            <span class="material-symbols-outlined text-lg">delete</span>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Helper: Fill Selects in Movimientos Form
    async function cargarSelectsMovimiento() {
        const selCategoria = document.getElementById('mov-categoria');
        const selBeneficiario = document.getElementById('mov-beneficiario');
        
        // Categorias
        const categorias = await Categorias.listar();
        selCategoria.innerHTML = '';
        if (categorias.length === 0) {
            selCategoria.innerHTML = '<option value="">-- Sin categorías --</option>';
        } else {
            categorias.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c.id;
                opt.text = c.nombre + ` (${c.tipo})`;
                opt.dataset.tipo = c.tipo; // For logic if we want to filter by tipo
                selCategoria.appendChild(opt);
            });
        }

        // Filter Categories based on Type selected
        const tipoMovimientoCombo = document.getElementById('mov-tipo');
        
        const filterCategories = () => {
            const tipoMenu = tipoMovimientoCombo.value;
            for(let option of selCategoria.options) {
                if(option.dataset.tipo && option.dataset.tipo !== tipoMenu) {
                    option.hidden = true;
                } else {
                    option.hidden = false;
                }
            }
            // Auto-select first visible
            for(let option of selCategoria.options) {
                if(!option.hidden && option.value) {
                    selCategoria.value = option.value;
                    break;
                }
            }
        };

        // Enlazar evento solo si no está enlazado
        if (!tipoMovimientoCombo.dataset.listener) {
            tipoMovimientoCombo.addEventListener('change', filterCategories);
            tipoMovimientoCombo.dataset.listener = "true";
        }
        filterCategories(); // Run once

        // Beneficiarios
        const benefs = await Beneficiarios.listar();
        selBeneficiario.innerHTML = '<option value="">-- Ninguno --</option>'; // Opcional
        benefs.forEach(b => {
             const opt = document.createElement('option');
             opt.value = b.id;
             opt.text = b.nombre;
             selBeneficiario.appendChild(opt);
        });

        // Cuentas / Medio de Pago
        const selCuenta = document.getElementById('mov-cuenta');
        try {
            const wsId = Workspace.getActiveId();
            const resCuentas = await API.get(`/api/cuentas?workspaceId=${wsId}`);
            let cuentas = Array.isArray(resCuentas) ? resCuentas : (resCuentas.data || []);
            if (!Array.isArray(cuentas) && resCuentas._embedded && resCuentas._embedded.cuentas) {
                cuentas = resCuentas._embedded.cuentas;
            }
            
            selCuenta.innerHTML = '';
            if (cuentas.length === 0) {
                // Try to create a default one for UX
                const resCrear = await API.post('/api/cuentas', {
                    workspaceId: wsId,
                    nombre: 'Cuenta Principal',
                    tipo: 'EFECTIVO',
                    saldoInicial: 0
                });
                const newId = resCrear.data ? resCrear.data.id : resCrear.id;
                const opt = document.createElement('option');
                opt.value = newId;
                opt.text = 'Cuenta Principal (EFECTIVO)';
                selCuenta.appendChild(opt);
            } else {
                cuentas.forEach(c => {
                    const opt = document.createElement('option');
                    opt.value = c.id;
                    opt.text = c.nombre + ' (' + c.tipo + ')';
                    selCuenta.appendChild(opt);
                });
            }
        } catch (e) {
            console.error('No se pudieron cargar las cuentas', e);
            selCuenta.innerHTML = '<option value="">-- Error al cargar cuentas --</option>';
        }

        // Presupuestos
        const selPresupuesto = document.getElementById('mov-presupuesto');
        if (selPresupuesto) {
            try {
                const preps = await Presupuestos.listar();
                selPresupuesto.innerHTML = '<option value="">-- Ninguno --</option>';
                preps.forEach(p => {
                    const opt = document.createElement('option');
                    opt.value = p.id;
                    opt.text = p.nombre;
                    selPresupuesto.appendChild(opt);
                });
            } catch (e) {
                console.error('Error cargando presupuestos', e);
                selPresupuesto.innerHTML = '<option value="">-- Error --</option>';
            }
        }
    }

});
