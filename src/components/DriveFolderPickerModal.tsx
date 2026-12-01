import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Folder,
  FolderOpen,
  Image as ImageIcon,
  Link2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_INFO, GALLERY_CATEGORIES } from '../data/keshData';
import {
  classifyDriveAsset,
  extractDriveFolderId,
  getDriveAccessToken,
  getDriveFolderMetadata,
  listDriveFolderContentsForPicker,
  listDriveFolders,
  type DriveFileRecord,
  type DriveFolderItem,
} from '../services/googleDrive';
import type { GalleryCategory } from '../types';

interface DriveFolderPickerModalProps {
  open: boolean;
  onClose: () => void;
}

type BrowseTab = 'my-drive' | 'shared' | 'folder-contents';

const ASSIGNABLE_CATEGORIES = GALLERY_CATEGORIES.filter(
  (c): c is Exclude<GalleryCategory, 'All'> => c !== 'All'
);

export const DriveFolderPickerModal: React.FC<DriveFolderPickerModalProps> = ({
  open,
  onClose,
}) => {
  const {
    driveUser,
    activeDriveFolderId,
    activeDriveFolderName,
    switchDriveAccount,
    setDriveFolderAndSync,
    applyPickedDriveFiles,
    resetToDefaultDriveFolder,
  } = useStore();

  const [tab, setTab] = useState<BrowseTab>('my-drive');
  const [linkInput, setLinkInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [folders, setFolders] = useState<DriveFolderItem[]>([]);
  const [breadcrumbs, setBreadcrumbs] = useState<{ id: string; name: string }[]>([]);
  const [subFolders, setSubFolders] = useState<DriveFolderItem[]>([]);
  const [folderImages, setFolderImages] = useState<DriveFileRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [categoryOverrides, setCategoryOverrides] = useState<
    Record<string, Exclude<GalleryCategory, 'All'>>
  >({});
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRootFolderList = useCallback(
    async (scope: 'my-drive' | 'shared', queryText = '') => {
      const token = getDriveAccessToken();
      if (!token) {
        setError('Please sign in with Google to browse your Google Drive folders.');
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const list = await listDriveFolders(token, { scope, search: queryText });
        setFolders(list);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to list folders.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const openFolderById = useCallback(
    async (folderId: string, knownName?: string, pushCrumb = true) => {
      const token = getDriveAccessToken();
      if (!token) {
        setError('Please sign in with Google first.');
        return;
      }
      setLoading(true);
      setError(null);
      try {
        let folderName = knownName;
        if (!folderName) {
          const meta = await getDriveFolderMetadata(folderId, token);
          folderName = meta.name || 'Selected Folder';
        }
        const { folders: nestedFolders, images } =
          await listDriveFolderContentsForPicker(folderId, token);

        setSubFolders(nestedFolders);
        setFolderImages(
          images.map((img) => ({ ...img, parentFolderName: folderName }))
        );
        setSelectedIds(images.map((img) => img.id));
        setCategoryOverrides({});
        setTab('folder-contents');
        setBreadcrumbs((prev) => {
          if (!pushCrumb) return [{ id: folderId, name: folderName! }];
          const existingIdx = prev.findIndex((c) => c.id === folderId);
          if (existingIdx >= 0) return prev.slice(0, existingIdx + 1);
          return [...prev, { id: folderId, name: folderName! }];
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to open that Google Drive folder.'
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!open) return;
    setError(null);
    setLinkInput('');
    if (tab === 'my-drive' || tab === 'shared') {
      loadRootFolderList(tab, searchQuery);
    }
  }, [open, tab, loadRootFolderList]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const currentFolderCrumb = breadcrumbs[breadcrumbs.length - 1] ?? {
    id: activeDriveFolderId,
    name: activeDriveFolderName,
  };

  const handleOpenPastedLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const extracted = extractDriveFolderId(linkInput);
    if (!extracted) {
      setError(
        'Please paste a valid Google Drive folder URL (https://drive.google.com/drive/folders/...) or folder ID.'
      );
      return;
    }
    await openFolderById(extracted, undefined, false);
  };

  const toggleImageSelection = (fileId: string) => {
    setSelectedIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  const handleApplySelectedImages = async () => {
    const picked = folderImages.filter((img) => selectedIds.includes(img.id));
    if (picked.length === 0) {
      setError('Select at least one picture, or sync the entire folder.');
      return;
    }
    setApplying(true);
    setError(null);
    try {
      await applyPickedDriveFiles(
        picked,
        currentFolderCrumb.id,
        currentFolderCrumb.name,
        categoryOverrides
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to apply selected pictures.');
    } finally {
      setApplying(false);
    }
  };

  const handleSyncEntireCurrentFolder = async () => {
    setApplying(true);
    setError(null);
    try {
      await setDriveFolderAndSync(currentFolderCrumb.id, currentFolderCrumb.name);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sync folder.');
    } finally {
      setApplying(false);
    }
  };

  const handleSwitchAccount = async () => {
    setLoading(true);
    setError(null);
    try {
      await switchDriveAccount();
      setBreadcrumbs([]);
      setTab('my-drive');
      await loadRootFolderList('my-drive', '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not switch Google account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111111]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drive-picker-title"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-5xl max-h-[90vh] flex flex-col border border-[#111111]/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#111111]/10 bg-[#FAF7F2] flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-button text-[11px] font-semibold tracking-[0.14em] uppercase text-[#C8A44D]">
              Google Drive Picture Picker
            </p>
            <h2
              id="drive-picker-title"
              className="font-display text-2xl text-[#111111] mt-0.5"
            >
              Change Google Drive Folder or Pick Pictures
            </h2>
            {driveUser?.email && (
              <p className="text-xs text-[#111111]/65 mt-0.5">
                Signed in as <strong className="text-[#111111]">{driveUser.email}</strong>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleSwitchAccount}
              disabled={loading || applying}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] font-button text-xs font-semibold uppercase tracking-[0.05em] transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#C8A44D]" />
              <span>Switch Google Account</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Google Drive picker"
              className="w-10 h-10 inline-flex items-center justify-center text-[#111111] hover:text-[#C8A44D] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Paste Any Google Drive Folder URL Bar */}
        <div className="px-6 py-4 border-b border-[#111111]/10 bg-white">
          <form onSubmit={handleOpenPastedLink} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Link2 className="w-4 h-4 text-[#C8A44D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                placeholder="Paste any Google Drive folder link (https://drive.google.com/drive/folders/...) or Folder ID"
                className="w-full pl-10 pr-4 py-2.5 border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
              />
            </div>
            <button
              type="submit"
              disabled={loading || applying}
              className="px-5 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
            >
              Open Folder Link
            </button>
            {activeDriveFolderId !== BRAND_INFO.driveFolderId && (
              <button
                type="button"
                onClick={async () => {
                  setApplying(true);
                  await resetToDefaultDriveFolder();
                  setApplying(false);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#111111]/20 hover:border-[#111111] text-xs font-button font-medium uppercase tracking-[0.05em] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Default Folder</span>
              </button>
            )}
          </form>
        </div>

        {/* Source Tabs & Search */}
        <div className="px-6 py-3 border-b border-[#111111]/8 bg-[#FAF7F2]/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBreadcrumbs([]);
                setTab('my-drive');
              }}
              className={`px-3.5 py-2 font-button text-xs font-semibold uppercase tracking-[0.05em] border cursor-pointer transition-colors ${
                tab === 'my-drive'
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[#111111]/75 border-[#111111]/15 hover:border-[#C8A44D]'
              }`}
            >
              My Drive Folders
            </button>
            <button
              type="button"
              onClick={() => {
                setBreadcrumbs([]);
                setTab('shared');
              }}
              className={`px-3.5 py-2 font-button text-xs font-semibold uppercase tracking-[0.05em] border cursor-pointer transition-colors ${
                tab === 'shared'
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[#111111]/75 border-[#111111]/15 hover:border-[#C8A44D]'
              }`}
            >
              Shared With Me
            </button>
            <button
              type="button"
              onClick={() => openFolderById(activeDriveFolderId, activeDriveFolderName, false)}
              className={`px-3.5 py-2 font-button text-xs font-semibold uppercase tracking-[0.05em] border cursor-pointer transition-colors ${
                tab === 'folder-contents'
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[#111111]/75 border-[#111111]/15 hover:border-[#C8A44D]'
              }`}
            >
              Active Folder Photos
            </button>
          </div>

          {tab !== 'folder-contents' && (
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#111111]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      loadRootFolderList(tab, searchQuery);
                    }
                  }}
                  placeholder="Search folders..."
                  className="pl-8 pr-3 py-1.5 bg-white border border-[#111111]/18 text-xs focus:outline-none focus:border-[#C8A44D]"
                />
              </div>
              <button
                type="button"
                onClick={() => loadRootFolderList(tab, searchQuery)}
                className="px-3 py-1.5 bg-white border border-[#111111]/20 hover:border-[#C8A44D] text-xs font-button font-medium cursor-pointer"
              >
                Search
              </button>
            </div>
          )}
        </div>

        {/* Main Scrollable Browser Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div
              role="alert"
              className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-[#111111]/65 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#C8A44D]" />
              <p className="text-sm">Loading Google Drive folders and pictures...</p>
            </div>
          ) : tab !== 'folder-contents' ? (
            /* Folder List View */
            folders.length === 0 ? (
              <div className="py-14 text-center bg-[#FAF7F2] border border-[#111111]/8 p-6 space-y-2">
                <FolderOpen className="w-7 h-7 text-[#C8A44D] mx-auto" />
                <p className="font-display text-lg text-[#111111]">No Folders Found</p>
                <p className="text-xs text-[#111111]/65 max-w-md mx-auto">
                  Try switching between “My Drive Folders” and “Shared With Me”, paste a
                  Google Drive folder link above, or switch to another Google account.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {folders.map((folder) => {
                  const isCurrent = folder.id === activeDriveFolderId;
                  return (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() => openFolderById(folder.id, folder.name, false)}
                      className={`p-4 text-left border transition-colors cursor-pointer flex items-center justify-between gap-3 group ${
                        isCurrent
                          ? 'bg-[#FAF7F2] border-[#C8A44D]'
                          : 'bg-white border-[#111111]/12 hover:border-[#C8A44D] hover:bg-[#FAF7F2]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Folder className="w-5 h-5 text-[#C8A44D] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#111111] truncate">
                            {folder.name}
                          </p>
                          <p className="text-[11px] text-[#111111]/55">
                            {isCurrent ? 'Currently Active' : 'Click to open & pick photos'}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#111111]/40 group-hover:text-[#C8A44D] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )
          ) : (
            /* Folder Contents: Breadcrumbs + Nested Subfolders + Pickable Pictures */
            <div className="space-y-6">
              {/* Breadcrumbs */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-button">
                  <button
                    type="button"
                    onClick={() => {
                      setBreadcrumbs([]);
                      setTab('my-drive');
                    }}
                    className="text-[#111111]/60 hover:text-[#C8A44D] cursor-pointer"
                  >
                    All Folders
                  </button>
                  {breadcrumbs.map((crumb, idx) => (
                    <React.Fragment key={crumb.id}>
                      <ChevronRight className="w-3.5 h-3.5 text-[#111111]/40" />
                      <button
                        type="button"
                        onClick={() => openFolderById(crumb.id, crumb.name, true)}
                        className={`cursor-pointer ${
                          idx === breadcrumbs.length - 1
                            ? 'font-semibold text-[#111111]'
                            : 'text-[#111111]/60 hover:text-[#C8A44D]'
                        }`}
                      >
                        {crumb.name}
                      </button>
                    </React.Fragment>
                  ))}
                </div>

                {folderImages.length > 0 && (
                  <div className="flex items-center gap-3 text-xs font-button">
                    <button
                      type="button"
                      onClick={() => setSelectedIds(folderImages.map((i) => i.id))}
                      className="text-[#111111] hover:text-[#C8A44D] font-semibold cursor-pointer"
                    >
                      Select All ({folderImages.length})
                    </button>
                    <span className="text-[#111111]/30">|</span>
                    <button
                      type="button"
                      onClick={() => setSelectedIds([])}
                      className="text-[#111111]/65 hover:text-[#111111] cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  </div>
                )}
              </div>

              {/* Subfolders inside current folder */}
              {subFolders.length > 0 && (
                <div className="space-y-2.5">
                  <p className="font-button text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]/55">
                    Subfolders ({subFolders.length})
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                    {subFolders.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => openFolderById(sub.id, sub.name, true)}
                        className="p-3 border border-[#111111]/12 hover:border-[#C8A44D] bg-[#FAF7F2]/50 flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <Folder className="w-4 h-4 text-[#C8A44D] shrink-0" />
                        <span className="text-xs font-medium text-[#111111] truncate">
                          {sub.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Pickable Pictures Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-button text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]/55">
                    Pictures in this folder ({folderImages.length})
                  </p>
                  {subFolders.length > 0 && folderImages.length === 0 && (
                    <p className="text-xs text-[#C8A44D]">
                      Open a subfolder above or click “Use Entire Folder (Include Subfolders)”
                    </p>
                  )}
                </div>

                {folderImages.length === 0 ? (
                  <div className="py-10 text-center bg-[#FAF7F2] border border-[#111111]/8 px-6 space-y-2">
                    <ImageIcon className="w-6 h-6 text-[#C8A44D] mx-auto" />
                    <p className="text-sm text-[#111111]">
                      No direct image files at the top level of “{currentFolderCrumb.name}”.
                    </p>
                    <p className="text-xs text-[#111111]/65">
                      {subFolders.length > 0
                        ? 'Click any subfolder above to pick individual pictures, or sync the entire folder to pull from all subfolders automatically.'
                        : 'Select another folder containing JPG, PNG, or WEBP fashion photos.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {folderImages.map((img) => {
                      const isSelected = selectedIds.includes(img.id);
                      const defaultCat = classifyDriveAsset(
                        img.name,
                        img.parentFolderName
                      ).category;
                      const assignedCat = categoryOverrides[img.id] ?? defaultCat;
                      const thumbUrl = img.thumbnailLink
                        ? img.thumbnailLink.replace(/=s\d+$/, '=s400')
                        : `https://drive.google.com/thumbnail?id=${encodeURIComponent(img.id)}&sz=w400`;

                      return (
                        <div
                          key={img.id}
                          className={`border transition-colors bg-white flex flex-col overflow-hidden ${
                            isSelected
                              ? 'border-[#C8A44D] ring-1 ring-[#C8A44D]'
                              : 'border-[#111111]/12 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleImageSelection(img.id)}
                            className="relative aspect-[3/4] bg-[#FAF7F2] overflow-hidden cursor-pointer block w-full"
                          >
                            <img
                              src={thumbUrl}
                              alt={img.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-top"
                            />
                            <span
                              className={`absolute top-2.5 right-2.5 w-6 h-6 flex items-center justify-center border ${
                                isSelected
                                  ? 'bg-[#C8A44D] text-[#111111] border-[#C8A44D]'
                                  : 'bg-white/90 text-transparent border-[#111111]/25'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          </button>
                          <div className="p-2.5 space-y-2 border-t border-[#111111]/8">
                            <p
                              className="text-[11px] font-medium text-[#111111] truncate"
                              title={img.name}
                            >
                              {img.name}
                            </p>
                            <select
                              aria-label={`Category for ${img.name}`}
                              value={assignedCat}
                              onChange={(e) =>
                                setCategoryOverrides((prev) => ({
                                  ...prev,
                                  [img.id]: e.target.value as Exclude<
                                    GalleryCategory,
                                    'All'
                                  >,
                                }))
                              }
                              className="w-full text-[11px] px-2 py-1 border border-[#111111]/15 bg-[#FAF7F2] text-[#111111] focus:outline-none focus:border-[#C8A44D]"
                            >
                              {ASSIGNABLE_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#111111]/10 bg-[#FAF7F2] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#111111]/65">
            {tab === 'folder-contents'
              ? `Folder: ${currentFolderCrumb.name} · ${selectedIds.length} picture${selectedIds.length === 1 ? '' : 's'} selected`
              : `Active Folder: ${activeDriveFolderName}`}
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-[#111111]/20 text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111] hover:border-[#111111] cursor-pointer"
            >
              Cancel
            </button>

            {tab === 'folder-contents' && (
              <>
                <button
                  type="button"
                  onClick={handleSyncEntireCurrentFolder}
                  disabled={applying}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#111111] bg-white hover:bg-[#111111] hover:text-white text-[#111111] font-button text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${applying ? 'animate-spin' : ''}`} />
                  <span>Use Entire Folder</span>
                </button>

                {folderImages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleApplySelectedImages}
                    disabled={applying || selectedIds.length === 0}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {applying ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5 text-[#C8A44D]" />
                    )}
                    <span>
                      Use Selected Pictures ({selectedIds.length})
                    </span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
