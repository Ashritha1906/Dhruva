'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Shield, MessageSquare, FileText, BarChart3, 
  Search, Menu, X, Book, Phone, User, LogOut 
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import styles from './Navbar.module.css'

const NAV_LINKS = [
  { name: 'Copilot', href: '/chat', icon: <MessageSquare size={16} /> },
  { name: 'Knowledge', href: '/knowledge', icon: <Book size={16} /> },
  { name: 'Report', href: '/report', icon: <FileText size={16} /> },
  { name: 'Dashboard', href: '/dashboard', icon: <BarChart3 size={16} /> },
  { name: 'Track', href: '/track', icon: <Search size={16} /> },
  { name: 'SMS', href: '/sms', icon: <Phone size={16} /> },
]

export default function Navbar() {
  const pathname = usePathname()
  const { user, isAuthenticated, logout } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand}>
          <div className={styles.brandIcon}>
            <Shield size={18} />
          </div>
          <span className={styles.brandName}>
            Dhruva
          </span>
        </Link>

        <div className={styles.links}>
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.link} ${isActive ? styles.active : ''}`}
              >
                <span className={styles.icon}>{link.icon}</span>
                <span>{link.name}</span>
              </Link>
            )
          })}
        </div>

        <div className={styles.actions}>
          {isAuthenticated ? (
            <div className={styles.userProfile}>
              <button 
                className={styles.pfpBtn} 
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <div className={styles.avatar}>
                  <User size={16} />
                </div>
                <span className={styles.username}>
                  {user?.identifier.split('@')[0].slice(0, 8)}
                </span>
              </button>
              
              {userMenuOpen && (
                <div className={styles.userDropdown}>
                  <div className={styles.dropdownHeader}>
                    <p className={styles.dropdownLabel}>AUTHENTICATED NODE</p>
                    <p className={styles.dropdownId}>{user?.identifier}</p>
                  </div>
                  <Link href="/profile" className={styles.dropdownItem} onClick={() => setUserMenuOpen(false)}>
                    <User size={14} /> Account Hub
                  </Link>
                  <button className={styles.dropdownItem} onClick={() => { logout(); setUserMenuOpen(false); }}>
                    <LogOut size={14} /> Security Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className={styles.loginBtn}>
              Sign In
            </Link>
          )}

          <Link href="/report" className="btn-primary">
            Submit Testimony
          </Link>

          <button
            className={styles.menuBtn}
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className={styles.mobileMenu}>
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.mobileLink} ${isActive ? styles.active : ''}`}
                onClick={() => setOpen(false)}
              >
                <span>{link.icon}</span>
                <span>{link.name}</span>
              </Link>
            )
          })}
          <div className={styles.mobileMenuAction}>
            {!isAuthenticated && (
              <Link href="/login" className={styles.mobileLogin} onClick={() => setOpen(false)}>
                Secure Login
              </Link>
            )}
            <Link href="/report" className="btn-primary" onClick={() => setOpen(false)}>
              Submit Testimony
            </Link>
            {isAuthenticated && (
              <button className={styles.mobileLogout} onClick={() => { logout(); setOpen(false); }}>
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
