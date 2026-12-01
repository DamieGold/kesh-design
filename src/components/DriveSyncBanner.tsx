import React, { useState } from 'react';
import {
  ExternalLink,
  FolderOpen,
  Images,
  Link2,
  LogOut,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DriveFolderPickerModal } from './DriveFolderPickerModal';

interface DriveSyncBannerProps {
  compact?: boolean;
}

export const DriveSyncBanner: React.FC<DriveSyncBannerProps> = ({ compact = false }) => {
  const {
    driveUser,
    driveAssets,
    activeDriveFolderName,
    activeDriveFolderUrl,
    isDriveConnected,
    isConnectingDrive,
    isLoadingDrive,
    driveError,
    lastDriveSync,
    connectAndSyncDrive,
    switchDriveAccount,
    refreshDriveAssets,
    setDriveFolderAndSync,
    disconnectDrive,
  } = useStore();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [quickLinkOpen, setQuickLinkOpen] = useState(false);
  const [quickFolderInput, setQuickFolderInput] = useState('');

  const handleOpenPicker = async () => {
    if (!isDriveConnected) {
      await connectAndSyncDrive();
    }
    setPickerOpen(true);
  };

  const handleQuickFolderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickFolderInput.trim()) return;
    try {
      await setDriveFolderAndSync(quickFolderInput);
      setQuickFolderInput('');
      setQuickLinkOpen(false);
    } catch {
      // Error surfaced via driveError and toast
    }
  };

  return (
    <>
      <div
        className={`border border-[#111111]/10 bg-[#FAF7F2] ${
          compact ? 'p-5' : 'p-6 sm:p-8'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#111111]/60 font-button tracking-[0.08em] uppercase">
              <FolderOpen className="w-3.5 h-3.5 text-[#C8A44D]" />
              <span>Active Drive Folder: {activeDriveFolderName}</span>
              {isDriveConnected && lastDriveSync && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#111111] font-medium">
                    {driveAssets.length} photo{driveAssets.length === 1 ? '' : 's'} synced at{' '}
                    {lastDriveSync}
                  </span>
                </>
              )}
            </div>

            <h3 className="font-display text-xl sm:text-2xl text-[#111111]">
              {isDriveConnected
                ? `Connected to Google Drive${
                    driveUser?.email ? ` (${driveUser.email})` : ''
                  }`
                : 'Connect Any Google Drive Folder to Pick Your Pictures'}
            </h3>

            <p className="text-sm text-[#111111]/70 leading-relaxed">
              {isDriveConnected
                ? 'Switch Google accounts, browse any Drive folder, paste a different folder link, or pick specific pictures to showcase across Kesh Design.'
                : 'Sign in with Google to browse your folders, switch to another Google Drive folder or account, and pick the exact fashion & fabric pictures you want displayed.'}
            </p>

            {driveError && (
              <p
                role="alert"
                className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2"
              >
                {driveError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!isDriveConnected ? (
              <>
                <button
                  type="button"
                  onClick={connectAndSyncDrive}
                  disabled={isConnectingDrive || isLoadingDrive}
                  className="gsi-material-button"
                >
                  <div className="gsi-material-button-content-wrapper">
                    <div className="gsi-material-button-icon">
                      <svg
                        version="1.1"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 48 48"
                        style={{ display: 'block' }}
                        aria-hidden="true"
                      >
                        <path
                          fill="#EA4335"
                          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                        />
                        <path
                          fill="#4285F4"
                          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                        />
                        <path
                          fill="#34A853"
                          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                        />
                        <path fill="none" d="M0 0h48v48H0z" />
                      </svg>
                    </div>
                    <span className="gsi-material-button-contents">
                      {isConnectingDrive || isLoadingDrive
                        ? 'Connecting Drive...'
                        : 'Sign in with Google'}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setQuickLinkOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] font-button text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Link2 className="w-3.5 h-3.5 text-[#C8A44D]" />
                  <span>Change Drive Link</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleOpenPicker}
                  disabled={isLoadingDrive}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  <Images className="w-3.5 h-3.5 text-[#C8A44D]" />
                  <span>Change Folder / Pick Pictures</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await switchDriveAccount();
                      setPickerOpen(true);
                    } catch {
                      // handled via store error
                    }
                  }}
                  disabled={isConnectingDrive || isLoadingDrive}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] font-button text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  <UserCheck className="w-3.5 h-3.5 text-[#C8A44D]" />
                  <span>Switch Account</span>
                </button>

                <button
                  type="button"
                  onClick={refreshDriveAssets}
                  disabled={isLoadingDrive}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#111111]/20 hover:border-[#111111] text-[#111111] font-button text-xs font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isLoadingDrive ? 'animate-spin' : ''}`}
                  />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={disconnectDrive}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#111111]/20 hover:border-[#111111] text-[#111111]/75 hover:text-[#111111] font-button text-xs font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            )}

            <a
              href={activeDriveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] hover:text-[#C8A44D] font-button text-xs font-medium tracking-[0.06em] uppercase transition-colors whitespace-nowrap"
            >
              <span>Open Folder</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Optional Quick Paste-a-Different-Folder Bar (available even before opening modal) */}
        {quickLinkOpen && (
          <form
            onSubmit={handleQuickFolderSubmit}
            className="mt-5 pt-5 border-t border-[#111111]/10 flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={quickFolderInput}
              onChange={(e) => setQuickFolderInput(e.target.value)}
              placeholder="Paste another Google Drive folder URL (https://drive.google.com/drive/folders/...) or Folder ID"
              className="flex-1 px-4 py-2.5 bg-white border border-[#111111]/20 text-sm focus:outline-none focus:border-[#C8A44D]"
            />
            <button
              type="submit"
              disabled={isConnectingDrive || isLoadingDrive}
              className="px-5 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
            >
              Connect & Load Folder
            </button>
          </form>
        )}
      </div>

      <DriveFolderPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} />
    </>
  );
};
