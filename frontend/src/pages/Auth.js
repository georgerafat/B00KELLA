import { useState } from 'react';

import { useNavigate } from 'react-router-dom';

import api from '../utils/api';

export default function Auth() {
    const [mode, setMode] = useState('login');
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const submit = async(e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
            const payload = mode === 'login' ? { email: form.email, password: form.password } : { name: form.name, email: form.email, password: form.password };

            const res = await api.post(endpoint, payload);

            // Store token and user data
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));

            // Redirect to home
            navigate('/');
        } catch (err) {
            setError(err.response ? .data ? .message || err.response ? .data ? .errors ? .[0] ? .msg || 'Failed to authenticate');
        } finally {
            setLoading(false);
        }
    };

    return ( <
        div className = "max-w-md mx-auto mt-8 p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg" >
        <
        h1 className = "text-3xl font-bold mb-6 text-center" > { mode === 'login' ? 'Login' : 'Sign Up' } <
        /h1>

        {
            error && ( <
                div className = "mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded" > { error } <
                /div>
            )
        }

        <
        form onSubmit = { submit }
        className = "space-y-4" > {
            mode === 'signup' && ( <
                div >
                <
                label className = "block text-sm font-medium mb-1" > Name < /label> <
                input className = "w-full border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                placeholder = "Your name"
                value = { form.name }
                onChange = {
                    (e) => setForm({...form, name: e.target.value })
                }
                required /
                >
                <
                /div>
            )
        }

        <
        div >
        <
        label className = "block text-sm font-medium mb-1" > Email < /label> <
        input className = "w-full border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        placeholder = "your@email.com"
        type = "email"
        value = { form.email }
        onChange = {
            (e) => setForm({...form, email: e.target.value })
        }
        required /
        >
        <
        /div>

        <
        div >
        <
        label className = "block text-sm font-medium mb-1" > Password < /label> <
        input className = "w-full border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        placeholder = "••••••••"
        type = "password"
        value = { form.password }
        onChange = {
            (e) => setForm({...form, password: e.target.value })
        }
        required minLength = { 6 }
        /> < /
        div >

        <
        button type = "submit"
        disabled = { loading }
        className = "w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors" > { loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account' } <
        /button> < /
        form >

        <
        button onClick = {
            () => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setError('');
            }
        }
        className = "mt-4 text-sm text-blue-600 dark:text-blue-400 hover:underline w-full text-center" > { mode === 'login' ? 'Need an account? Sign up' : 'Have an account? Login' } <
        /button> < /
        div >
    );
}