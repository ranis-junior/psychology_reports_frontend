const API_BASE_URL = 'http://127.0.0.1:8000'; // Substitua pela sua URL base
let refreshTokenPromise = null;

// Interceptor para adicionar o token JWT antes da requisição
const requestInterceptor = (config) => {
    const token = localStorage.getItem('authToken'); // Ou use Pinia para pegar o token

    // Adiciona headers padrão (Content-Type, Authorization, etc.)
    const headers = new Headers(config.headers || {});

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    return {
        ...config,
        headers,
    };
};
// Interceptor para tratar erros globais
const responseInterceptor = async (response) => {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw {
            status: response.status,
            data: errorData,
            message: errorData.message || `Erro HTTP! Status: ${response.status}`
        };
    }
    return response.json();
};

// Fetch wrapper com interceptors
const httpClient = async (endpoint, config = {}) => {
    try {
        // Aplica interceptor de requisição
        const interceptedConfig = requestInterceptor(config);

        console.debug(`${API_BASE_URL}${endpoint}`);
        console.debug('config', config);

        // Faz a requisição
        const response = await fetch(`${API_BASE_URL}${endpoint}`, interceptedConfig);

        // Trata resposta
        if (config.method !== 'DELETE') {
            let json = await responseInterceptor(response);
            if (json != null) {
                json['status_code'] = response.status;
            }
            return json;
        } else {
            return null
        }

    } catch (error) {
        // Tratamento específico para erro 401 (token expirado)
        if (error?.status === 401 && !config._retry) {
            config._retry = true; // Evita loop

            try {
                // Evita múltiplas chamadas de refresh concorrentes
                refreshTokenPromise = refreshTokenPromise || httpClient.post('/refresh-token');
                const newToken = await refreshTokenPromise;
                refreshTokenPromise = null;

                localStorage.setItem('authToken', newToken.token);

                // Repete a requisição original com novo token
                const retryConfig = {
                    ...config,
                    headers: {...config.headers, Authorization: `Bearer ${newToken.token}`}
                };
                return httpClient(endpoint, retryConfig);

            } catch (refreshError) {
                localStorage.removeItem('authToken');
                window.location.href = '/login';
                throw {message: 'Sessão expirada. Faça login novamente.'};
            }
        }

        // Outros erros
        throw error;
    }
};

// Métodos auxiliares (opcional)
httpClient.get = (endpoint, headers) => httpClient(endpoint, {method: 'GET'}, headers);
httpClient.post = (endpoint, body, headers) => httpClient(endpoint, {
    method: 'POST',
    body,
    headers,
});

httpClient.put = (endpoint, body, headers) => httpClient(endpoint, {
    method: 'PUT',
    body,
    headers,
});

httpClient.delete = (endpoint, headers) => httpClient(endpoint, {method: 'DELETE', headers});

export default httpClient;