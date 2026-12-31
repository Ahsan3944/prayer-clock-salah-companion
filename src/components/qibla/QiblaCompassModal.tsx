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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ex.qiblaCompass}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-4 select-none animate-backdrop-in"
    >
      <div className="w-full max-w-md max-h-[96vh] rounded-3xl bg-gradient-to-b from-slate-950 via-[#04231b] to-slate-950 border border-emerald-900/60 text-white shadow-2xl flex flex-col overflow-hidden relative animate-dialog-in">
        {/* Top Header */}
        <div className="p-4 border-b border-emerald-900/40 flex items-center justify-between shrink-0 bg-slate-950/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white flex items-center gap-2 truncate">
                <span>{ex.qiblaCompass}</span>
                {isAligned && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              </h3>
              <p className="text-[11px] text-emerald-300/80 truncate">
                {activeLocation.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
            title={t.close}
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col items-center gap-5">
          {/* Location & GPS Status Bar */}
          <div className="w-full flex items-center justify-between gap-2 p-3 rounded-2xl bg-slate-900/70 border border-emerald-900/50 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <span className="font-mono text-slate-200 block truncate">
                  {coords.lat.toFixed(3)}°, {coords.lng.toFixed(3)}°
                </span>
                {gpsAccuracy !== null && (
                  <span className="text-[11px] text-emerald-300/80 block">
                    ±{fmtNum(gpsAccuracy)}m
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={fetchPreciseGPS}
              disabled={isLocating}
              className="min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700/40 hover:bg-emerald-700/60 text-amber-200 border border-amber-400/35 font-semibold text-xs transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
            >
              <Crosshair className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? ex.loading : t.autoGps}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="w-full text-xs text-rose-200 bg-rose-950/50 border border-rose-800/60 p-3 rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {qiblaInfo.isNearKaaba ? (
            <div className="w-full p-6 rounded-2xl bg-emerald-950/60 border border-emerald-700/60 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-amber-300 mx-auto" />
              <p className="text-sm text-emerald-100 leading-relaxed">{ex.nearKaabaNotice}</p>
              <p className="text-xs font-mono text-emerald-300">
                {fmtNum(qiblaInfo.distanceMeters)} m
              </p>
            </div>
          ) : (
            <div className="relative flex items-center justify-center my-1">
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full p-2 bg-gradient-to-b from-amber-400/35 via-slate-900 to-emerald-900/60 shadow-[0_0_30px_rgba(4,120,87,0.28)] flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-gradient-to-b from-[#021811] via-[#04241a] to-slate-950 border border-amber-400/30 shadow-inner relative flex items-center justify-center overflow-hidden">
                  {/* Rotating Compass Dial */}
                  <div
                    className="absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out"
                    style={{ transform: `rotate(${-effectiveHeading}deg)` }}
                  >
                    <svg className="w-full h-full p-2" viewBox="0 0 240 240">
                      <circle cx="120" cy="120" r="104" fill="none" stroke="rgba(251,191,36,0.6)" strokeWidth="1.5" />
                      <circle cx="120" cy="120" r="88" fill="none" stroke="rgba(251,191,36,0.22)" strokeWidth="1" strokeDasharray="4 4" />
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
                            stroke={isCardinal ? '#fbbf24' : isMajor ? 'rgba(251,191,36,0.7)' : 'rgba(255,255,255,0.2)'}
                            strokeWidth={isCardinal ? '2.5' : isMajor ? '1.8' : '0.8'}
                            transform={`rotate(${angle} 120 120)`}
                          />
                        );
                      })}
                    </svg>
                    <span className="absolute top-5 font-bold text-rose-400 text-sm font-mono">N</span>
                    <span className="absolute right-5 font-bold text-amber-300 text-xs font-mono">E</span>
                    <span className="absolute bottom-5 font-bold text-amber-300 text-xs font-mono">S</span>
                    <span className="absolute left-5 font-bold text-amber-300 text-xs font-mono">W</span>
                  </div>

                  {/* Kaaba Pointer Needle */}
                  <div
                    className="absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out pointer-events-none"
                    style={{ transform: `rotate(${needleRotation}deg)` }}
                  >
                    <div className="relative w-full h-full flex flex-col items-center justify-start pt-5">
                      <div
                        className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center shadow-lg ${
                          isAligned
                            ? 'bg-amber-400 border-white text-slate-950'
                            : 'bg-emerald-950 border-amber-400/80 text-amber-300'
                        }`}
                      >
                        <div className="relative w-4 h-4 bg-slate-950 rounded-xs border border-amber-300 flex flex-col justify-between p-0.5">
                          <div className="w-full h-1 bg-amber-400" />
                          <div className="w-1.5 h-1.5 bg-amber-400 self-end" />
                        </div>
                      </div>
                      <div className="w-0 h-0 border-x-7 border-x-transparent border-b-10 border-b-amber-400 -mt-0.5" />
                      <div className="w-1.5 h-20 rounded-full bg-gradient-to-b from-amber-400/90 via-emerald-500/50 to-transparent" />
                    </div>
                    <div className="absolute w-6 h-6 rounded-full bg-slate-950 border-2 border-amber-400 flex items-center justify-center">
                      <div className={`w-2 h-2 rounded-full ${isAligned ? 'bg-amber-300' : 'bg-emerald-400'}`} />
                    </div>
                  </div>

                  <div className="absolute top-1 w-3 h-2 bg-amber-400 rounded-b-xs z-20" />
                </div>
              </div>
            </div>
          )}

          {/* Metrics Strip */}
          <div className="w-full grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-slate-900/60 border border-emerald-900/40 text-center">
            <div>
              <span className="text-[11px] text-amber-300/90 font-semibold block truncate">{ex.qiblaAngleLabel}</span>
              <div className="text-lg font-bold font-mono text-amber-300 mt-0.5">
                {qiblaInfo.isNearKaaba ? '—' : `${fmtNum(qiblaInfo.bearing)}°`}
              </div>
              <span className="text-[11px] text-emerald-400 font-medium">{qiblaInfo.cardinal}</span>
            </div>

            <div className="border-x border-emerald-900/40">
              <span className="text-[11px] text-slate-400 font-medium block truncate">°</span>
              <div className="text-lg font-bold font-mono text-white mt-0.5">
                {fmtNum(Math.round(effectiveHeading))}°
              </div>
              <span className="text-[11px] text-slate-400">
                {usingLiveHeading ? ex.online : ex.offline}
              </span>
            </div>

            <div>
              <span className="text-[11px] text-teal-300/90 font-semibold block truncate">{ex.distanceToKaaba}</span>
              <div className="text-lg font-bold font-mono text-teal-300 mt-0.5">
                {fmtNum(qiblaInfo.distanceKm)}
              </div>
              <span className="text-[11px] text-slate-400">km</span>
            </div>
          </div>

          {/* Explicit Opt-in Compass Sensor Control & Manual Slider */}
          {!qiblaInfo.isNearKaaba && (
            <div className="w-full p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-900/50 text-xs space-y-3">
              {!sensorEnabled && (
                <button
                  type="button"
                  onClick={handleEnableCompassSensor}
                  className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  {ex.enableCompassSensor}
                </button>
              )}

              {!usingLiveHeading && (
                <>
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span className="flex items-center gap-1.5 font-semibold text-amber-300">
                      <RotateCw className="w-3.5 h-3.5 text-amber-400" />
                      <span>{ex.qiblaAngleLabel}</span>
                    </span>
                    <span className="font-mono text-amber-300 font-bold">{fmtNum(manualHeadingOffset)}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="359"
                    value={manualHeadingOffset}
                    onChange={(e) => setManualHeadingOffset(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-400 cursor-pointer"
                    aria-label={ex.qiblaAngleLabel}
                  />
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {ex.compassFallbackNote}
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-emerald-900/40 bg-slate-950/80 flex items-center justify-between">
          <div className="text-xs font-mono text-slate-400">
            {qiblaInfo.isNearKaaba ? '—' : `${fmtNum(Math.round(needleRotation))}°`}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
