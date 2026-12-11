import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Trash2, Save } from 'lucide-react';

export default function StudySpace() {
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('vtu_study_notes') || '[]');
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('1');
  const [content, setContent] = useState('');

  useEffect(() => {
    localStorage.setItem('vtu_study_notes', JSON.stringify(notes));
  }, [notes]);

  const saveNote = (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) return;

    const newNote = {
      id: Date.now(),
      title: title.trim(),
      subject: subject.trim() || 'General',
      semester,
      content: content.trim(),
      date: new Date().toLocaleDateString()
    };

    setNotes((previous) => [newNote, ...previous]);
    setTitle('');
    setSubject('');
    setContent('');
  };

  const deleteNote = (id) => {
    setNotes((previous) => previous.filter((note) => note.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="vtu-card overflow-hidden">
        <div className="vtu-card-header flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          My Study Space
        </div>

        <form onSubmit={saveNote} className="p-4 sm:p-6 space-y-4">
          <h3 className="font-bold text-[#003366]">Create New Study Note</h3>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title"
            className="w-full border border-[#ced4da] rounded p-3 text-sm"
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject name"
              className="w-full border border-[#ced4da] rounded p-3 text-sm"
            />

            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full border border-[#ced4da] rounded p-3 text-sm"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your study notes here..."
            rows={6}
            className="w-full border border-[#ced4da] rounded p-3 text-sm"
            required
          />

          <button
            type="submit"
            className="vtu-btn-primary flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Note
          </button>
        </form>
      </div>

      <div className="vtu-card overflow-hidden">
        <div className="vtu-card-header flex justify-between items-center">
          <span>My Saved Notes</span>
          <span>{notes.length} Notes</span>
        </div>

        <div className="p-4 space-y-3">
          {notes.length === 0 ? (
            <p className="text-sm text-[#6c757d] text-center py-6">
              No notes yet. Create your first study note!
            </p>
          ) : (
            notes.map((note) => (
              <div
                key={note.id}
                className="border border-[#dee2e6] rounded p-4"
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[#003366]">
                      {note.title}
                    </h3>
                    <p className="text-xs text-[#6c757d] mt-1">
                      {note.subject} · Semester {note.semester} · {note.date}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteNote(note.id)}
                    className="text-red-600 hover:text-red-800"
                    aria-label="Delete note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-[#495057] mt-3 whitespace-pre-wrap">
                  {note.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
