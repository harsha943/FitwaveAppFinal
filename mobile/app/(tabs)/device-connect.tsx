import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { State } from 'react-native-ble-plx';
import {
  Bluetooth, BluetoothOff, RefreshCw, Zap, Heart,
  Battery, Watch, AlertCircle, CheckCircle, Wifi, WifiOff, X
} from 'lucide-react-native';
import { useBluetooth, BleDevice } from '../../hooks/useBluetooth';
import { useApp } from '../../components/AppContext';

export default function DeviceConnectScreen() {
  const { updateHealth } = useApp();
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [bleUnavailable, setBleUnavailable] = useState(false);

  const ble = useBluetooth({
    onHeartRate: (bpm) => {
      updateHealth({ heartRate: bpm });
    },
    onBattery: (pct) => {
      console.log('Watch battery:', pct + '%');
    },
    onError: (msg) => {
      console.warn('BLE error:', msg);
    },
  });

  // Request permissions on mount — skip if BLE isn't available
  useEffect(() => {
    if (ble.errorMsg?.includes('Expo Go')) {
      setBleUnavailable(true);
      return;
    }
    (async () => {
      const granted = await ble.requestPermissions();
      setPermissionGranted(granted);
      if (!granted) {
        Alert.alert(
          'Bluetooth Permission Required',
          'FitWave needs Bluetooth permission to connect to your smartwatch. Please grant it in Settings.',
          [{ text: 'OK' }]
        );
      }
    })();
  }, []);

  if (bleUnavailable) {
    return (
      <View style={{ flex: 1, backgroundColor: '#090a0f', justifyContent: 'center', alignItems: 'center', padding: 32 }}>
        <Bluetooth size={48} color="#00f2fe" style={{ marginBottom: 16 }} />
        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center', marginBottom: 8 }}>
          Bluetooth Unavailable
        </Text>
        <Text style={{ color: '#8e9bb4', fontSize: 14, textAlign: 'center', lineHeight: 22 }}>
          Smartwatch sync requires a development build.{'\n'}
          Bluetooth is not supported in Expo Go.
        </Text>
      </View>
    );
  }

  const handleConnect = async (device: BleDevice) => {
    await ble.connectToDevice(device);
  };

  const protocolLabel = (p: BleDevice['protocol']) =>
    p === 'dafit' ? 'Da Fit (Fire-Boltt / Noise / boAt)' : 'Standard BLE (Garmin / Polar)';

  const protocolColor = (p: BleDevice['protocol']) =>
    p === 'dafit' ? '#f59e0b' : '#00e5ff';

  const bleStateLabel = () => {
    switch (ble.bleState) {
      case State.PoweredOn:  return { text: 'Bluetooth On',  color: '#10b981' };
      case State.PoweredOff: return { text: 'Bluetooth Off', color: '#f43f5e' };
      case State.Unauthorized: return { text: 'Unauthorized', color: '#f43f5e' };
      default: return { text: 'Checking...', color: '#f59e0b' };
    }
  };

  const stateInfo = bleStateLabel();

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.container}>

        {/* ── Header ── */}
        <View style={s.header}>
          <Text style={s.title}>Connect Smartwatch</Text>
          <View style={[s.pill, { borderColor: stateInfo.color + '55', backgroundColor: stateInfo.color + '15' }]}>
            <View style={[s.dot, { backgroundColor: stateInfo.color }]} />
            <Text style={[s.pillText, { color: stateInfo.color }]}>{stateInfo.text}</Text>
          </View>
        </View>

        <Text style={s.subtitle}>
          Pairs with any BLE smartwatch — Fire-Boltt, Garmin, Polar, Noise, Mi Band and more.
          Live heart rate syncs to your FitWave dashboard in real time.
        </Text>

        {/* ── Connected device card ── */}
        {ble.connected && (
          <View style={s.connectedCard}>
            <View style={s.connectedHeader}>
              <View style={s.row}>
                <View style={s.watchIcon}>
                  <Watch size={22} color="#00e5ff" />
                </View>
                <View>
                  <Text style={s.connectedName}>{ble.deviceName}</Text>
                  <Text style={s.connectedProto}>
                    {ble.protocol === 'dafit'
                      ? '🔥 Da Fit Protocol · Fire-Boltt / Noise / boAt'
                      : '📡 Standard GATT · BLE HR Service'}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={ble.disconnect} style={s.disconnectBtn}>
                <X size={16} color="#f43f5e" />
              </TouchableOpacity>
            </View>

            {/* Live BPM display */}
            <View style={s.bpmContainer}>
              <Heart size={20} color="#f43f5e" fill="#f43f5e" />
              <Text style={s.bpmValue}>
                {ble.liveBpm != null ? ble.liveBpm : '--'}
              </Text>
              <Text style={s.bpmUnit}>BPM</Text>
              {ble.liveBpm != null && (
                <View style={s.liveBadge}>
                  <View style={s.liveDot} />
                  <Text style={s.liveText}>LIVE</Text>
                </View>
              )}
            </View>

            {ble.batteryLevel != null && (
              <View style={s.batteryRow}>
                <Battery size={14} color={ble.batteryLevel < 20 ? '#f43f5e' : '#10b981'} />
                <Text style={[s.batteryText, { color: ble.batteryLevel < 20 ? '#f43f5e' : '#10b981' }]}>
                  Watch battery: {ble.batteryLevel}%
                </Text>
              </View>
            )}

            <Text style={s.syncNote}>
              ✅ Heart rate is syncing to your FitWave health dashboard in real time
            </Text>
          </View>
        )}

        {/* ── Error banner ── */}
        {ble.errorMsg !== '' && (
          <View style={s.errorBanner}>
            <AlertCircle size={16} color="#f43f5e" />
            <Text style={s.errorText}>{ble.errorMsg}</Text>
            <TouchableOpacity onPress={() => {}} style={{ marginLeft: 'auto' }}>
              <X size={14} color="#94a3b8" />
            </TouchableOpacity>
          </View>
        )}

        {/* ── Scan controls ── */}
        {!ble.connected && (
          <View style={s.scanSection}>
            {ble.scanning ? (
              <TouchableOpacity style={s.btnSecondary} onPress={ble.stopScan}>
                <ActivityIndicator size="small" color="#00e5ff" style={{ marginRight: 8 }} />
                <Text style={s.btnSecondaryText}>Scanning... (tap to stop)</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[s.btnPrimary, (ble.bleState !== State.PoweredOn || !permissionGranted) && s.btnDisabled]}
                onPress={ble.startScan}
                disabled={ble.bleState !== State.PoweredOn || !permissionGranted}
              >
                <Bluetooth size={18} color="#000" style={{ marginRight: 8 }} />
                <Text style={s.btnPrimaryText}>Scan for Watches</Text>
              </TouchableOpacity>
            )}

            {ble.bleState !== State.PoweredOn && (
              <Text style={s.hintText}>
                {ble.bleState === State.PoweredOff
                  ? '⚠️ Turn on Bluetooth to scan for devices.'
                  : '⚠️ Bluetooth permission not granted. Check app settings.'}
              </Text>
            )}
          </View>
        )}

        {/* ── Connecting spinner ── */}
        {ble.connecting && (
          <View style={s.connectingCard}>
            <ActivityIndicator size="large" color="#00e5ff" />
            <Text style={s.connectingText}>Connecting & reading services...</Text>
          </View>
        )}

        {/* ── Scanned devices list ── */}
        {ble.scannedDevices.length > 0 && !ble.connected && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>
              Nearby Devices ({ble.scannedDevices.length})
            </Text>
            {ble.scannedDevices.map(device => (
              <TouchableOpacity
                key={device.id}
                style={s.deviceCard}
                onPress={() => handleConnect(device)}
                disabled={ble.connecting}
              >
                <View style={s.deviceLeft}>
                  <View style={[s.deviceIcon, { backgroundColor: protocolColor(device.protocol) + '15' }]}>
                    <Watch size={20} color={protocolColor(device.protocol)} />
                  </View>
                  <View>
                    <Text style={s.deviceName}>{device.name}</Text>
                    <Text style={[s.deviceProto, { color: protocolColor(device.protocol) }]}>
                      {protocolLabel(device.protocol)}
                    </Text>
                    {device.rssi != null && (
                      <Text style={s.deviceRssi}>
                        Signal: {device.rssi > -60 ? '●●● Strong' : device.rssi > -80 ? '●●○ Medium' : '●○○ Weak'}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={s.connectBtn}>
                  <Text style={s.connectBtnText}>Connect</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ── Empty scan state ── */}
        {ble.scannedDevices.length === 0 && !ble.scanning && !ble.connected && (
          <View style={s.emptyState}>
            <BluetoothOff size={48} color="#334155" />
            <Text style={s.emptyTitle}>No devices found yet</Text>
            <Text style={s.emptySubtitle}>
              Make sure your watch is nearby and Heart Rate Broadcast is enabled. Tap "Scan for Watches" to start.
            </Text>
          </View>
        )}

        {/* ── How-to guide ── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Setup guide by watch brand</Text>
          {[
            {
              brand: '🔥 Fire-Boltt (Quantum, Ring, Ninja, Jaguar)',
              steps: [
                'Make sure your Fire-Boltt watch is charged and awake.',
                'Open the FireBoltt Fit app, confirm watch is paired.',
                'Tap "Scan for Watches" above — Fire-Boltt will appear.',
                'Tap Connect. FitWave uses the Da Fit BLE protocol to read HR directly.'
              ],
              color: '#f59e0b',
            },
            {
              brand: '⌚ Garmin (Forerunner, Vivofit, Fenix)',
              steps: [
                'On watch: Settings → Sensors → Wrist Heart Rate → Broadcast Heart Rate ON.',
                'Start any activity (some models only broadcast during workouts).',
                'Tap "Scan for Watches" — Garmin appears.',
                'Connect. FitWave reads live BPM via standard GATT protocol.'
              ],
              color: '#00e5ff',
            },
            {
              brand: '📡 Polar H10 / H9 / Verity Sense',
              steps: [
                'Power on the sensor (wet the electrodes for chest straps).',
                'Tap "Scan for Watches" — Polar appears immediately.',
                'Connect. Polar broadcasts standard BLE HR — works perfectly.'
              ],
              color: '#10b981',
            },
            {
              brand: '🔴 Noise / boAt / Fastrack',
              steps: [
                'Open your watch companion app (NoiseFit / boAt Crest / Fastrack Smart World).',
                'Wear the watch and make sure it\'s synced to the app.',
                'Tap "Scan for Watches" — should appear using Da Fit protocol.',
                'If not found, check if your specific model supports BLE HR broadcast in app settings.'
              ],
              color: '#8b5cf6',
            },
          ].map((guide, i) => (
            <View key={i} style={s.guideCard}>
              <Text style={[s.guideBrand, { color: guide.color }]}>{guide.brand}</Text>
              {guide.steps.map((step, j) => (
                <View key={j} style={s.guideStep}>
                  <Text style={[s.guideNum, { color: guide.color }]}>{j + 1}</Text>
                  <Text style={s.guideStepText}>{step}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* ── Expo Go warning ── */}
        <View style={s.infoBox}>
          <AlertCircle size={16} color="#f59e0b" />
          <Text style={s.infoText}>
            <Text style={{ color: '#f59e0b', fontWeight: '700' }}>Note: </Text>
            Bluetooth requires a{' '}
            <Text style={{ color: '#f8fafc', fontWeight: '600' }}>custom dev build</Text>
            {' '}(Expo Dev Client) or production APK. It does not work in Expo Go.
            Run{' '}<Text style={{ color: '#00e5ff' }}>npx expo run:android</Text>{' '}
            to build locally.
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#090a0f' },
  container: { padding: 20, gap: 16, paddingBottom: 40 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  title: { color: '#f8fafc', fontSize: 24, fontWeight: '800' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99, borderWidth: 1 },
  dot: { width: 7, height: 7, borderRadius: 99 },
  pillText: { fontSize: 12, fontWeight: '600' },
  subtitle: { color: '#94a3b8', fontSize: 13, lineHeight: 20 },

  // Connected card
  connectedCard: { backgroundColor: 'rgba(0,229,255,0.06)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(0,229,255,0.3)', padding: 18, gap: 12 },
  connectedHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  watchIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(0,229,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  connectedName: { color: '#f8fafc', fontSize: 16, fontWeight: '700' },
  connectedProto: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  disconnectBtn: { padding: 8, borderRadius: 8, backgroundColor: 'rgba(244,63,94,0.1)', borderWidth: 1, borderColor: 'rgba(244,63,94,0.2)' },

  bpmContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bpmValue: { color: '#f8fafc', fontSize: 42, fontWeight: '800' },
  bpmUnit: { color: '#f43f5e', fontSize: 16, fontWeight: '600', alignSelf: 'flex-end', marginBottom: 6 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(16,185,129,0.15)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 4 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10b981' },
  liveText: { color: '#10b981', fontSize: 11, fontWeight: '700' },
  batteryRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  batteryText: { fontSize: 12, fontWeight: '600' },
  syncNote: { color: '#10b981', fontSize: 12 },

  // Error banner
  errorBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: 'rgba(244,63,94,0.08)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(244,63,94,0.25)', padding: 12 },
  errorText: { color: '#fca5a5', fontSize: 12.5, flex: 1, lineHeight: 18 },

  // Scan
  scanSection: { gap: 10 },
  btnPrimary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#00e5ff', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 24 },
  btnPrimaryText: { color: '#000', fontSize: 15, fontWeight: '700' },
  btnSecondary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, paddingVertical: 14, borderWidth: 1, borderColor: 'rgba(0,229,255,0.3)' },
  btnSecondaryText: { color: '#00e5ff', fontSize: 15, fontWeight: '600' },
  btnDisabled: { opacity: 0.4 },
  hintText: { color: '#f59e0b', fontSize: 12, textAlign: 'center' },

  // Connecting
  connectingCard: { alignItems: 'center', gap: 12, padding: 24, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(0,229,255,0.15)' },
  connectingText: { color: '#94a3b8', fontSize: 14 },

  // Device list
  section: { gap: 10 },
  sectionTitle: { color: '#f8fafc', fontSize: 15, fontWeight: '700' },
  deviceCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(22,25,37,0.8)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 14 },
  deviceLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  deviceIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  deviceName: { color: '#f8fafc', fontSize: 14, fontWeight: '700' },
  deviceProto: { fontSize: 11, marginTop: 2, fontWeight: '600' },
  deviceRssi: { color: '#64748b', fontSize: 11, marginTop: 2 },
  connectBtn: { backgroundColor: 'rgba(0,229,255,0.12)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(0,229,255,0.3)', paddingHorizontal: 14, paddingVertical: 7 },
  connectBtnText: { color: '#00e5ff', fontSize: 12, fontWeight: '700' },

  // Empty
  emptyState: { alignItems: 'center', gap: 10, paddingVertical: 32 },
  emptyTitle: { color: '#475569', fontSize: 16, fontWeight: '700' },
  emptySubtitle: { color: '#334155', fontSize: 13, textAlign: 'center', lineHeight: 20 },

  // Guide
  guideCard: { backgroundColor: 'rgba(22,25,37,0.65)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', padding: 16, gap: 10 },
  guideBrand: { fontSize: 14, fontWeight: '700' },
  guideStep: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  guideNum: { fontSize: 13, fontWeight: '800', minWidth: 16 },
  guideStepText: { color: '#cbd5e1', fontSize: 13, flex: 1, lineHeight: 19 },

  // Info
  infoBox: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: 'rgba(245,158,11,0.06)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(245,158,11,0.2)', padding: 14 },
  infoText: { color: '#94a3b8', fontSize: 12, flex: 1, lineHeight: 18 },
});
