// Adds the CSRF token to every request that changes data.
(() => {
    const originalFetch = window.fetch.bind(window);

    const readToken = () => (document.cookie.match(/(?:^|;\s*)safe_csrf=([^;]+)/) || [])[1] || '';

    function send(input, options) {
        const headers = new Headers(options.headers || {});
        headers.set('X-CSRF-Token', readToken());
        return originalFetch(input, { ...options, headers });
    }

    window.fetch = async (input, options = {}) => {
        const method = (options.method || 'GET').toUpperCase();
        if (method === 'GET' || method === 'HEAD') return originalFetch(input, options);

        const response = await send(input, options);
        if (response.status !== 403) return response;

        // The token may be out of date (for example after logging in again).
        await originalFetch('/api/csrf-token', { cache: 'no-store' });
        return send(input, options);
    };

    // sendBeacon cannot set headers, so use a keepalive request instead.
    navigator.sendBeacon = url => {
        send(url, { method: 'POST', keepalive: true });
        return true;
    };
})();
