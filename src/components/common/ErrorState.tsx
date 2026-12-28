import React from 'react';
import {
  AlertCircle,
  Clock,
  RefreshCw,
  ShieldAlert,
  WifiOff,
  Wrench,
  HardDrive,
} from 'lucide-react';
import { ApiErrorCode } from '../../services/api/api-client';
import { EXTRA_TRANSLATIONS } from '../../localization/extra-strings';
import { SupportedLanguage } from '../../types';

export type ErrorStateKind =
  | ApiErrorCode
  | 'MAINTENANCE'
  | 'UNDER_REVIEW'
  | 'QUARANTINED'
  | 'STORAGE_FULL'
  | 'PERMISSION_DENIED';

interface ErrorStateProps {
  kind: ErrorStateKind;
  language: SupportedLanguage;
  onRetry?: () => void;
  onSecondaryAction?: () => void;
  secondaryLabel?: string;
  customMessage?: string;
  compact?: boolean;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  kind,
  language,
  onRetry,
  onSecondaryAction,
  secondaryLabel,
  customMessage,
  compact = false,
}) => {
  const ex = EXTRA_TRANSLATIONS[language];

  let icon = <AlertCircle className="w-7 h-7 text-amber-600 dark:text-amber-400" />;
  let title = ex.errUnexpectedTitle;
  let message = customMessage || ex.errUnexpectedMsg;

  switch (kind) {
    case 'OFFLINE':
      icon = <WifiOff className="w-7 h-7 text-amber-600 dark:text-amber-400" />;
      title = ex.errOfflineTitle;
      message = customMessage || ex.errOfflineMsg;
      break;
    case 'TIMEOUT':
      icon = <Clock className="w-7 h-7 text-amber-600 dark:text-amber-400" />;
      title = ex.errTimeoutTitle;
      message = customMessage || ex.errTimeoutMsg;
      break;
    case 'RATE_LIMITED':
      icon = <Clock className="w-7 h-7 text-amber-600 dark:text-amber-400" />;
      title = ex.errRateLimitTitle;
      message = customMessage || ex.errRateLimitMsg;
      break;
    case 'SERVER_ERROR':
    case 'NETWORK_ERROR':
    case 'HTTP_ERROR':
    case 'INVALID_RESPONSE':
      icon = <AlertCircle className="w-7 h-7 text-rose-600 dark:text-rose-400" />;
      title = ex.errServerTitle;
      message = customMessage || ex.errServerMsg;
      break;
    case 'NOT_FOUND':
      icon = <AlertCircle className="w-7 h-7 text-slate-500 dark:text-slate-400" />;
      title = ex.errNotFoundTitle;
      message = customMessage || ex.errNotFoundMsg;
      break;
    case 'MAINTENANCE':
      icon = <Wrench className="w-7 h-7 text-emerald-700 dark:text-emerald-400" />;
      title = ex.errMaintenanceTitle;
      message = customMessage || ex.errMaintenanceMsg;
      break;
    case 'UNDER_REVIEW':
      icon = <ShieldAlert className="w-7 h-7 text-amber-600 dark:text-amber-400" />;
      title = ex.underReviewNotice;
      message = customMessage || ex.underReviewNotice;
      break;
    case 'QUARANTINED':
      icon = <ShieldAlert className="w-7 h-7 text-amber-600 dark:text-amber-400" />;
      title = ex.quarantinedNotice;
      message = customMessage || ex.quarantinedNotice;
      break;
    case 'STORAGE_FULL':
      icon = <HardDrive className="w-7 h-7 text-rose-600 dark:text-rose-400" />;
      title = ex.errStorageFullMsg;
      message = customMessage || ex.errStorageFullMsg;
      break;
    case 'PERMISSION_DENIED':
      icon = <ShieldAlert className="w-7 h-7 text-amber-600 dark:text-amber-400" />;
      title = ex.errPermissionDeniedMsg;
      message = customMessage || ex.errPermissionDeniedMsg;
      break;
    default:
      break;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 ${
        compact ? 'p-4' : 'p-6 sm:p-8'
      } text-center flex flex-col items-center gap-3`}
    >
      {icon}
      <div className="space-y-1 max-w-md">
        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{title}</h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{message}</p>
      </div>
      {(onRetry || onSecondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{ex.retry}</span>
            </button>
          )}
          {onSecondaryAction && secondaryLabel && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>{secondaryLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
