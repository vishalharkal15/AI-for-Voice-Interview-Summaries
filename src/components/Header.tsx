import '../styles/Header.css';

export function Header() {
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="header-brand">
            <h1 className="header-title">Interview AI Assistant</h1>
            <p className="header-subtitle">Real-time interview coaching with AI-powered insights</p>
          </div>
          <nav className="header-nav">
            <a href="#home" className="nav-link active">Home</a>
            <a href="#metrics" className="nav-link">Metrics</a>
          </nav>
        </div>
      </div>
    </header>
  );
}
