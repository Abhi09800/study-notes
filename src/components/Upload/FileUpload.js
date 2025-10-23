// src/components/Upload/FileUpload.js
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  addDoc, 
  collection, 
  serverTimestamp 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from 'firebase/storage';
import { db, storage } from '../../services/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Upload, File, X } from 'lucide-react';
import styles from './Upload.module.css';

const SUBJECTS = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'Computer Science', 'Engineering', 'Business',
  'History', 'Literature', 'Other'
];

const YEARS = ['2020', '2021', '2022', '2023', '2024'];

export default function FileUpload({ onUploadComplete }) {
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    year: '',
    description: ''
  });
  const [file, setFile] = useState(null);
  const { currentUser } = useAuth();

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles[0]) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  });

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleUpload = async () => {
    if (!file || !formData.title || !formData.subject || !formData.year) {
      alert('Please fill all fields and select a file');
      return;
    }

    try {
      setUploading(true);
      
      // Upload file to Firebase Storage
      const fileRef = ref(storage, `notes/${currentUser.uid}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      // Save note metadata to Firestore
      const noteData = {
        ...formData,
        fileName: file.name,
        fileURL: downloadURL,
        fileSize: file.size,
        fileType: file.type,
        uploader: {
          uid: currentUser.uid,
          email: currentUser.email
        },
        likes: 0,
        likedBy: [],
        downloads: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'notes'), noteData);
      
      // Reset form
      setFormData({ title: '', subject: '', year: '', description: '' });
      setFile(null);
      
      if (onUploadComplete) {
        onUploadComplete();
      }
      
      alert('File uploaded successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload file: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
  };

  return (
    <div className={styles.uploadContainer}>
      <h3>Upload Study Notes</h3>
      
      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label>Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Enter note title"
          />
        </div>

        <div className={styles.formGroup}>
          <label>Subject *</label>
          <select
            name="subject"
            value={formData.subject}
            onChange={handleInputChange}
          >
            <option value="">Select Subject</option>
            {SUBJECTS.map(subject => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label>Year *</label>
          <select
            name="year"
            value={formData.year}
            onChange={handleInputChange}
          >
            <option value="">Select Year</option>
            {YEARS.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.formGroup}>
        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          placeholder="Brief description of the notes..."
          rows="3"
        />
      </div>

      {!file ? (
        <div
          {...getRootProps()}
          className={`${styles.dropzone} ${isDragActive ? styles.active : ''}`}
        >
          <input {...getInputProps()} />
          <Upload className={styles.uploadIcon} />
          <p>Drag & drop a file here, or click to select</p>
          <small>Supports: PDF, DOC, DOCX (Max: 10MB)</small>
        </div>
      ) : (
        <div className={styles.filePreview}>
          <File className={styles.fileIcon} />
          <div className={styles.fileInfo}>
            <span className={styles.fileName}>{file.name}</span>
            <span className={styles.fileSize}>
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </span>
          </div>
          <button 
            onClick={removeFile}
            className={styles.removeButton}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={uploading || !file}
        className={styles.uploadButton}
      >
        {uploading ? 'Uploading...' : 'Upload Notes'}
      </button>
    </div>
  );
}