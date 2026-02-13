import { useState } from 'react'
import axios from 'axios'
import './App.css'

const API_BASE_URL = 'http://localhost:8000'

function App() {
  const [jobDescription, setJobDescription] = useState('')
  const [currentResume, setCurrentResume] = useState('')
  const [optimizedResume, setOptimizedResume] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [matchScore, setMatchScore] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleOptimize = async () => {
    if (!jobDescription.trim() || !currentResume.trim()) {
      setError('请填写岗位JD和当前简历')
      return
    }

    setLoading(true)
    setError('')
    
    try {
      const response = await axios.post(`${API_BASE_URL}/api/optimize-resume`, {
        job_description: jobDescription,
        current_resume: currentResume
      })

      setOptimizedResume(response.data.optimized_resume)
      setSuggestions(response.data.suggestions)
      setMatchScore(response.data.match_score)
    } catch (err) {
      setError(err.response?.data?.detail || '优化失败，请检查后端服务是否启动')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(optimizedResume)
    alert('已复制到剪贴板！')
  }

  const handleDownload = () => {
    const blob = new Blob([optimizedResume], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '优化后的简历.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app">
      <header className="header">
        <h1>✨ AI简历定制系统</h1>
        <p>根据岗位JD智能优化你的简历</p>
      </header>

      <div className="container">
        <div className="input-section">
          <div className="input-group">
            <label>岗位JD</label>
            <textarea
              placeholder="粘贴目标岗位的职位描述..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={12}
            />
          </div>

          <div className="input-group">
            <label>当前简历</label>
            <textarea
              placeholder="粘贴你的简历内容..."
              value={currentResume}
              onChange={(e) => setCurrentResume(e.target.value)}
              rows={12}
            />
          </div>

          <button 
            className="optimize-btn" 
            onClick={handleOptimize}
            disabled={loading}
          >
            {loading ? '🤖 AI优化中...' : '🚀 开始优化'}
          </button>

          {error && <div className="error">{error}</div>}
        </div>

        {optimizedResume && (
          <div className="result-section">
            <div className="score-card">
              <div className="score-circle">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#e0e0e0" strokeWidth="8" />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="45" 
                    fill="none" 
                    stroke="#4CAF50" 
                    strokeWidth="8"
                    strokeDasharray={`${matchScore * 2.827} 282.7`}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="score-text">
                  <span className="score-number">{matchScore}</span>
                  <span className="score-label">匹配度</span>
                </div>
              </div>
            </div>

            <div className="suggestions-card">
              <h3>💡 优化建议</h3>
              <ul>
                {suggestions.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>

            <div className="resume-card">
              <div className="resume-header">
                <h3>📄 优化后的简历</h3>
                <div className="resume-actions">
                  <button onClick={handleCopy} className="action-btn">📋 复制</button>
                  <button onClick={handleDownload} className="action-btn">💾 下载</button>
                </div>
              </div>
              <pre className="resume-content">{optimizedResume}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App

