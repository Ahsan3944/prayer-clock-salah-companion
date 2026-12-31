import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Compass,
  Crosshair,
  MapPin,
  RotateCw,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getQiblaInfo } from '../../services/qibla';
import { localizeDigits } from '../../services/prayer-service';

interface QiblaCompassModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QiblaCompassModal: React.FC<QiblaCompassModalProps> = ({ isOpen, onClose }) => {
  const {
    activeLocation,
    setActiveLocation,
    prayerSettings,
    accessibilityPrefs,
    resolvedTheme,
    language,
    t,
    ex,
  } = useApp();

  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: activeLocation.latitude,
    lng: activeLocation.longitude,
  });
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Explicit opt-in sensor state (never auto-attaches on modal open)
  const [sensorEnabled, setSensorEnabled] = useState(false);
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [manualHeadingOffset, setManualHeadingOffset] = useState<number>(0);
  const listenerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);

  const fmtNum = (n: number | string) =>
    localizeDigits(n, language, accessibilityPrefs.localizedNumerals);

  useEffect(() => {
    setCoords({
      lat: activeLocation.latitude,
      lng: activeLocation.longitude,
    });
  }, [activeLocation]);

  // Clean up orientation listener when modal closes
  useEffect(() => {
    if (!isOpen && listenerRef.current) {
      window.removeEventListener('deviceorientation', listenerRef.current, true);
      listenerRef.current = null;
      setSensorEnabled(false);
    }
    return () => {
      if (listenerRef.current) {
        window.removeEventListener('deviceorientation', listenerRef.current, true);
        listenerRef.current = null;
      }
    };
  }, [isOpen]);

  const fetchPreciseGPS = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMsg(ex.errPermissionDeniedMsg);
      return;
    }

    setIsLocating(true);
    setErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setGpsAccuracy(Math.round(accuracy));
        setIsLocating(false);

        setActiveLocation({
          id: `gps_${latitude.toFixed(3)}_${longitude.toFixed(3)}`,
          name: 'GPS',
          country: '',
          latitude,
          longitude,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          isAutomatic: true,
          lastUpdated: Date.now(),
        });
      },
      () => {
        setIsLocating(false);
        setErrorMsg(ex.errPermissionDeniedMsg);
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  const attachSensorListener = () => {
    if (listenerRef.current) return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      if (typeof webkitHeading === 'number' && Number.isFinite(webkitHeading)) {
        setDeviceHeading(((webkitHeading % 360) + 360) % 360);
      } else if (typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        const heading = (360 - e.alpha + 360) % 360;
        setDeviceHeading(heading);
      }
    };
    listenerRef.current = handleOrientation;
    window.addEventListener('deviceorientation', handleOrientation, true);
    setSensorEnabled(true);
  };

  const handleEnableCompassSensor = async () => {
    setErrorMsg(null);
    if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') {
      setErrorMsg(ex.compassFallbackNote);
      return;
    }

    const reqPerm = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> })
      .requestPermission;

    if (typeof reqPerm === 'function') {
      try {
        const response = await reqPerm();
        if (response === 'granted') {
          attachSensorListener();
        } else {
          setErrorMsg(ex.compassPermissionDenied);
        }
      } catch {
        setErrorMsg(ex.compassPermissionDenied);
      }
    } else {
      attachSensorListener();
    }
  };

  const qiblaInfo = getQiblaInfo(coords.lat, coords.lng);
  const usingLiveHeading = sensorEnabled && deviceHeading !== null;
  const effectiveHeading = usingLiveHeading ? deviceHeading : manualHeadingOffset;
  const needleRotation = (qiblaInfo.bearing - effectiveHeading + 360) % 360;
  const isAligned = !qiblaInfo.isNearKaaba && (needleRotation <= 4 || needleRotation >= 356);

  useEffect(() => {
    if (
      isOpen &&
      isAligned &&
      usingLiveHeading &&
      prayerSettings.vibrationEnabled &&
      typeof navigator !== 'undefined' &&
      'vibrate' in navigator
    ) {
      try {
        navigator.vibrate(30);
      } catch {
        // ignore
      }
    }
  }, [isOpen, isAligned, usingLiveHeading, prayerSettings.vibrationEnabled]);

  if (!isOpen) return null;

  const dialColors =
    resolvedTheme === 'dark'
      ? {
          outerRing: 'rgba(251,191,36,0.6)',
          innerRing: 'rgba(251,191,36,0.22)',
          cardinalTick: '#fbbf24',
          majorTick: 'rgba(251,191,36,0.7)',
          minorTick: 'rgba(255,255,255,0.2)',
        }
      : resolvedTheme === 'dim'
      ? {
          outerRing: 'rgba(107,71,20,0.72)',
          innerRing: 'rgba(107,71,20,0.30)',
          cardinalTick: '#5c3b0c',
          majorTick: 'rgba(107,71,20,0.72)',
          minorTick: 'rgba(87,62,28,0.30)',
        }
      : {
          outerRing: 'rgba(143,104,31,0.65)',
          innerRing: 'rgba(143,104,31,0.28)',
          cardinalTick: '#8a5d14',
          majorTick: 'rgba(143,104,31,0.72)',
          minorTick: 'rgba(110,82,38,0.28)',
        };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ex.qiblaCompass}
      data-theme={resolvedTheme}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2114]/45 dim:bg-[#23180b]/60 dark:bg-black/80 backdrop-blur-sm dark:backdrop-blur-md p-3 sm:p-4 select-none animate-backdrop-in transition-colors duration-200 motion-reduce:transition-none"
    >
      <div className="w-full max-w-md max-h-[92dvh] sm:max-h-[96vh] rounded-3xl bg-gradient-to-b from-[#fffdf8] via-[#fbf5e8] to-[#f7eedc] dim:from-[#f6eddc] dim:via-[#efe2c9] dim:to-[#e5d3b2] dark:from-slate-950 dark:via-[#04231b] dark:to-slate-950 border border-[#dfcb9c] dim:border-[#bfa06f] dark:border-emerald-900/60 text-[#2c1f0e] dim:text-[#23180b] dark:text-white shadow-2xl shadow-amber-950/15 dim:shadow-[#2a1d0d]/25 dark:shadow-black/50 flex flex-col overflow-hidden relative animate-dialog-in transition-colors duration-200 motion-reduce:transition-none">
        {/* Top Header */}
        <div className="px-4 py-3.5 sm:p-4 border-b border-[#e7d8b5] dim:border-[#ccb082] dark:border-emerald-900/40 flex items-center justify-between gap-2 shrink-0 bg-[#fffdf8]/90 dim:bg-[#f1e4cb]/90 dark:bg-slate-950/70 transition-colors duration-200 motion-reduce:transition-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#f5e7c3] dim:bg-[#e1c697] dark:bg-amber-500/15 border border-[#d8ba78] dim:border-[#b58f55] dark:border-amber-400/35 text-[#785310] dim:text-[#4e340f] dark:text-amber-300 shrink-0 transition-colors duration-200 motion-reduce:transition-none">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-[#2c1f0e] dim:text-[#23180b] dark:text-white flex items-center gap-2 truncate">
                <span className="truncate">{ex.qiblaCompass}</span>
                {isAligned && (
                  <CheckCircle2 className="w-4 h-4 text-[#0f766e] dim:text-[#1f6b56] dark:text-emerald-400 shrink-0" />
                )}
              </h3>
              <p className="text-[11px] text-[#6e5226] dim:text-[#573e1c] dark:text-emerald-300/80 truncate">
                {activeLocation.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#6e5226] hover:text-[#2c1f0e] hover:bg-[#f2e6ca] dim:text-[#573e1c] dim:hover:text-[#23180b] dim:hover:bg-[#e2cca5] dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/5 rounded-xl transition-colors duration-200 motion-reduce:transition-none shrink-0 cursor-pointer"
            title={t.close}
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-6 flex flex-col items-center gap-4 sm:gap-5">
          {/* Location & GPS Status Bar */}
          <div className="w-full flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#f8f1e2] dim:bg-[#e8d5b3] dark:bg-slate-900/70 border border-[#e2cfa4] dim:border-[#c3a371] dark:border-emerald-900/50 text-xs transition-colors duration-200 motion-reduce:transition-none">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-[#8a6523] dim:text-[#634010] dark:text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <span className="font-mono text-[#2c1f0e] dim:text-[#23180b] dark:text-slate-200 block truncate" dir="ltr">
                  {coords.lat.toFixed(3)}°, {coords.lng.toFixed(3)}°
                </span>
                {gpsAccuracy !== null && (
                  <span className="text-[11px] text-[#6e5226] dim:text-[#4f3818] dark:text-emerald-300/80 block" dir="ltr">
                    ±{fmtNum(gpsAccuracy)}m
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={fetchPreciseGPS}
              disabled={isLocating}
              className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#efe0bb] hover:bg-[#e7d29f] text-[#4a320b] border border-[#cfb071] dim:bg-[#d8bc8f] dim:hover:bg-[#cda977] dim:text-[#2b1b08] dim:border-[#a8824b] dark:bg-emerald-700/40 dark:hover:bg-emerald-700/60 dark:text-amber-200 dark:border-amber-400/35 font-semibold text-xs transition-colors duration-200 motion-reduce:transition-none shrink-0 disabled:opacity-50 cursor-pointer"
            >
              <Crosshair className={`w-3.5 h-3.5 shrink-0 ${isLocating ? 'animate-spin motion-reduce:animate-none' : ''}`} />
              <span className="whitespace-nowrap">{isLocating ? ex.loading : t.autoGps}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="w-full text-xs text-[#881337] bg-[#fff1f2] border border-[#fecdd3] dim:text-[#7f1d1d] dim:bg-[#f2dfd9] dim:border-[#d39c93] dark:text-rose-200 dark:bg-rose-950/50 dark:border-rose-800/60 p-3 rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#be123c] dim:text-[#991b1b] dark:text-rose-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {qiblaInfo.isNearKaaba ? (
            <div className="w-full p-6 rounded-2xl bg-[#f6ebd0] border border-[#d6b879] dim:bg-[#e2caa2] dim:border-[#b99560] dark:bg-emerald-950/60 dark:border-emerald-700/60 text-center space-y-2 transition-colors duration-200 motion-reduce:transition-none">
              <CheckCircle2 className="w-10 h-10 text-[#8a5d14] dim:text-[#5c3c0e] dark:text-amber-300 mx-auto" />
              <p className="text-sm text-[#3f2d14] dim:text-[#2f200d] dark:text-emerald-100 leading-relaxed">{ex.nearKaabaNotice}</p>
              <p className="text-xs font-mono text-[#6e5226] dim:text-[#4f3818] dark:text-emerald-300">
                {fmtNum(qiblaInfo.distanceMeters)} m
              </p>
            </div>
          ) : (
            <div className="relative flex items-center justify-center my-1">
              <div className="relative w-60 h-60 sm:w-72 sm:h-72 rounded-full p-2 bg-gradient-to-b from-[#d8b76e] via-[#f2e3be] to-[#cbb074] dim:from-[#b99152] dim:via-[#d8bc8f] dim:to-[#9f7a44] dark:from-amber-400/35 dark:via-slate-900 dark:to-emerald-900/60 shadow-[0_10px_28px_rgba(110,82,38,0.18)] dim:shadow-[0_10px_28px_rgba(59,41,18,0.22)] dark:shadow-[0_0_30px_rgba(4,120,87,0.28)] flex items-center justify-center transition-colors duration-200 motion-reduce:transition-none">
                <div className="w-full h-full rounded-full bg-gradient-to-b from-[#fffef9] via-[#faf2df] to-[#f1e4c6] dim:from-[#f6eddc] dim:via-[#ebd7b4] dim:to-[#dec295] dark:from-[#021811] dark:via-[#04241a] dark:to-slate-950 border border-[#c8a65d] dim:border-[#a8824b] dark:border-amber-400/30 shadow-inner relative flex items-center justify-center overflow-hidden transition-colors duration-200 motion-reduce:transition-none">
                  {/* Rotating Compass Dial */}
                  <div
                    className="absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out motion-reduce:transition-none"
                    style={{ transform: `rotate(${-effectiveHeading}deg)` }}
                  >
                    <svg className="w-full h-full p-2" viewBox="0 0 240 240" aria-hidden="true">
                      <circle cx="120" cy="120" r="104" fill="none" stroke={dialColors.outerRing} strokeWidth="1.5" />
                      <circle cx="120" cy="120" r="88" fill="none" stroke={dialColors.innerRing} strokeWidth="1" strokeDasharray="4 4" />
                      {Array.from({ length: 72 }).map((_, i) => {
                        const angle = i * 5;
                        const isMajor = angle % 30 === 0;
                        const isCardinal = angle % 90 === 0;
                        return (
                          <line
                            key={angle}
                            x1="120"
                            y1={isCardinal ? '18' : isMajor ? '20' : '23'}
                            x2="120"
                            y2="28"
                            stroke={isCardinal ? dialColors.cardinalTick : isMajor ? dialColors.majorTick : dialColors.minorTick}
                            strokeWidth={isCardinal ? '2.5' : isMajor ? '1.8' : '0.8'}
                            transform={`rotate(${angle} 120 120)`}
                          />
                        );
                      })}
                    </svg>
                    <span className="absolute top-5 font-bold text-[#b42318] dim:text-[#9e221b] dark:text-rose-400 text-sm font-mono">N</span>
                    <span className="absolute right-5 font-bold text-[#6e4c14] dim:text-[#4f340d] dark:text-amber-300 text-xs font-mono">E</span>
                    <span className="absolute bottom-5 font-bold text-[#6e4c14] dim:text-[#4f340d] dark:text-amber-300 text-xs font-mono">S</span>
                    <span className="absolute left-5 font-bold text-[#6e4c14] dim:text-[#4f340d] dark:text-amber-300 text-xs font-mono">W</span>
                  </div>

                  {/* Kaaba Pointer Needle */}
                  <div
                    className="absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out motion-reduce:transition-none pointer-events-none"
                    style={{ transform: `rotate(${needleRotation}deg)` }}
                  >
                    <div className="relative w-full h-full flex flex-col items-center justify-start pt-5">
                      <div
                        className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center shadow-lg transition-colors duration-200 motion-reduce:transition-none ${
                          isAligned
                            ? 'bg-[#8f681f] border-[#fffdf8] text-[#fffdf8] dim:bg-[#6b4714] dim:border-[#f6eddc] dim:text-[#f6eddc] dark:bg-amber-400 dark:border-white dark:text-slate-950'
                            : 'bg-[#fffdf8] border-[#9a701e] text-[#6e4c14] dim:bg-[#f6eddc] dim:border-[#785018] dim:text-[#4f340d] dark:bg-emerald-950 dark:border-amber-400/80 dark:text-amber-300'
                        }`}
                      >
                        <div className="relative w-4 h-4 bg-[#23180b] dark:bg-slate-950 rounded-xs border border-[#d4af57] dim:border-[#c9a15a] dark:border-amber-300 flex flex-col justify-between p-0.5">
                          <div className="w-full h-1 bg-[#e3bf62] dim:bg-[#d9b162] dark:bg-amber-400" />
                          <div className="w-1.5 h-1.5 bg-[#e3bf62] dim:bg-[#d9b162] dark:bg-amber-400 self-end" />
                        </div>
                      </div>
                      <div className="w-0 h-0 border-x-7 border-x-transparent border-b-10 border-b-[#9a701e] dim:border-b-[#6b4714] dark:border-b-amber-400 -mt-0.5" />
                      <div className="w-1.5 h-18 sm:h-20 rounded-full bg-gradient-to-b from-[#9a701e] via-[#c7a14f]/60 to-transparent dim:from-[#6b4714] dim:via-[#a8824b]/60 dim:to-transparent dark:from-amber-400/90 dark:via-emerald-500/50 dark:to-transparent" />
                    </div>
                    <div className="absolute w-6 h-6 rounded-full bg-[#fffdf8] dim:bg-[#f6eddc] dark:bg-slate-950 border-2 border-[#9a701e] dim:border-[#6b4714] dark:border-amber-400 flex items-center justify-center transition-colors duration-200 motion-reduce:transition-none">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          isAligned
                            ? 'bg-[#0f766e] dim:bg-[#1f6b56] dark:bg-amber-300'
                            : 'bg-[#8f681f] dim:bg-[#6b4714] dark:bg-emerald-400'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="absolute top-1 w-3 h-2 bg-[#8f681f] dim:bg-[#6b4714] dark:bg-amber-400 rounded-b-xs z-20" />
                </div>
              </div>
            </div>
          )}

          {/* Metrics Strip */}
          <div className="w-full grid grid-cols-3 rounded-2xl bg-[#f8f1e2] dim:bg-[#e8d5b3] dark:bg-slate-900/60 border border-[#e2cfa4] dim:border-[#c3a371] dark:border-emerald-900/40 px-2 py-3 sm:p-3.5 text-center transition-colors duration-200 motion-reduce:transition-none">
            <div className="min-w-0 px-1 flex flex-col justify-between gap-0.5">
              <span className="text-[11px] leading-tight text-[#6e5226] dim:text-[#4f3818] dark:text-amber-300/90 font-semibold break-words">
                {ex.qiblaAngleLabel}
              </span>
              <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-[#2c1f0e] dim:text-[#23180b] dark:text-amber-300 mt-0.5" dir="ltr">
                {qiblaInfo.isNearKaaba ? '—' : `${fmtNum(qiblaInfo.bearing)}°`}
              </div>
              <span className="text-[11px] text-[#7c5612] dim:text-[#573e1c] dark:text-emerald-400 font-medium">
                {qiblaInfo.cardinal}
              </span>
            </div>

            <div className="min-w-0 px-1 border-x border-[#dfcb9c] dim:border-[#c3a371] dark:border-emerald-900/40 flex flex-col justify-between gap-0.5">
              <span className="text-[11px] leading-tight text-[#6e5226] dim:text-[#4f3818] dark:text-slate-400 font-medium">
                °
              </span>
              <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-[#2c1f0e] dim:text-[#23180b] dark:text-white mt-0.5" dir="ltr">
                {fmtNum(Math.round(effectiveHeading))}°
              </div>
              <span className="text-[11px] leading-tight text-[#5a4424] dim:text-[#4f3818] dark:text-slate-400 break-words">
                {usingLiveHeading ? ex.online : ex.offline}
              </span>
            </div>

            <div className="min-w-0 px-1 flex flex-col justify-between gap-0.5">
              <span className="text-[11px] leading-tight text-[#5b4729] dim:text-[#4f3818] dark:text-teal-300/90 font-semibold break-words">
                {ex.distanceToKaaba}
              </span>
              <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-[#2c1f0e] dim:text-[#23180b] dark:text-teal-300 mt-0.5" dir="ltr">
                {fmtNum(qiblaInfo.distanceKm)}
              </div>
              <span className="text-[11px] text-[#6e5226] dim:text-[#4f3818] dark:text-slate-400">
                km
              </span>
            </div>
          </div>

          {/* Explicit Opt-in Compass Sensor Control & Manual Slider */}
          {!qiblaInfo.isNearKaaba && (
            <div className="w-full p-3.5 rounded-2xl bg-[#f8f1e2] dim:bg-[#e8d5b3] dark:bg-slate-900/80 border border-[#e2cfa4] dim:border-[#c3a371] dark:border-emerald-900/50 text-xs space-y-3 transition-colors duration-200 motion-reduce:transition-none">
              {!sensorEnabled && (
                <button
                  type="button"
                  onClick={handleEnableCompassSensor}
                  className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-[#8f681f] hover:bg-[#785617] text-[#fffdf8] dim:bg-[#6b4714] dim:hover:bg-[#56380f] dim:text-[#fbf4e6] dark:bg-emerald-700 dark:hover:bg-emerald-600 dark:text-white font-semibold text-xs transition-colors duration-200 motion-reduce:transition-none cursor-pointer"
                >
                  {ex.enableCompassSensor}
                </button>
              )}

              {!usingLiveHeading && (
                <>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#5a4424] dim:text-[#4a3419] dark:text-slate-300">
                    <span className="flex items-center gap-1.5 font-semibold text-[#6e4c14] dim:text-[#4a310e] dark:text-amber-300 min-w-0">
                      <RotateCw className="w-3.5 h-3.5 text-[#8a5d14] dim:text-[#634010] dark:text-amber-400 shrink-0" />
                      <span className="break-words">{ex.qiblaAngleLabel}</span>
                    </span>
                    <span className="font-mono text-[#2c1f0e] dim:text-[#23180b] dark:text-amber-300 font-bold tabular-nums shrink-0" dir="ltr">
                      {fmtNum(manualHeadingOffset)}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="359"
                    value={manualHeadingOffset}
                    onChange={(e) => setManualHeadingOffset(parseInt(e.target.value, 10))}
                    className="w-full min-h-[32px] accent-[#8f681f] dim:accent-[#6b4714] dark:accent-amber-400 cursor-pointer"
                    style={{ backgroundColor: 'transparent', borderColor: 'transparent' }}
                    aria-label={ex.qiblaAngleLabel}
                  />
                  <p className="text-[11px] text-[#5a4424] dim:text-[#4a3419] dark:text-slate-400 leading-relaxed">
                    {ex.compassFallbackNote}
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 sm:p-4 border-t border-[#e7d8b5] dim:border-[#ccb082] dark:border-emerald-900/40 bg-[#fffdf8]/90 dim:bg-[#f1e4cb]/90 dark:bg-slate-950/80 flex items-center justify-between shrink-0 transition-colors duration-200 motion-reduce:transition-none">
          <div className="text-xs font-mono tabular-nums text-[#5a4424] dim:text-[#4a3419] dark:text-slate-400" dir="ltr">
            {qiblaInfo.isNearKaaba ? '—' : `${fmtNum(Math.round(needleRotation))}°`}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#2c1f0e] hover:bg-[#412e15] text-[#fffdf8] dim:bg-[#3f2b12] dim:hover:bg-[#2b1d0b] dim:text-[#fbf4e6] dark:bg-emerald-800 dark:hover:bg-emerald-700 dark:text-white font-semibold text-xs transition-colors duration-200 motion-reduce:transition-none cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
