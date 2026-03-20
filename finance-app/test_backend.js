const baseUrl = 'https://finanzas-api.ubunifusoft.digital';

async function testApi() {
    try {
        console.log("1. Registrando usuario de prueba...");
        const registerResponse = await fetch(baseUrl + '/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre: 'Test Bot', email: 'bot_' + Date.now() + '@test.com', password: 'password123' })
        });
        const registerData = await registerResponse.json();
        console.log("Registro:", registerResponse.status, registerData);

        const token = registerData.token || (registerData.data ? registerData.data.token : null);
        if (!token) {
            console.log("No recibí token, intentando login...");
            const loginResp = await fetch(baseUrl + '/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: registerData.email || 'bot@test.com', password: 'password123' })
            });
            const loginData = await loginResp.json();
            console.log("Login:", loginResp.status, loginData);
            process.exit(1);
        }

        const headers = {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token
        };

        console.log("2. Buscando workspaces...");
        const wsResp = await fetch(baseUrl + '/api/workspaces', { headers });
        const wsData = await wsResp.json();
        console.log("Workspaces:", wsResp.status, JSON.stringify(wsData).substring(0, 100));
        
        let wsId = 1;
        let wss = wsData.data || wsData;
        if (Array.isArray(wss) && wss.length > 0) {
            wsId = wss[0].id;
        }

        console.log("3. Intentando GET /api/cuentas...");
        const cuentasResp = await fetch(baseUrl + '/api/cuentas?workspaceId=' + wsId, { headers });
        console.log("GET /api/cuentas:", cuentasResp.status, await cuentasResp.text());

        console.log("4. Intentando GET /api/accounts...");
        const accountsResp = await fetch(baseUrl + '/api/accounts?workspaceId=' + wsId, { headers });
        console.log("GET /api/accounts:", accountsResp.status, await accountsResp.text());
        
        console.log("5. Intentando GET /api/cuentas-bancarias...");
        const cbResp = await fetch(baseUrl + '/api/cuentas-bancarias?workspaceId=' + wsId, { headers });
        console.log("GET /api/cuentas-bancarias:", cbResp.status, await cbResp.text());

    } catch (e) {
        console.error("Error global:", e);
    }
}

testApi();
