// src/components/Notes/NotesList.js
import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  updateDoc,
  doc,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Search, Filter, Download, Heart, FileText } from 'lucide-react';
import styles from './Notes.module.css';

const SUBJECTS = ['All', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'Engineering', 'Business', 'History', 'Literature', 'Other'];
const YEARS = ['All', '2020', '2021', '2022', '2023', '2024'];

export default function NotesList() {
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    subject: 'All',
    year: 'All'
  });
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    const q = query(
      collection(db, 'notes'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const notesData = [];
      querySnapshot.forEach((doc) => {
        notesData.push({ id: doc.id, ...doc.data() });
      });
      setNotes(notesData);
      setFilteredNotes(notesData);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    let filtered = notes;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(note =>
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply subject filter
    if (filters.subject !== 'All') {
      filtered = filtered.filter(note => note.subject === filters.subject);
    }

    // Apply year filter
    if (filters.year !== 'All') {
      filtered = filtered.filter(note => note.year === filters.year);
    }

    setFilteredNotes(filtered);
  }, [searchTerm, filters, notes]);

  const handleLike = async (note) => {
    if (!currentUser) return;

    const noteRef = doc(db, 'notes', note.id);
    const hasLiked = note.likedBy?.includes(currentUser.uid);

    try {
      if (hasLiked) {
        await updateDoc(noteRef, {
          likes: note.likes - 1,
          likedBy: arrayRemove(currentUser.uid)
        });
      } else {
        await updateDoc(noteRef, {
          likes: (note.likes || 0) + 1,
          likedBy: arrayUnion(currentUser.uid)
        });
      }
    } catch (error) {
      console.error('Error updating like:', error);
    }
  };

  const handleDownload = async (note) => {
    try {
      // Update download count
      const noteRef = doc(db, 'notes', note.id);
      await updateDoc(noteRef, {
        downloads: (note.downloads || 0) + 1
      });

      // Trigger download
      const link = document.createElement('a');
      link.href = note.fileURL;
      link.download = note.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return <div className={styles.loading}>Loading notes...</div>;
  }

  return (
    <div className={styles.notesContainer}>
      <div className={styles.notesHeader}>
        <h2>Study Notes ({filteredNotes.length})</h2>
        
        <div className={styles.controls}>
          <div className={styles.searchBox}>
            <Search className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className={styles.filters}>
            <Filter className={styles.filterIcon} />
            <select
              value={filters.subject}
              onChange={(e) => setFilters(prev => ({ ...prev, subject: e.target.value }))}
            >
              {SUBJECTS.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
            
            <select
              value={filters.year}
              onChange={(e) => setFilters(prev => ({ ...prev, year: e.target.value }))}
            >
              {YEARS.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className={styles.notesGrid}>
        {filteredNotes.length === 0 ? (
          <div className={styles.emptyState}>
            <FileText className={styles.emptyIcon} />
            <p>No notes found. Try adjusting your search or filters.</p>
          </div>
        ) : (
          filteredNotes.map(note => (
            <div key={note.id} className={styles.noteCard}>
              <div className={styles.noteHeader}>
                <h3 className={styles.noteTitle}>{note.title}</h3>
                <span className={styles.noteSubject}>{note.subject}</span>
              </div>
              
              <p className={styles.noteDescription}>{note.description}</p>
              
              <div className={styles.noteMeta}>
                <span>Year: {note.year}</span>
                <span>Size: {formatFileSize(note.fileSize)}</span>
                <span>Uploaded by: {note.uploader.email}</span>
              </div>

              <div className={styles.noteActions}>
                <button
                  onClick={() => handleLike(note)}
                  className={`${styles.actionButton} ${
                    note.likedBy?.includes(currentUser?.uid) ? styles.liked : ''
                  }`}
                >
                  <Heart size={18} />
                  <span>{note.likes || 0}</span>
                </button>
                
                <button
                  onClick={() => handleDownload(note)}
                  className={styles.actionButton}
                >
                  <Download size={18} />
                  <span>{note.downloads || 0}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}