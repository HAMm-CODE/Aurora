import axios from 'axios';
import { useState, useEffect, useCallback } from 'react';
const api = axios.create({
    baseURL: "http://localhost:8080/api/",
    headers: { 'Content-Type': 'application/json' },
});
export default function useAxios({ url, method = 'get', body, immediate = true, }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.request({
                url,
                method,
                data: body,
            });
            setData(response.data);
        }
        catch (err) {
            setError(err.response?.data?.message || err.message);
        }
        finally {
            setLoading(false);
        }
    }, [url, method, body]);
    useEffect(() => {
        if (immediate) {
            fetchData();
        }
    }, []);
    return { data, loading, error, refetch: fetchData };
}
