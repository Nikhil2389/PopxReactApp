import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Camera, Mail, Lock, User, Phone, Building, Home, Search, Bell, Plus, Heart, TrendingUp, Briefcase, Clock } from 'lucide-react'

// Demo user credentials for quick testing
const DEMO_USER = {
  fullName: 'John Doe',
  phone: '9876543210',
  email: 'demo@popx.com',
  password: 'password123',
  company: 'PopX Agency',
  isAgent: 'yes'
}

// Default dashboard feed projects
const DEFAULT_PROJECTS = [
  {
    id: 1,
    tag: 'Marketing',
    tagColor: 'var(--color-primary-light)',
    tagTextColor: 'var(--color-primary)',
    title: 'PopX Branding Campaign',
    desc: 'Refresh the visual guidelines and launch social campaigns across major platforms.',
    progress: 75,
    likes: 12,
    hasLiked: false,
    time: '2 hours ago',
    members: ['JD', 'AS', 'MK']
  },
  {
    id: 2,
    tag: 'Design',
    tagColor: '#E2F9EC',
    tagTextColor: '#10B981',
    title: 'Mobile App Mockup Redesign',
    desc: 'Creating high-fidelity Figma screens for the upcoming user settings and registration flow.',
    progress: 40,
    likes: 8,
    hasLiked: false,
    time: '5 hours ago',
    members: ['JD', 'NK']
  },
  {
    id: 3,
    tag: 'Development',
    tagColor: '#FFF3E0',
    tagTextColor: '#F59E0B',
    title: 'React 19 Core Migration',
    desc: 'Upgrade client workspace components and libraries to support React 19 concurrent features.',
    progress: 90,
    likes: 24,
    hasLiked: true,
    time: '1 day ago',
    members: ['NK', 'AS', 'PT']
  }
]

function App() {
  const [screen, setScreen] = useState('landing') // 'landing' | 'login' | 'signup' | 'profile' | 'home'
  
  // Registration Form State
  const [signupForm, setSignupForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    company: '',
    isAgent: 'no' // default 'no'
  })
  
  // Login Form State
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: ''
  })
  
  // Validation Errors
  const [errors, setErrors] = useState({})
  
  // Password Visibility Toggle
  const [showPassword, setShowPassword] = useState(false)
  
  // Active Logged In User State
  const [currentUser, setCurrentUser] = useState(() => {
    // Check if user is already logged in
    const stored = localStorage.getItem('popx_current_user')
    return stored ? JSON.parse(stored) : null
  })
  
  // Initialize screen state if logged in
  useState(() => {
    if (currentUser) {
      setScreen('home')
    }
  })

  // Projects feed state
  const [projects, setProjects] = useState(() => {
    const stored = localStorage.getItem('popx_projects')
    return stored ? JSON.parse(stored) : DEFAULT_PROJECTS
  })
  
  const [searchQuery, setSearchQuery] = useState('')
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [notificationsActive, setNotificationsActive] = useState(true)

  const updateProjects = (newProjects) => {
    setProjects(newProjects)
    localStorage.setItem('popx_projects', JSON.stringify(newProjects))
  }

  const handleLike = (id) => {
    const updated = projects.map(p => {
      if (p.id === id) {
        return {
          ...p,
          hasLiked: !p.hasLiked,
          likes: p.hasLiked ? p.likes - 1 : p.likes + 1
        }
      }
      return p
    })
    updateProjects(updated)
  }

  const handleAddTask = (e) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return
    
    const newTask = {
      id: Date.now(),
      tag: 'Task Note',
      tagColor: '#FFE4E6',
      tagTextColor: '#E11D48',
      title: newTaskTitle.trim(),
      desc: 'Added via Quick Task manager by ' + (currentUser?.fullName || 'User') + '.',
      progress: 0,
      likes: 0,
      hasLiked: false,
      time: 'Just now',
      members: [currentUser?.fullName ? currentUser.fullName.split(' ').map(n => n[0]).join('').toUpperCase() : 'U']
    }
    
    updateProjects([newTask, ...projects])
    setNewTaskTitle('')
  }


  // Handle Input Changes
  const handleSignupChange = (e) => {
    const { name, value } = e.target
    setSignupForm(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleLoginChange = (e) => {
    const { name, value } = e.target
    setLoginForm(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  // Form Validations
  const validateSignup = () => {
    const tempErrors = {}
    if (!signupForm.fullName.trim()) tempErrors.fullName = 'Full Name is required'
    
    if (!signupForm.phone.trim()) {
      tempErrors.phone = 'Phone Number is required'
    } else if (!/^\d{10}$/.test(signupForm.phone.trim())) {
      tempErrors.phone = 'Phone Number must be exactly 10 digits'
    }
    
    if (!signupForm.email.trim()) {
      tempErrors.email = 'Email Address is required'
    } else if (!/\S+@\S+\.\S+/.test(signupForm.email)) {
      tempErrors.email = 'Email Address is invalid'
    }
    
    if (!signupForm.password) {
      tempErrors.password = 'Password is required'
    } else if (signupForm.password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters'
    }
    
    if (!signupForm.company.trim()) tempErrors.company = 'Company Name is required'
    
    setErrors(tempErrors)
    return Object.keys(tempErrors).length === 0
  }

  const validateLogin = () => {
    const tempErrors = {}
    if (!loginForm.email.trim()) {
      tempErrors.email = 'Email Address is required'
    } else if (!/\S+@\S+\.\S+/.test(loginForm.email)) {
      tempErrors.email = 'Email Address is invalid'
    }
    
    if (!loginForm.password) {
      tempErrors.password = 'Password is required'
    }
    
    setErrors(tempErrors)
    return Object.keys(tempErrors).length === 0
  }

  // Form Submissions
  const handleSignupSubmit = (e) => {
    e.preventDefault()
    if (validateSignup()) {
      // Save user in local state & localStorage under their email
      const users = JSON.parse(localStorage.getItem('popx_registered_users') || '[]')
      
      // Check if user already exists
      const userExists = users.some(u => u.email.toLowerCase() === signupForm.email.toLowerCase())
      if (userExists) {
        setErrors({ email: 'This email is already registered' })
        return
      }
      
      const newUser = { ...signupForm }
      users.push(newUser)
      localStorage.setItem('popx_registered_users', JSON.stringify(users))
      
      // Auto login newly registered user
      localStorage.setItem('popx_current_user', JSON.stringify(newUser))
      setCurrentUser(newUser)
      setScreen('home')
      
      // Reset signup form
      setSignupForm({
        fullName: '',
        phone: '',
        email: '',
        password: '',
        company: '',
        isAgent: 'no'
      })
    }
  }

  const handleLoginSubmit = (e) => {
    e.preventDefault()
    if (validateLogin()) {
      const users = JSON.parse(localStorage.getItem('popx_registered_users') || '[]')
      
      // Check registered users or default demo user
      let matchedUser = users.find(
        u => u.email.toLowerCase() === loginForm.email.toLowerCase() && u.password === loginForm.password
      )
      
      // Fallback check against demo credentials
      if (!matchedUser && loginForm.email.toLowerCase() === DEMO_USER.email.toLowerCase() && loginForm.password === DEMO_USER.password) {
        matchedUser = DEMO_USER
      }

      if (matchedUser) {
        localStorage.setItem('popx_current_user', JSON.stringify(matchedUser))
        setCurrentUser(matchedUser)
        setScreen('home')
        // Reset login form
        setLoginForm({ email: '', password: '' })
      } else {
        setErrors({
          loginGeneral: 'Invalid email or password. Use demo account or create a new one.'
        })
      }
    }
  }

  // Logout Action
  const handleLogout = () => {
    localStorage.removeItem('popx_current_user')
    setCurrentUser(null)
    setScreen('landing')
  }

  // Navigation Back Action
  const handleBack = () => {
    setErrors({})
    if (screen === 'login' || screen === 'signup') {
      setScreen('landing')
    }
  }

  return (
    <div className="app-container">
      {/* Dynamic Header */}
      {screen !== 'landing' && screen !== 'profile' && screen !== 'home' && (
        <header className="screen-header">
          <button className="back-button" onClick={handleBack} aria-label="Go Back">
            <ArrowLeft size={20} />
          </button>
        </header>
      )}

      {/* Screen 1: Landing / Home Welcome */}
      {screen === 'landing' && (
        <main className="screen-content" style={{ justifyContent: 'space-between', minHeight: '100%' }}>
          <div className="landing-illustration">
            <div className="svg-wrapper">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" />
                <path d="M12 7V17M7 12H17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <h1 className="brand-title">PopX<span className="brand-dot">.</span></h1>
            <p className="brand-description">
              Create an account or sign in to configure your agency credentials and profile settings.
            </p>
          </div>
          
          <div className="button-stack">
            <button className="btn btn-primary" onClick={() => setScreen('signup')}>
              Create Account
            </button>
            <button className="btn btn-secondary" onClick={() => setScreen('login')}>
              Already Registered? Login
            </button>
          </div>
        </main>
      )}

      {/* Screen 2: Signin / Login */}
      {screen === 'login' && (
        <main className="screen-content">
          <h1 className="title-large">Signin to your PopX account</h1>
          <p className="title-desc">Enter your email and password to access your dashboard settings.</p>
          
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            {errors.loginGeneral && (
              <div className="form-error" style={{ marginBottom: 16, fontSize: '13px' }}>
                {errors.loginGeneral}
              </div>
            )}

            <div className="form-group">
              <input
                type="email"
                name="email"
                id="login-email"
                placeholder=" "
                className="form-input"
                value={loginForm.email}
                onChange={handleLoginChange}
              />
              <label htmlFor="login-email" className="form-label">Email Address *</label>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                id="login-password"
                placeholder=" "
                className="form-input"
                value={loginForm.password}
                onChange={handleLoginChange}
              />
              <label htmlFor="login-password" className="form-label">Password *</label>
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="button-stack" style={{ marginTop: 'auto' }}>
              <button type="submit" className="btn btn-primary">
                Login
              </button>
              <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '8px' }}>
                Demo Account: <strong style={{ color: 'var(--color-primary)' }}>demo@popx.com</strong> / <strong>password123</strong>
              </div>
            </div>
          </form>
        </main>
      )}

      {/* Screen 3: Signup / Create Account */}
      {screen === 'signup' && (
        <main className="screen-content">
          <h1 className="title-large">Welcome to PopX account</h1>
          <p className="title-desc">Fill in the credentials below to register your account profile.</p>
          
          <form onSubmit={handleSignupSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div className="form-group">
              <input
                type="text"
                name="fullName"
                id="signup-fullName"
                placeholder=" "
                className="form-input"
                value={signupForm.fullName}
                onChange={handleSignupChange}
              />
              <label htmlFor="signup-fullName" className="form-label">Full Name *</label>
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <input
                type="tel"
                name="phone"
                id="signup-phone"
                placeholder=" "
                className="form-input"
                value={signupForm.phone}
                onChange={handleSignupChange}
              />
              <label htmlFor="signup-phone" className="form-label">Phone Number *</label>
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <input
                type="email"
                name="email"
                id="signup-email"
                placeholder=" "
                className="form-input"
                value={signupForm.email}
                onChange={handleSignupChange}
              />
              <label htmlFor="signup-email" className="form-label">Email Address *</label>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                id="signup-password"
                placeholder=" "
                className="form-input"
                value={signupForm.password}
                onChange={handleSignupChange}
              />
              <label htmlFor="signup-password" className="form-label">Password *</label>
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <input
                type="text"
                name="company"
                id="signup-company"
                placeholder=" "
                className="form-input"
                value={signupForm.company}
                onChange={handleSignupChange}
              />
              <label htmlFor="signup-company" className="form-label">Company Name *</label>
              {errors.company && <span className="form-error">{errors.company}</span>}
            </div>

            <div className="radio-section">
              <div className="radio-title">Are you an agent? *</div>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="isAgent"
                    value="yes"
                    className="radio-input"
                    checked={signupForm.isAgent === 'yes'}
                    onChange={handleSignupChange}
                  />
                  <span className="radio-custom"></span>
                  Yes
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="isAgent"
                    value="no"
                    className="radio-input"
                    checked={signupForm.isAgent === 'no'}
                    onChange={handleSignupChange}
                  />
                  <span className="radio-custom"></span>
                  No
                </label>
              </div>
            </div>

            <div className="button-stack" style={{ marginTop: 'auto' }}>
              <button type="submit" className="btn btn-primary">
                Create Account
              </button>
            </div>
          </form>
        </main>
      )}

      {/* Screen 5: Dashboard / Home Page (Post-login) */}
      {screen === 'home' && currentUser && (
        <main className="screen-content">
          {/* Header section */}
          <div className="dashboard-header">
            <div className="dashboard-welcome">
              <h2>Hey, {currentUser.fullName.split(' ')[0]}! 👋</h2>
              <p>Explore today's updates and campaigns</p>
            </div>
            <button 
              className="icon-btn" 
              onClick={() => {
                setNotificationsActive(false)
                alert("You're all caught up with PopX Agency notifications!")
              }}
              title="Notifications"
            >
              <Bell size={18} />
              {notificationsActive && <span className="notification-dot"></span>}
            </button>
          </div>

          {/* Quick Search */}
          <div className="search-container">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search campaigns, tasks, tags..." 
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Stats Grid */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-header">
                <span className="stat-title">Active Projects</span>
                <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
                  <Briefcase size={14} />
                </div>
              </div>
              <span className="stat-value">
                {projects.filter(p => p.progress < 100).length}
              </span>
            </div>
            <div className="stat-card">
              <div className="stat-header">
                <span className="stat-title">Progress Avg</span>
                <div className="stat-icon-wrapper" style={{ backgroundColor: '#E2F9EC', color: '#10B981' }}>
                  <TrendingUp size={14} />
                </div>
              </div>
              <span className="stat-value">
                {projects.length > 0 
                  ? Math.round(projects.reduce((acc, p) => acc + p.progress, 0) / projects.length) 
                  : 0}%
              </span>
            </div>
          </div>

          {/* Quick Task Creator */}
          <div className="quick-task-card">
            <div className="quick-task-title">
              <Plus size={16} />
              <span>Create Quick Task</span>
            </div>
            <form onSubmit={handleAddTask} className="quick-task-form">
              <input 
                type="text" 
                placeholder="Write a reminder or fast task..." 
                className="quick-task-input"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
              />
              <button type="submit" className="quick-task-submit">Add</button>
            </form>
          </div>

          {/* Section title */}
          <div className="section-header">
            <span className="section-title">Agency Projects & Feed</span>
            <button className="section-action" onClick={() => updateProjects(DEFAULT_PROJECTS)}>Reset Feed</button>
          </div>

          {/* Projects Feed */}
          <div className="projects-feed">
            {projects.filter(p => 
              p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.tag.toLowerCase().includes(searchQuery.toLowerCase())
            ).length === 0 ? (
              <div className="empty-state">No matching projects or tasks found.</div>
            ) : (
              projects
                .filter(p => 
                  p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  p.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  p.tag.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((project) => (
                  <div key={project.id} className="feed-card">
                    <div className="feed-card-header">
                      <span className="feed-card-tag" style={{ backgroundColor: project.tagColor, color: project.tagTextColor }}>
                        {project.tag}
                      </span>
                      <span className="feed-card-time">{project.time}</span>
                    </div>
                    <div className="feed-card-title">{project.title}</div>
                    <div className="feed-card-desc">{project.desc}</div>
                    
                    {/* Progress */}
                    <div className="feed-progress-container">
                      <div className="feed-progress-label">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                      </div>
                      <div className="feed-progress-bar">
                        <div 
                          className="feed-progress-fill" 
                          style={{ 
                            width: `${project.progress}%`,
                            backgroundColor: project.tagTextColor 
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="feed-card-footer">
                      <div className="avatar-group">
                        {project.members && project.members.map((initial, i) => (
                          <div 
                            key={i} 
                            className="avatar-group-item"
                            style={{ 
                              backgroundColor: `hsl(${(i * 120 + 200) % 360}, 65%, 55%)` 
                            }}
                          >
                            {initial}
                          </div>
                        ))}
                      </div>
                      <button 
                        className={`feed-likes ${project.hasLiked ? 'active' : ''}`}
                        onClick={() => handleLike(project.id)}
                      >
                        <Heart size={14} fill={project.hasLiked ? 'currentColor' : 'none'} />
                        <span>{project.likes}</span>
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        </main>
      )}

      {/* Screen 4: User Profile / Settings page (Post-login) */}
      {screen === 'profile' && currentUser && (
        <main className="screen-content">
          <div style={{ marginBottom: '20px' }}>
            <h1 className="title-large" style={{ fontSize: '20px', fontWeight: '600' }}>Account Settings</h1>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Manage your personal details & credentials.</p>
          </div>

          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-avatar-container">
                <div className="profile-avatar">
                  {currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="avatar-edit-badge" title="Change Avatar">
                  <Camera size={12} />
                </div>
              </div>
              <div className="profile-meta">
                <div className="profile-name">{currentUser.fullName}</div>
                <div className="profile-sub">{currentUser.email}</div>
                {currentUser.isAgent === 'yes' ? (
                  <span className="badge-agent">Agent Partner</span>
                ) : (
                  <span className="badge-user">Standard User</span>
                )}
              </div>
            </div>

            <div className="info-list">
              <div className="info-item">
                <span className="info-label">Phone Number</span>
                <span className="info-value">{currentUser.phone}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Company Name</span>
                <span className="info-value">{currentUser.company}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Session Status</span>
                <span className="info-value" style={{ color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block' }}></span>
                  Active Session
                </span>
              </div>
            </div>
          </div>

          <div className="button-stack" style={{ marginTop: 'auto' }}>
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </main>
      )}

      {/* Bottom Navigation for Logged In Users */}
      {currentUser && (screen === 'home' || screen === 'profile') && (
        <nav className="bottom-nav">
          <button
            className={`bottom-nav-item ${screen === 'home' ? 'active' : ''}`}
            onClick={() => setScreen('home')}
          >
            <Home size={20} />
            <span>Home</span>
          </button>
          <button
            className={`bottom-nav-item ${screen === 'profile' ? 'active' : ''}`}
            onClick={() => setScreen('profile')}
          >
            <User size={20} />
            <span>Profile</span>
          </button>
        </nav>
      )}
    </div>
  )
}

export default App
