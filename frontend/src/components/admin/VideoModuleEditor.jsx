import { Link2, Trash2, Upload } from "lucide-react";
import { resolveMediaUrl } from "../../config/api";

function VideoModuleEditor({
  editingVideoId,
  videoForm,
  setVideoForm,
  videoSourceMode,
  setVideoSourceMode,
  videoFile,
  videoLocalPreviewUrl,
  videoUploading,
  videoUploadProgress,
  onFileChange,
  onClearFile,
  onSubmit,
  submitLabel,
}) {
  return (
    <form className="adm-form" onSubmit={onSubmit}>
      <div className="adm-form-grid">
        <div className="adm-field">
          <label>Video Title</label>
          <input
            type="text"
            value={videoForm.title}
            onChange={(e) =>
              setVideoForm((p) => ({ ...p, title: e.target.value }))
            }
            required
          />
        </div>
        <div className="adm-field">
          <label>Module Slug</label>
          <input
            type="text"
            value={videoForm.moduleSlug}
            onChange={(e) =>
              setVideoForm((p) => ({ ...p, moduleSlug: e.target.value }))
            }
            placeholder="e.g. murder-fir"
            disabled={Boolean(editingVideoId)}
          />
        </div>
      </div>

      <div className="adm-field">
        <label>Video Source</label>
        <div className="adm-source-tabs">
          <button
            type="button"
            className={`adm-source-tab ${
              videoSourceMode === "upload" ? "active" : ""
            }`}
            onClick={() => setVideoSourceMode("upload")}
          >
            <Upload size={15} />
            <span>Upload Video File from Computer</span>
          </button>
          <button
            type="button"
            className={`adm-source-tab ${
              videoSourceMode === "url" ? "active" : ""
            }`}
            onClick={() => setVideoSourceMode("url")}
          >
            <Link2 size={15} />
            <span>Use URL / Built-in Path</span>
          </button>
        </div>

        {videoSourceMode === "upload" ? (
          <div className="adm-upload-box">
            <label className="adm-upload-dropzone">
              <Upload size={22} />
              <div>
                <strong>
                  {videoFile
                    ? videoFile.name
                    : "Choose video file (MP4, WebM, MOV, MKV — max 250 MB)"}
                </strong>
                <span>
                  {videoFile
                    ? `${(videoFile.size / (1024 * 1024)).toFixed(2)} MB selected — click Save to upload`
                    : `Current file: ${videoForm.videoUrl || "None"}`}
                </span>
              </div>
              <input
                type="file"
                accept="video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.mov,.m4v,.mkv,.ogg"
                onChange={onFileChange}
                disabled={videoUploading}
                hidden
              />
            </label>
            {videoFile && !videoUploading && (
              <button
                type="button"
                className="adm-act-btn adm-act-danger"
                onClick={onClearFile}
              >
                <Trash2 size={14} />
                <span>Clear Selected File</span>
              </button>
            )}
            {videoUploading && (
              <div className="adm-upload-progress">
                <div className="adm-upload-progress-bar">
                  <div style={{ width: `${videoUploadProgress}%` }} />
                </div>
                <span>Uploading video... {videoUploadProgress}%</span>
              </div>
            )}
          </div>
        ) : (
          <input
            type="text"
            value={videoForm.videoUrl}
            onChange={(e) =>
              setVideoForm((p) => ({ ...p, videoUrl: e.target.value }))
            }
            placeholder="/videos/investigation.mp4 or https://..."
          />
        )}
      </div>

      {(videoLocalPreviewUrl || videoForm.videoUrl) && (
        <div className="adm-field">
          <label>
            {videoLocalPreviewUrl
              ? "Selected File Preview"
              : "Current Video Preview"}
          </label>
          <video
            key={videoLocalPreviewUrl || videoForm.videoUrl}
            src={videoLocalPreviewUrl || resolveMediaUrl(videoForm.videoUrl)}
            controls
            className="adm-video-player"
          />
        </div>
      )}

      <div className="adm-form-grid">
        <div className="adm-field">
          <label>Duration</label>
          <input
            type="text"
            value={videoForm.durationLabel}
            onChange={(e) =>
              setVideoForm((p) => ({
                ...p,
                durationLabel: e.target.value,
              }))
            }
          />
        </div>
        <div className="adm-field">
          <label>Case Study</label>
          <input
            type="text"
            value={videoForm.caseStudy}
            onChange={(e) =>
              setVideoForm((p) => ({
                ...p,
                caseStudy: e.target.value,
              }))
            }
          />
        </div>
      </div>

      <div className="adm-field">
        <label>Description</label>
        <textarea
          rows={2}
          value={videoForm.description}
          onChange={(e) =>
            setVideoForm((p) => ({ ...p, description: e.target.value }))
          }
        />
      </div>

      <label className="adm-checkbox-row">
        <input
          type="checkbox"
          checked={videoForm.isActive}
          onChange={(e) =>
            setVideoForm((p) => ({ ...p, isActive: e.target.checked }))
          }
        />
        <span>Active & visible to trainees</span>
      </label>

      <div className="adm-modal-footer">
        <button
          type="submit"
          className="adm-primary-btn"
          disabled={videoUploading}
        >
          {videoUploading
            ? `Uploading (${videoUploadProgress}%)...`
            : submitLabel ||
              (videoFile ? "Upload File & Save Video" : "Save Video")}
        </button>
      </div>
    </form>
  );
}

export default VideoModuleEditor;
