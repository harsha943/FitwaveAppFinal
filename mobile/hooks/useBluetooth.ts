/**
 * useBluetooth.ts
 *
 * Unified BLE hook for FitWave mobile.
 * Supports two protocols automatically:
 *
 *  1. STANDARD GATT (0x180D) — Garmin, Polar H10/H9/Verity, Wahoo TICKR,
 *     Amazfit (Zepp OS 3+), Fitbit Charge 6, Mi Band 7+
 *     → Subscribes to Heart Rate Measurement characteristic (0x2A37)
 *
 *  2. DA FIT PROPRIETARY (0xFEEA) — Fire-Boltt (Quantum/Ring/Ninja/Jaguar),
 *     Noise ColorFit, boAt Xtend, Fastrack Reflex, most budget Indian watches
 *     → Writes a command to 0xFEE2, reads HR from 0xFEE3 notifications
 *
 * Usage:
 *   const ble = useBluetooth({ onHeartRate: (bpm) => updateHealth({ heartRate: bpm }) });
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Platform, PermissionsAndroid, NativeModules } from 'react-native';
import { BleManager, Device, Characteristic, State } from 'react-native-ble-plx';

// react-native-ble-plx requires a native build — it is NOT available in Expo Go.
// Check once at module load so the hook can bail out cleanly.
const BLE_AVAILABLE = !!NativeModules.BleClientManager;
import { atob } from 'react-native';

// ─── Standard GATT UUIDs (Bluetooth SIG assigned) ────────────────────────────
const GATT_HR_SERVICE        = '0000180d-0000-1000-8000-00805f9b34fb';
const GATT_HR_MEASUREMENT    = '00002a37-0000-1000-8000-00805f9b34fb';

// ─── Da Fit proprietary UUIDs (used by Fire-Boltt, Noise, boAt, Fastrack) ────
// Source: reverse-engineered from Da Fit APK BLE traffic
const DAFIT_SERVICE          = '0000feea-0000-1000-8000-00805f9b34fb';
const DAFIT_WRITE_CHAR       = '0000fee2-0000-1000-8000-00805f9b34fb';
const DAFIT_NOTIFY_CHAR      = '0000fee3-0000-1000-8000-00805f9b34fb';

// Da Fit command to start real-time heart rate measurement
// Bytes: [startByte1, startByte2, length, cmd_type, cmd_id, param]
const DAFIT_HR_START_CMD     = [0xFE, 0xEA, 0x05, 0x03, 0x22, 0x01];
const DAFIT_HR_STOP_CMD      = [0xFE, 0xEA, 0x05, 0x03, 0x22, 0x00];

export type BleProtocol = 'gatt' | 'dafit' | null;

export interface BleDevice {
  id: string;
  name: string;
  rssi: number | null;
  protocol: BleProtocol;
}

export interface UseBluetoothOptions {
  onHeartRate?: (bpm: number) => void;
  onSteps?: (steps: number) => void;
  onBattery?: (pct: number) => void;
  onError?: (msg: string) => void;
}

export interface UseBluetoothReturn {
  // State
  bleState: State;
  scanning: boolean;
  connecting: boolean;
  connected: boolean;
  deviceName: string;
  protocol: BleProtocol;
  liveBpm: number | null;
  batteryLevel: number | null;
  scannedDevices: BleDevice[];
  errorMsg: string;
  // Actions
  requestPermissions: () => Promise<boolean>;
  startScan: () => void;
  stopScan: () => void;
  connectToDevice: (device: BleDevice) => Promise<void>;
  disconnect: () => Promise<void>;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Decode base64 encoded BLE characteristic value to byte array */
function base64ToBytes(b64: string): number[] {
  const bin = atob(b64);
  return Array.from(bin, c => c.charCodeAt(0));
}

/** Parse standard BLE Heart Rate Measurement (Bluetooth spec §3.105) */
function parseGattHeartRate(b64: string): number {
  const bytes = base64ToBytes(b64);
  const flags = bytes[0];
  // Bit 0: 0 = uint8, 1 = uint16
  return (flags & 0x01) === 0 ? bytes[1] : (bytes[1] | (bytes[2] << 8));
}

/** Parse Da Fit notification for heart rate */
function parseDaFitHeartRate(b64: string): number | null {
  const bytes = base64ToBytes(b64);
  // Header: 0xFE 0xEA, length byte, cmd_type 0x03, cmd_id 0x23, HR byte
  if (bytes.length >= 6 && bytes[0] === 0xFE && bytes[1] === 0xEA &&
      bytes[3] === 0x03 && bytes[4] === 0x23) {
    const hr = bytes[5];
    return hr > 0 && hr < 250 ? hr : null;
  }
  return null;
}

/** Convert byte array to base64 for writing to BLE characteristic */
function bytesToBase64(bytes: number[]): string {
  const bin = String.fromCharCode(...bytes);
  return btoa(bin);
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useBluetooth(opts: UseBluetoothOptions = {}): UseBluetoothReturn {
  const managerRef      = useRef<BleManager | null>(null);
  const connectedDevice = useRef<Device | null>(null);
  const scanTimer       = useRef<ReturnType<typeof setTimeout> | null>(null);  const [bleState,       setBleState]       = useState<State>(State.Unknown);
  const [scanning,       setScanning]       = useState(false);
  const [connecting,     setConnecting]     = useState(false);
  const [connected,      setConnected]      = useState(false);
  const [deviceName,     setDeviceName]     = useState('');
  const [protocol,       setProtocol]       = useState<BleProtocol>(null);
  const [liveBpm,        setLiveBpm]        = useState<number | null>(null);
  const [batteryLevel,   setBatteryLevel]   = useState<number | null>(null);
  const [scannedDevices, setScannedDevices] = useState<BleDevice[]>([]);
  const [errorMsg,       setErrorMsg]       = useState('');

  // If the native BLE module is not available (e.g. running in Expo Go),
  // return a safe no-op object so the app doesn't crash.
  if (!BLE_AVAILABLE) {
    return {
      bleState: State.Unsupported,
      scanning: false,
      connecting: false,
      connected: false,
      deviceName: '',
      protocol: null,
      liveBpm: null,
      batteryLevel: null,
      scannedDevices: [],
      errorMsg: 'Bluetooth is not available in Expo Go. Use a development build.',
      requestPermissions: async () => false,
      startScan: () => {},
      stopScan: () => {},
      connectToDevice: async () => {},
      disconnect: async () => {},
    };
  }

  // Initialise BleManager once — guard against Expo Go where native BLE module is unavailable
  useEffect(() => {
    let mgr: BleManager | null = null;
    let sub: { remove: () => void } | null = null;

    try {
      mgr = new BleManager();
      managerRef.current = mgr;

      sub = mgr.onStateChange((state) => {
        setBleState(state);
      }, true);
    } catch (e) {
      console.warn('BleManager unavailable (Expo Go does not support native BLE):', e);
      return;
    }

    return () => {
      sub?.remove();
      mgr?.destroy();
    };
  }, []);

  // ── Android runtime permission request ─────────────────────────────────────
  const requestPermissions = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;

    const apiLevel = parseInt(String(Platform.Version), 10);

    if (apiLevel < 31) {
      // Android 11 and below: only need FINE_LOCATION
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Bluetooth Location Permission',
          message: 'FitWave needs location access to scan for nearby Bluetooth devices.',
          buttonPositive: 'Allow',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      // Android 12+ (API 31+): need BLUETOOTH_SCAN + BLUETOOTH_CONNECT
      const results = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);
      return (
        results[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN]   === 'granted' &&
        results[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === 'granted'
      );
    }
  }, []);

  // ── Scan for devices ────────────────────────────────────────────────────────
  const startScan = useCallback(() => {
    const mgr = managerRef.current;
    if (!mgr || bleState !== State.PoweredOn) {
      setErrorMsg('Bluetooth is off. Please enable Bluetooth and try again.');
      return;
    }

    setScannedDevices([]);
    setErrorMsg('');
    setScanning(true);

    // Scan with NO service UUID filter so we catch both GATT and Da Fit devices
    mgr.startDeviceScan(null, { allowDuplicates: false }, (err, device) => {
      if (err) {
        setErrorMsg(err.message || 'Scan error');
        setScanning(false);
        return;
      }
      if (!device || !device.name) return; // skip unnamed devices

      const name = device.name.toLowerCase();

      // Detect protocol from device name heuristics
      let protocol: BleProtocol = null;
      if (
        name.includes('fire') || name.includes('boltt') ||
        name.includes('noise') || name.includes('boat') ||
        name.includes('fastrack') || name.includes('da fit') ||
        name.includes('hband') || name.includes('vfit')
      ) {
        protocol = 'dafit';
      } else if (
        name.includes('polar') || name.includes('garmin') ||
        name.includes('wahoo') || name.includes('tickr') ||
        name.includes('amazfit') || name.includes('whoop') ||
        name.includes('mi band') || name.includes('mi smart')
      ) {
        protocol = 'gatt';
      }

      // Only list devices that are likely smartwatches/fitness trackers
      if (protocol === null) {
        // still add it — user might know their device
        protocol = 'gatt'; // default — try standard GATT first
      }

      setScannedDevices(prev => {
        if (prev.some(d => d.id === device.id)) return prev;
        return [...prev, {
          id:       device.id,
          name:     device.name!,
          rssi:     device.rssi,
          protocol,
        }];
      });
    });

    // Auto-stop scan after 15 seconds
    scanTimer.current = setTimeout(() => {
      mgr.stopDeviceScan();
      setScanning(false);
    }, 15000);
  }, [bleState]);

  const stopScan = useCallback(() => {
    managerRef.current?.stopDeviceScan();
    if (scanTimer.current) clearTimeout(scanTimer.current);
    setScanning(false);
  }, []);

  // ── Connect to a selected device ────────────────────────────────────────────
  const connectToDevice = useCallback(async (bleDevice: BleDevice) => {
    const mgr = managerRef.current;
    if (!mgr) return;

    stopScan();
    setConnecting(true);
    setErrorMsg('');

    try {
      const device = await mgr.connectToDevice(bleDevice.id);
      await device.discoverAllServicesAndCharacteristics();
      connectedDevice.current = device;

      // Handle unexpected disconnects
      device.onDisconnected(() => {
        setConnected(false);
        setLiveBpm(null);
        setDeviceName('');
        setProtocol(null);
        setErrorMsg('Device disconnected. Tap "Connect Watch" to reconnect.');
      });

      setDeviceName(bleDevice.name);
      setProtocol(bleDevice.protocol);
      setConnected(true);
      setConnecting(false);

      if (bleDevice.protocol === 'gatt') {
        await connectGatt(device);
      } else {
        await connectDaFit(device);
      }

    } catch (err: any) {
      setConnecting(false);
      setErrorMsg(err?.message || 'Failed to connect. Make sure your watch is nearby and Bluetooth is on.');
      opts.onError?.(err?.message || 'Connection failed');
    }
  }, [stopScan]);

  // ── GATT standard HR connection ─────────────────────────────────────────────
  async function connectGatt(device: Device) {
    try {
      // Try battery level first (optional)
      try {
        const batChar = await device.readCharacteristicForService(
          '0000180f-0000-1000-8000-00805f9b34fb',
          '00002a19-0000-1000-8000-00805f9b34fb'
        );
        if (batChar.value) {
          const pct = base64ToBytes(batChar.value)[0];
          setBatteryLevel(pct);
          opts.onBattery?.(pct);
        }
      } catch (_) { /* battery service not available */ }

      // Subscribe to Heart Rate Measurement notifications
      device.monitorCharacteristicForService(
        GATT_HR_SERVICE,
        GATT_HR_MEASUREMENT,
        (err, char) => {
          if (err || !char?.value) return;
          const bpm = parseGattHeartRate(char.value);
          if (bpm > 0 && bpm < 250) {
            setLiveBpm(bpm);
            opts.onHeartRate?.(bpm);
          }
        }
      );
    } catch (err: any) {
      setErrorMsg('GATT HR service not found on this device. Try switching to Da Fit protocol.');
    }
  }

  // ── Da Fit proprietary connection (Fire-Boltt / Noise / boAt / Fastrack) ────
  async function connectDaFit(device: Device) {
    try {
      // Subscribe to notifications on FEEA/FEE3 BEFORE sending command
      device.monitorCharacteristicForService(
        DAFIT_SERVICE,
        DAFIT_NOTIFY_CHAR,
        (err, char) => {
          if (err || !char?.value) return;

          const hr = parseDaFitHeartRate(char.value);
          if (hr !== null) {
            setLiveBpm(hr);
            opts.onHeartRate?.(hr);
          }
        }
      );

      // Send command to start real-time HR measurement
      await device.writeCharacteristicWithoutResponseForService(
        DAFIT_SERVICE,
        DAFIT_WRITE_CHAR,
        bytesToBase64(DAFIT_HR_START_CMD)
      );

    } catch (err: any) {
      // Da Fit service not found — fall back to GATT
      setErrorMsg('Da Fit service not found. Trying standard GATT...');
      try {
        setProtocol('gatt');
        await connectGatt(device);
      } catch (_) {
        setErrorMsg('Could not read heart rate from this device. Check that HR broadcast is enabled on your watch.');
      }
    }
  }

  // ── Disconnect ──────────────────────────────────────────────────────────────
  const disconnect = useCallback(async () => {
    const device = connectedDevice.current;
    if (device) {
      // Send Da Fit stop command before disconnecting to save watch battery
      if (protocol === 'dafit') {
        try {
          await device.writeCharacteristicWithoutResponseForService(
            DAFIT_SERVICE,
            DAFIT_WRITE_CHAR,
            bytesToBase64(DAFIT_HR_STOP_CMD)
          );
        } catch (_) { /* ignore */ }
      }
      await device.cancelConnection().catch(() => {});
      connectedDevice.current = null;
    }
    setConnected(false);
    setLiveBpm(null);
    setBatteryLevel(null);
    setDeviceName('');
    setProtocol(null);
    setErrorMsg('');
  }, [protocol]);

  return {
    bleState,
    scanning,
    connecting,
    connected,
    deviceName,
    protocol,
    liveBpm,
    batteryLevel,
    scannedDevices,
    errorMsg,
    requestPermissions,
    startScan,
    stopScan,
    connectToDevice,
    disconnect,
  };
}
