import React, { useState, useEffect } from 'react';
import './App.css';
import { API } from './helpers/api';
import { Toast } from '@douyinfe/semi-ui';

function App() {
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [results, setResults] = useState(null);
    const [stars, setStars] = useState([]);

    useEffect(() => {
        const newStars = [];
        for (let i = 0; i < 100; i++) {
            newStars.push({
                id: i,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
            });
        }
        setStars(newStars);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token) {
            setError('请输入API Key');
            return;
        }
        if (!/^sk-[a-zA-Z0-9]{48}$/.test(token)) {
            Toast.error('令牌格式非法！');
            return;
        }

        setLoading(true);
        setError('');
        setResults(null);
        let newTabData = { balance: 0, usage: 0, accessdate: 0, logs: [], tokenValid: false };

        try {
            const baseUrl = JSON.parse(process.env.REACT_APP_BASE_URL)[Object.keys(JSON.parse(process.env.REACT_APP_BASE_URL))[0]];
            if (process.env.REACT_APP_SHOW_BALANCE === "true") {
                const subscription = await API.get(`${baseUrl}/v1/dashboard/billing/subscription`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const subscriptionData = subscription.data;
                newTabData.balance = subscriptionData.hard_limit_usd;
                newTabData.tokenValid = true;

                let now = new Date();
                let start = new Date(now.getTime() - 100 * 24 * 3600 * 1000);
                let start_date = `${start.getFullYear()}-${start.getMonth() + 1}-${start.getDate()}`;
                let end_date = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
                const res = await API.get(`${baseUrl}/v1/dashboard/billing/usage?start_date=${start_date}&end_date=${end_date}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = res.data;
                newTabData.usage = data.total_usage / 100;
            }

            if (process.env.REACT_APP_SHOW_DETAIL === "true") {
                const logRes = await API.get(`${baseUrl}/api/log/token?key=${token}`);
                const { success, message, data: logData } = logRes.data;
                if (success) {
                    newTabData.logs = logData.reverse();
                } else {
                    setError('查询调用详情失败，请输入正确的令牌');
                }
            }
            setResults(newTabData);

        } catch (err) {
            setError('网络错误，请稍后重试');
            console.error('查询错误:', err);
        } finally {
            setLoading(false);
        }
    };

    const renderResults = () => {
        if (!results) return null;

        const { balance, usage, logs, tokenValid } = results;

        if (!tokenValid) {
            return <p style={{ textAlign: 'center', color: '#ccc', padding: '20px' }}>令牌无效或已过期</p>;
        }

        return (
            <div className="token-card">
                <div className="token-header">
                    <div className="token-name">令牌信息</div>
                </div>

                <div className="token-details">
                    <div className="detail-item">
                        <div className="detail-label">令牌总额</div>
                        <div className="detail-value">{balance === 100000000 ? "无限" : balance === "未知" || balance === undefined ? "未知" : `${balance.toFixed(3)}`}</div>
                    </div>

                    <div className="detail-item">
                        <div className="detail-label">剩余额度</div>
                        <div className="detail-value">{balance === 100000000 ? "无限制" : balance === "未知" || usage === "未知" || balance === undefined || usage === undefined ? "未知" : `${(balance - usage).toFixed(3)}`}</div>
                    </div>

                    <div className="detail-item">
                        <div className="detail-label">已用额度</div>
                        <div className="detail-value">{balance === 100000000 ? "不进行计算" : usage === "未知" || usage === undefined ? "未知" : `${usage.toFixed(3)}`}</div>
                    </div>
                </div>

                {logs.length > 0 && (
                    <div style={{ marginTop: '20px' }}>
                        <h4>调用详情</h4>
                        <div className="table-container">
                            <table className="logs-table">
                                <thead>
                                    <tr>
                                        <th>时间</th>
                                        <th>模型</th>
                                        <th>Token</th>
                                        <th>花费</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map(log => (
                                        <tr key={log.id}>
                                            <td>{new Date(log.created_at * 1000).toLocaleString('zh-CN')}</td>
                                            <td>{log.model_name}</td>
                                            <td>{log.prompt_tokens + log.completion_tokens}</td>
                                            <td>¥{(log.quota / 500000).toFixed(4)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="app-container">
            {stars.map(star => (
                <div
                    key={star.id}
                    className="star"
                    style={{
                        top: star.top,
                        left: star.left,
                        animationDelay: star.animationDelay,
                    }}
                />
            ))}
            <div className="container">
                <div className="header">
                    <h1>API Key 使用量查询</h1>
                    <p>输入您的API Key来查询使用情况</p>
                </div>

                <form className="search-form" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="tokenInput">API Key:</label>
                        <input
                            type="text"
                            id="tokenInput"
                            placeholder="请输入您的API Key"
                            required
                            value={token}
                            onChange={(e) => setToken(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="search-btn" disabled={loading}>
                        {loading ? '查询中...' : '查询使用量'}
                    </button>
                </form>

                {loading && <div className="loading">正在查询中，请稍候...</div>}
                {error && <div className="error">{error}</div>}

                <div className="results">
                    {renderResults()}
                </div>
            </div>
        </div>
    );
}

export default App;
