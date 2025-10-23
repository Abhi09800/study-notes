// src/pages/Dashboard.js
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import NotesList from '../components/Notes/NotesList';
import FileUpload from '../components/Upload/FileUpload';
import { LogOut, Upload, BookOpen } from 'lucide-react';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('browse');
  const { currentUser, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.brand}>
            <BookOpen className={styles.logo} />
            <h1>StudyShare</h1>
          </div>
          
          <div className={styles.userSection}>
            <span>Welcome, {currentUser.email}</span>
            <button onClick={handleLogout} className={styles.logoutButton}>
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <nav className={styles.navigation}>
        <button
          className={`${styles.navButton} ${activeTab === 'browse' ? styles.active : ''}`}
          onClick={() => setActiveTab('browse')}
        >
          <BookOpen size={18} />
          Browse Notes
        </button>
        <button
          className={`${styles.navButton} ${activeTab === 'upload' ? styles.active : ''}`}
          onClick={() => setActiveTab('upload')}
        >
          <Upload size={18} />
          Upload Notes
        </button>
      </nav>

      <main className={styles.mainContent}>
        {activeTab === 'browse' && <NotesList />}
        {activeTab === 'upload' && (
          <FileUpload onUploadComplete={() => setActiveTab('browse')} />
        )}
      </main>
    </div>
  );
}