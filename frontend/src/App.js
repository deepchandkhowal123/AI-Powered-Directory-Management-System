import React, { useState } from "react";
import axios from "axios";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [dark, setDark] = useState(false);
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState("");

  const uploadFiles = async (e) => {
    const list = Array.from(e.target.files);
    if (!list.length) return;

    setSelectedFiles(list);
    setUploading(true);
    setProgress(0);

    for (let file of list) {
      const formData = new FormData();
      formData.append("file", file);

      const res = await axios.post(
        "http://127.0.0.1:8000/upload/",
        formData,
        {
          onUploadProgress: (p) => {
            const percent = Math.round((p.loaded * 100) / p.total);
            setProgress(percent);
          },
        }
      );

      setFiles((prev) => [...prev, res.data]);
    }

    setUploading(false);
    setToast("✅ Files permanently saved");
    setTimeout(() => setToast(""), 3000);
  };

  return (
    <div className={dark ? "app dark" : "app"}>
      {toast && <div className="toast">{toast}</div>}

      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2>AI Directory</h2>

        <button onClick={() => setPage("dashboard")}>📊 Dashboard</button>
        <button onClick={() => setPage("upload")}>📤 Upload</button>
        <button onClick={() => setPage("files")}>🗂 Files</button>

        <button className="mode" onClick={() => setDark(!dark)}>
          {dark ? "☀ Light Mode" : "🌙 Dark Mode"}
        </button>
      </aside>

      {/* MAIN */}
      <main className="main">
        {/* DASHBOARD */}
        {page === "dashboard" && (
          <>
            <h1>Dashboard</h1>
            <div className="stats">
              <div className="stat">Total Files<br /><b>{files.length}</b></div>
              <div className="stat">Images<br /><b>{files.filter(f => f.category === "Images").length}</b></div>
              <div className="stat">Documents<br /><b>{files.filter(f => f.category === "Documents").length}</b></div>
              <div className="stat">Code<br /><b>{files.filter(f => f.category === "Code").length}</b></div>
            </div>
          </>
        )}

        {/* UPLOAD */}
        {page === "upload" && (
          <>
            <h1>Upload Files</h1>

            <div className="upload-card">
              <label className="upload-area">
                <input type="file" hidden multiple onChange={uploadFiles} />
                <div className="upload-icon">📤</div>
                <h3>Drag & drop files here</h3>
                <p>or click to browse (multiple allowed)</p>
              </label>

              {selectedFiles.length > 0 && (
                <div className="selected">
                  {selectedFiles.map((f, i) => (
                    <div key={i} className="file-row">
                      {f.name}
                      <span>{(f.size / 1024).toFixed(1)} KB</span>
                    </div>
                  ))}
                </div>
              )}

              {uploading && (
                <div className="progress-wrap">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span>{progress}% Uploading…</span>
                </div>
              )}

              <p className="note">
                🔒 Files are permanently stored as Python source code
              </p>
            </div>
          </>
        )}

        {/* FILES */}
        {page === "files" && (
          <>
            <h1>Stored Files</h1>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Format</th>
                </tr>
              </thead>
              <tbody>
                {files.map((f, i) => (
                  <tr key={i}>
                    <td>{f.filename}</td>
                    <td>{f.category}</td>
                    <td>.py</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </main>
    </div>
  );
}
