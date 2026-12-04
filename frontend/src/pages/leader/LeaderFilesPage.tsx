import React, { useCallback, useEffect, useState } from 'react';
import { Download, FileText, FileUp, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage, resolveAssetUrl } from '../../services/api';
import { Project, ProjectFile } from '../../types';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonRows } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';

export const LeaderFilesPage: React.FC = () => {
  const { showToast } = useToast();
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [fRes, pRes] = await Promise.all([api.get('/leader/files'), api.get('/projects')]);
      setFiles(fRes.data.data.files || []);
      const projs: Project[] = pRes.data.data.projects || [];
      setProjects(projs);
      if (projs[0]) setSelectedProject((prev) => prev || projs[0]._id);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load files.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedProject) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', selectedProject);
    formData.append('category', 'document');
    formData.append('isPublic', 'false');
    setUploading(true);
    try {
      await api.post('/files/project', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('File uploaded securely.', 'success');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Upload failed.'), 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDownload = async (file: ProjectFile) => {
    if (file.isPublic) {
      window.open(resolveAssetUrl(file.url), '_blank');
      return;
    }
    try {
      const res = await api.get(`/files/stored/${file.storedName}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = file.originalName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Download failed.'), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/files/${id}`);
      showToast('File deleted.', 'success');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Delete failed.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Project Files</h1>
          <p className="text-sm text-brand-muted">
            Securely upload and access project specifications, assets, and documents.
          </p>
        </div>

        {projects.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="nx-input !w-auto"
            >
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.projectId} · {p.name}
                </option>
              ))}
            </select>
            <label className="nx-btn-primary cursor-pointer text-xs">
              <FileUp className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload File'}
              <input type="file" onChange={handleUpload} className="hidden" disabled={uploading} />
            </label>
          </div>
        )}
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : files.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="No files uploaded yet"
          description="Upload documents or attachments to your assigned projects."
        />
      ) : (
        <div className="nx-card divide-y">
          {files.map((f) => {
            const projObj = typeof f.project === 'object' ? f.project : null;
            return (
              <div key={f._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-brand-text">{f.originalName}</span>
                    <Badge variant={f.isPublic ? 'green' : 'amber'}>
                      {f.isPublic ? 'Public' : 'Private'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-brand-muted">
                    {projObj ? `${projObj.projectId} · ${projObj.name} · ` : ''}
                    {(f.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownload(f)}
                    className="nx-btn-secondary !py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(f._id)}
                    className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
